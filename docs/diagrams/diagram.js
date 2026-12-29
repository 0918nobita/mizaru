// 流れの図 (列と手順) を描く。各ページの末尾で読み込む
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const WIDTH = 880;
  const MARGIN = 110;
  const TOP = 78;
  const GAP = 50;

  /**
   * 手順。from と to が同じなら、その列の中の処理として枠で表す
   * @typedef {object} Step
   * @property {number} from 始点の列の番号
   * @property {number} to 終点の列の番号
   * @property {string} label 手順の説明
   * @property {boolean} [cand] 案の経路なら true
   * @property {number} [via] 途中で経由する列の番号
   */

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
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  }

  /**
   * 列の見出しと、その下に伸びる縦線を作る
   * @param {ReadonlyArray<string>} lanes 列の名前
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @param {number} height 図の高さ
   * @returns {SVGElement[]} 作った要素
   */
  function laneNodes(lanes, { laneX, boxWidth }, height) {
    return lanes.flatMap((name, index) => [
      el('line', { class: 'life', x1: laneX[index], x2: laneX[index], y1: 42, y2: height - 8 }),
      el('rect', {
        class: 'lane',
        x: laneX[index] - boxWidth / 2,
        y: 8,
        width: boxWidth,
        height: 34,
        rx: 6,
      }),
      el('text', { class: 'title', x: laneX[index], y: 30, 'text-anchor': 'middle' }, name),
    ]);
  }

  /**
   * 1 つの列の中の処理を表す枠を作る
   * @param {Readonly<Step>} step 手順
   * @param {number} y 手順の y 座標
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @returns {SVGElement[]} 作った要素
   */
  function selfStepNodes(step, y, { laneX, boxWidth }) {
    const x = laneX[step.from];
    const suffix = step.cand === true ? ' cand' : '';
    return [
      el('rect', {
        class: 'self' + suffix,
        x: x - boxWidth / 2,
        y: y - 15,
        width: boxWidth,
        height: 30,
        rx: 6,
      }),
      el('text', { x: x + 8, y: y + 4, 'text-anchor': 'middle' }, step.label),
    ];
  }

  /**
   * 列から列への矢印と、その説明を作る
   * @param {Readonly<Step>} step 手順
   * @param {number} y 手順の y 座標
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @returns {SVGElement[]} 作った要素
   */
  function arrowStepNodes(step, y, { laneX }) {
    const isCandidate = step.cand === true;
    const suffix = isCandidate ? ' cand' : '';
    const x1 = laneX[step.from];
    const x2 = laneX[step.to];
    const direction = x2 > x1 ? 1 : -1;
    const nodes = [
      el('line', {
        class: 'flow' + suffix,
        x1: x1 + direction * 12,
        x2: x2 - direction * 2,
        y1: y,
        y2: y,
        'marker-end': isCandidate ? 'url(#ah-c)' : 'url(#ah)',
      }),
    ];
    if (step.via !== undefined) {
      nodes.push(el('circle', { class: 'self' + suffix, cx: laneX[step.via], cy: y, r: 5 }));
    }
    // 説明は矢印の中央に置く。経由する列があるときは、始点と経由する列の中央に置く
    const labelEndX = step.via === undefined ? x2 : laneX[step.via];
    const labelX = (x1 + labelEndX) / 2 + direction * 6;
    const crossesLane = step.via === undefined && Math.abs(step.to - step.from) > 1;
    if (crossesLane) {
      const labelWidth = step.label.length * 12.5 + 10;
      nodes.push(
        el('rect', {
          class: 'label-bg',
          x: labelX - labelWidth / 2,
          y: y - 21,
          width: labelWidth,
          height: 17,
        }),
      );
    }
    nodes.push(el('text', { x: labelX, y: y - 8, 'text-anchor': 'middle' }, step.label));
    return nodes;
  }

  /**
   * 手順を 1 つ分作る。枠または矢印に、手順の番号を添える
   * @param {Readonly<Step>} step 手順
   * @param {number} index 手順の順番 (0 始まり)
   * @param {Readonly<LaneLayout>} layout 列の配置
   * @returns {SVGElement[]} 作った要素
   */
  function stepNodes(step, index, layout) {
    const y = TOP + GAP * index;
    const suffix = step.cand === true ? ' cand' : '';
    const x1 = layout.laneX[step.from];
    const isSelf = step.from === step.to;
    const numberX = isSelf ? x1 - layout.boxWidth / 2 + 14 : x1;
    return [
      ...(isSelf ? selfStepNodes(step, y, layout) : arrowStepNodes(step, y, layout)),
      el('circle', { class: 'num-bg' + suffix, cx: numberX, cy: y, r: 10 }),
      el(
        'text',
        { class: 'num', x: numberX, y: y + 4, 'text-anchor': 'middle' },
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
    const height = TOP + GAP * (steps.length - 1) + 40;
    const spacing = (WIDTH - MARGIN * 2) / (lanes.length - 1);
    const layout = {
      laneX: lanes.map((_, index) => MARGIN + index * spacing),
      boxWidth: Math.min(168, spacing - 14),
    };
    const svg = el('svg', {
      viewBox: '0 0 ' + WIDTH + ' ' + height,
      role: 'img',
      'aria-label': lanes.join('、') + 'の間の流れ',
    });
    svg.append(
      ...laneNodes(lanes, layout, height),
      ...steps.flatMap((step, index) => stepNodes(step, index, layout)),
    );
    document.getElementById(containerId).appendChild(svg);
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
    for (const [id, className] of [
      ['ah', 'head'],
      ['ah-c', 'head cand'],
      ['ah-b', 'head build'],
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
      marker.appendChild(el('path', { class: className, d: 'M0,0 L10,5 L0,10 z' }));
      defs.appendChild(marker);
    }
    holder.appendChild(defs);
    document.body.insertBefore(holder, document.body.firstChild);
  }

  addMarkers();
  window.sequence = sequence;
})();
