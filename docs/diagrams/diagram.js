// 流れの図 (列と手順) を描く。各ページの末尾で読み込む
(function () {
  /**
   * 列の配置
   * @typedef {object} LaneLayout
   * @property {ReadonlyArray<number>} laneX 列ごとの中心の x 座標
   * @property {number} boxWidth 列の見出しの枠の幅
   */

  /**
   * SVG の要素を作る
   * @param {string} name 要素名
   * @param {Readonly<Record<string, string | number>>} attrs 属性
   * @param {string} [text] 要素の中に入れる文字列
   * @returns {SVGElement} 作った要素
   */
  function el(name, attrs, text) {
    /** SVG の名前空間 */
    const NS = 'http://www.w3.org/2000/svg';

    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /**
   * 列の中心の x 座標を返す
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @param {number} lane 列の番号
   * @returns {number} 列の中心の x 座標
   */
  function laneCenterX({ laneX }, lane) {
    const x = laneX[lane];
    if (x === undefined) throw new Error(`列の番号が範囲の外です: ${lane}`);
    return x;
  }

  /**
   * 列の見出しと、その下に伸びる縦線を作る
   * @param {ReadonlyArray<string>} lanes 列の名前
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @param {number} height 図の高さ
   * @returns {SVGElement[]} 作った要素
   */
  function laneNodes(lanes, layout, height) {
    /** 縦線の下端から図の下端までの間隔 */
    const LIFE_LINE_BOTTOM_SPACE = 8;

    const { boxWidth } = layout;
    return lanes.flatMap((name, index) => {
      const x = laneCenterX(layout, index);
      return [
        el('line', { class: 'life', x1: x, x2: x, y1: 42, y2: height - LIFE_LINE_BOTTOM_SPACE }),
        el('rect', {
          class: 'lane',
          x: x - boxWidth / 2,
          y: 8,
          width: boxWidth,
          height: 34,
          rx: 6,
        }),
        el('text', { class: 'title', x, y: 30, 'text-anchor': 'middle' }, name),
      ];
    });
  }

  /** 文字を縦の中央に置くために、ベースラインを中心から下げる量 */
  const TEXT_BASELINE_OFFSET = 4;

  /**
   * 1 つの列の中の処理を表す枠を作る
   * @param {Readonly<Step>} step 手順
   * @param {number} y 手順の y 座標
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @returns {SVGElement[]} 作った要素
   */
  function selfStepNodes(step, y, layout) {
    /** 枠の高さ */
    const SELF_BOX_HEIGHT = 30;
    /** 枠の左側に置く番号の分だけ、説明を右へ寄せる量 */
    const SELF_LABEL_SHIFT = 8;

    const { boxWidth } = layout;
    const x = laneCenterX(layout, step.from);
    const suffix = step.cand === true ? ' cand' : '';
    return [
      el('rect', {
        class: `self${suffix}`,
        x: x - boxWidth / 2,
        y: y - SELF_BOX_HEIGHT / 2,
        width: boxWidth,
        height: SELF_BOX_HEIGHT,
        rx: 6,
      }),
      el(
        'text',
        { x: x + SELF_LABEL_SHIFT, y: y + TEXT_BASELINE_OFFSET, 'text-anchor': 'middle' },
        step.label,
      ),
    ];
  }

  /**
   * 矢印の説明を作る。途中の列を越える矢印では、縦線と重ならないよう背景を敷く
   * @param {Readonly<Step>} step 手順
   * @param {number} x 説明の中心の x 座標
   * @param {number} y 手順の y 座標
   * @returns {SVGElement[]} 作った要素
   */
  function arrowLabelNodes(step, x, y) {
    /** 矢印から説明のベースラインまでの高さ */
    const LABEL_BASELINE_RISE = 8;
    /** 背景の幅を見積もるための、1 文字あたりの幅 */
    const LABEL_CHAR_WIDTH = 12.5;
    /** 背景の左右の余白の合計 */
    const LABEL_BG_PADDING = 10;
    /** 矢印から背景の上端までの高さ */
    const LABEL_BG_RISE = 21;

    const text = el('text', { x, y: y - LABEL_BASELINE_RISE, 'text-anchor': 'middle' }, step.label);
    const crossesLane = step.via === undefined && Math.abs(step.to - step.from) > 1;
    if (!crossesLane) return [text];
    const width = step.label.length * LABEL_CHAR_WIDTH + LABEL_BG_PADDING;
    return [
      el('rect', { class: 'label-bg', x: x - width / 2, y: y - LABEL_BG_RISE, width, height: 17 }),
      text,
    ];
  }

  /**
   * 列から列への矢印と、その説明を作る
   * @param {Readonly<Step>} step 手順
   * @param {number} y 手順の y 座標
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @returns {SVGElement[]} 作った要素
   */
  function arrowStepNodes(step, y, layout) {
    /** 始点の列にある番号の丸を避けるために、矢印の始点を縦線から離す量 */
    const ARROW_START_GAP = 12;
    /** 矢印の終点を、終点の列の縦線から離す量 */
    const ARROW_END_GAP = 2;
    /** 説明を矢印の向きへ寄せる量 */
    const LABEL_SHIFT = 6;

    const isCandidate = step.cand === true;
    const suffix = isCandidate ? ' cand' : '';
    const x1 = laneCenterX(layout, step.from);
    const x2 = laneCenterX(layout, step.to);
    const viaX = step.via === undefined ? undefined : laneCenterX(layout, step.via);
    const direction = x2 > x1 ? 1 : -1;
    const nodes = [
      el('line', {
        class: `flow${suffix}`,
        x1: x1 + direction * ARROW_START_GAP,
        x2: x2 - direction * ARROW_END_GAP,
        y1: y,
        y2: y,
        'marker-end': isCandidate ? 'url(#ah-c)' : 'url(#ah)',
      }),
    ];
    if (viaX !== undefined) {
      nodes.push(el('circle', { class: `self${suffix}`, cx: viaX, cy: y, r: 5 }));
    }
    // 説明は矢印の中央に置く。経由する列があるときは、始点と経由する列の中央に置く
    const labelEndX = viaX ?? x2;
    const labelX = (x1 + labelEndX) / 2 + direction * LABEL_SHIFT;
    nodes.push(...arrowLabelNodes(step, labelX, y));
    return nodes;
  }

  /** 1 つ目の手順の y 座標 */
  const TOP = 78;
  /** 手順と手順の間隔 */
  const GAP = 50;

  /**
   * 手順を 1 つ分作る。枠または矢印に、手順の番号を添える
   * @param {Readonly<Step>} step 手順
   * @param {number} index 手順の順番 (0 始まり)
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @returns {SVGElement[]} 作った要素
   */
  function stepNodes(step, index, layout) {
    /** 列の中の処理を表す枠の左端から、番号の丸の中心までの距離 */
    const NUMBER_INSET = 14;

    const y = TOP + GAP * index;
    const suffix = step.cand === true ? ' cand' : '';
    const x1 = laneCenterX(layout, step.from);
    const isSelf = step.from === step.to;
    const numberX = isSelf ? x1 - layout.boxWidth / 2 + NUMBER_INSET : x1;
    return [
      ...(isSelf ? selfStepNodes(step, y, layout) : arrowStepNodes(step, y, layout)),
      el('circle', { class: `num-bg${suffix}`, cx: numberX, cy: y, r: 10 }),
      el(
        'text',
        { class: 'num', x: numberX, y: y + TEXT_BASELINE_OFFSET, 'text-anchor': 'middle' },
        String(index + 1),
      ),
    ];
  }

  /**
   * 列 (lanes) と手順 (steps) から、上から下へ進む図を作る
   * @param {string} containerId 図を入れる要素の id
   * @param {ReadonlyArray<string>} lanes 列の名前
   * @param {ReadonlyArray<Readonly<Step>>} steps 手順
   */
  function sequence(containerId, lanes, steps) {
    /** 図の幅 */
    const WIDTH = 880;
    /** 図の左右の端から、両端の列の中心までの距離 */
    const MARGIN = 110;
    /** 最後の手順から図の下端までの間隔 */
    const BOTTOM_SPACE = 40;
    /** 列の見出しの枠の幅の上限 */
    const LANE_BOX_MAX_WIDTH = 168;
    /** 列の見出しの枠と、隣の列の枠との間隔 */
    const LANE_BOX_GAP = 14;

    // 列の間隔は「列の数 - 1」で割って求めるため、列が 1 つ以下だと計算できない
    if (lanes.length < 2) throw new Error(`列は 2 つ以上必要です: #${containerId}`);
    const height = TOP + GAP * (steps.length - 1) + BOTTOM_SPACE;
    const spacing = (WIDTH - MARGIN * 2) / (lanes.length - 1);
    const layout = {
      laneX: lanes.map((_, index) => MARGIN + index * spacing),
      boxWidth: Math.min(LANE_BOX_MAX_WIDTH, spacing - LANE_BOX_GAP),
    };
    const svg = el('svg', {
      viewBox: `0 0 ${WIDTH} ${height}`,
      role: 'img',
      'aria-label': `${lanes.join('、')}の間の流れ`,
    });
    svg.append(
      ...laneNodes(lanes, layout, height),
      ...steps.flatMap((step, index) => stepNodes(step, index, layout)),
    );
    const container = document.getElementById(containerId);
    if (container === null) throw new Error(`図を入れる要素がありません: #${containerId}`);
    container.append(svg);
  }

  /** 矢印の先端。どの図からも url(#ah) などで参照する */
  function addMarkers() {
    const holder = el('svg', {
      width: 0,
      height: 0,
      'aria-hidden': 'true',
      style: 'position:absolute',
    });
    const defs = el('defs', {});
    for (const { id, className } of [
      { id: 'ah', className: 'head' },
      { id: 'ah-c', className: 'head cand' },
      { id: 'ah-b', className: 'head build' },
    ]) {
      const marker = el('marker', {
        id,
        viewBox: '0 0 10 10',
        refX: 9,
        refY: 5,
        markerWidth: 8,
        markerHeight: 8,
        orient: 'auto-start-reverse',
      });
      marker.append(el('path', { class: className, d: 'M0,0 L10,5 L0,10 z' }));
      defs.append(marker);
    }
    holder.append(defs);
    document.body.insertBefore(holder, document.body.firstChild);
  }

  addMarkers();
  globalThis.sequence = sequence;
})();
