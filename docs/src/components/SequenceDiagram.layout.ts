// 流れの図 (列と手順) の要素の位置を求める。SequenceDiagram.astro が結果を SVG にする

import type { Step } from './SequenceDiagram.types.ts';

/** 列の見出しと、その下に伸びる縦線の位置 */
export type LaneShape = {
  /** 列の名前 */
  name: string;
  /** 列の中心の x 座標 */
  x: number;
  /** 見出しの枠の左端の x 座標 */
  boxX: number;
};

/** どの手順にも共通する、番号の丸の位置 */
type StepShapeBase = {
  /** 手順の番号 (1 始まり) */
  number: number;
  /** 案の経路なら true */
  isCandidate: boolean;
  /** 手順の y 座標 */
  y: number;
  /** 番号の丸の中心の x 座標 */
  numberX: number;
  /** 番号の文字のベースラインの y 座標 */
  numberTextY: number;
  /** 手順の説明 */
  label: string;
  /** 説明の中心の x 座標 */
  labelX: number;
  /** 説明のベースラインの y 座標 */
  labelY: number;
};

/** 1 つの列の中の処理を表す枠 */
export type SelfStepShape = StepShapeBase & {
  kind: 'self';
  /** 枠の左端の x 座標 */
  boxX: number;
  /** 枠の上端の y 座標 */
  boxY: number;
  /** 枠の高さ */
  boxHeight: number;
};

/** 説明の後ろに敷く背景 */
export type LabelBackground = {
  /** 左端の x 座標 */
  x: number;
  /** 上端の y 座標 */
  y: number;
  /** 幅 */
  width: number;
};

/** 列から列への矢印 */
export type ArrowStepShape = StepShapeBase & {
  kind: 'arrow';
  /** 矢印の始点の x 座標 */
  x1: number;
  /** 矢印の終点の x 座標 */
  x2: number;
  /** 経由する列の中心の x 座標。経由する列が無ければ undefined */
  viaX: number | undefined;
  /** 説明の背景。途中の列を越えない矢印では undefined */
  labelBackground: LabelBackground | undefined;
};

/** 図の全体の配置 */
export type SequenceLayout = {
  /** 図の幅 */
  width: number;
  /** 図の高さ */
  height: number;
  /** 列の見出しの枠と、列の中の処理を表す枠の幅 */
  boxWidth: number;
  /** 縦線の下端の y 座標 */
  lifeLineBottom: number;
  /** 列 */
  lanes: LaneShape[];
  /** 手順 */
  steps: Array<SelfStepShape | ArrowStepShape>;
};

/** 列の配置 */
type LaneLayout = {
  /** 列ごとの中心の x 座標 */
  laneX: readonly number[];
  /** 列の見出しの枠の幅 */
  boxWidth: number;
};

/** 1 つ目の手順の y 座標 */
const TOP = 78;
/** 手順と手順の間隔 */
const GAP = 50;
/** 文字を縦の中央に置くために、ベースラインを中心から下げる量 */
const TEXT_BASELINE_OFFSET = 4;

/**
 * 列の中心の x 座標を返す
 * @param layout 列の配置
 * @param lane 列の番号
 * @returns 列の中心の x 座標
 */
function laneCenterX(layout: Readonly<LaneLayout>, lane: number): number {
  const x = layout.laneX[lane];
  if (x === undefined) throw new Error(`列の番号が範囲の外です: ${lane}`);
  return x;
}

/**
 * 1 つの列の中の処理を表す枠の位置を求める
 * @param step 手順
 * @param base 番号の丸の位置。説明の位置は、この関数が決める
 * @param layout 列の配置
 * @returns 枠の位置
 */
function selfStepShape(
  step: Readonly<Step>,
  base: Readonly<Omit<StepShapeBase, 'labelX' | 'labelY'>>,
  layout: Readonly<LaneLayout>,
): SelfStepShape {
  /** 枠の高さ */
  const SELF_BOX_HEIGHT = 30;
  /** 枠の左側に置く番号の分だけ、説明を右へ寄せる量 */
  const SELF_LABEL_SHIFT = 8;

  const x = laneCenterX(layout, step.from);
  return {
    ...base,
    kind: 'self',
    boxX: x - layout.boxWidth / 2,
    boxY: base.y - SELF_BOX_HEIGHT / 2,
    boxHeight: SELF_BOX_HEIGHT,
    labelX: x + SELF_LABEL_SHIFT,
    labelY: base.y + TEXT_BASELINE_OFFSET,
  };
}

/**
 * 矢印の説明の背景の位置を求める。途中の列を越える矢印では、縦線と重ならないよう背景を敷く
 * @param step 手順
 * @param labelX 説明の中心の x 座標
 * @param y 手順の y 座標
 * @returns 背景の位置。途中の列を越えない矢印では undefined
 */
function arrowLabelBackground(
  step: Readonly<Step>,
  labelX: number,
  y: number,
): LabelBackground | undefined {
  /** 背景の幅を見積もるための、1 文字あたりの幅 */
  const LABEL_CHAR_WIDTH = 12.5;
  /** 背景の左右の余白の合計 */
  const LABEL_BG_PADDING = 10;
  /** 矢印から背景の上端までの高さ */
  const LABEL_BG_RISE = 21;

  const crossesLane = step.via === undefined && Math.abs(step.to - step.from) > 1;
  if (!crossesLane) return undefined;
  const width = step.label.length * LABEL_CHAR_WIDTH + LABEL_BG_PADDING;
  return { x: labelX - width / 2, y: y - LABEL_BG_RISE, width };
}

/**
 * 列から列への矢印と、その説明の位置を求める
 * @param step 手順
 * @param base 番号の丸の位置。説明の位置は、この関数が決める
 * @param layout 列の配置
 * @returns 矢印の位置
 */
function arrowStepShape(
  step: Readonly<Step>,
  base: Readonly<Omit<StepShapeBase, 'labelX' | 'labelY'>>,
  layout: Readonly<LaneLayout>,
): ArrowStepShape {
  /** 始点の列にある番号の丸を避けるために、矢印の始点を縦線から離す量 */
  const ARROW_START_GAP = 12;
  /** 矢印の終点を、終点の列の縦線から離す量 */
  const ARROW_END_GAP = 2;
  /** 説明を矢印の向きへ寄せる量 */
  const LABEL_SHIFT = 6;
  /** 矢印から説明のベースラインまでの高さ */
  const LABEL_BASELINE_RISE = 8;

  const x1 = laneCenterX(layout, step.from);
  const x2 = laneCenterX(layout, step.to);
  const viaX = step.via === undefined ? undefined : laneCenterX(layout, step.via);
  const direction = x2 > x1 ? 1 : -1;
  // 説明は矢印の中央に置く。経由する列があるときは、始点と経由する列の中央に置く
  const labelEndX = viaX ?? x2;
  const labelX = (x1 + labelEndX) / 2 + direction * LABEL_SHIFT;
  return {
    ...base,
    kind: 'arrow',
    x1: x1 + direction * ARROW_START_GAP,
    x2: x2 - direction * ARROW_END_GAP,
    viaX,
    labelX,
    labelY: base.y - LABEL_BASELINE_RISE,
    labelBackground: arrowLabelBackground(step, labelX, base.y),
  };
}

/**
 * 手順 1 つ分の位置を求める。枠または矢印に、手順の番号を添える
 * @param step 手順
 * @param index 手順の順番 (0 始まり)
 * @param layout 列の配置
 * @returns 手順の位置
 */
function stepShape(
  step: Readonly<Step>,
  index: number,
  layout: Readonly<LaneLayout>,
): SelfStepShape | ArrowStepShape {
  /** 列の中の処理を表す枠の左端から、番号の丸の中心までの距離 */
  const NUMBER_INSET = 14;

  const y = TOP + GAP * index;
  const x1 = laneCenterX(layout, step.from);
  const isSelf = step.from === step.to;
  const base = {
    number: index + 1,
    isCandidate: step.cand === true,
    y,
    numberX: isSelf ? x1 - layout.boxWidth / 2 + NUMBER_INSET : x1,
    numberTextY: y + TEXT_BASELINE_OFFSET,
    label: step.label,
  };
  return isSelf ? selfStepShape(step, base, layout) : arrowStepShape(step, base, layout);
}

/**
 * 列 (lanes) と手順 (steps) から、上から下へ進む図の要素の位置を求める
 * @param lanes 列の名前
 * @param steps 手順
 * @returns 図の全体の配置
 */
export function layoutSequence(
  lanes: readonly string[],
  steps: ReadonlyArray<Readonly<Step>>,
): SequenceLayout {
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
  /** 縦線の下端から図の下端までの間隔 */
  const LIFE_LINE_BOTTOM_SPACE = 8;

  // 列の間隔は「列の数 - 1」で割って求めるため、列が 1 つ以下だと計算できない
  if (lanes.length < 2) throw new Error(`列は 2 つ以上必要です: ${lanes.join('、')}`);
  const height = TOP + GAP * (steps.length - 1) + BOTTOM_SPACE;
  const spacing = (WIDTH - MARGIN * 2) / (lanes.length - 1);
  const layout: LaneLayout = {
    laneX: lanes.map((_, index) => MARGIN + index * spacing),
    boxWidth: Math.min(LANE_BOX_MAX_WIDTH, spacing - LANE_BOX_GAP),
  };
  return {
    width: WIDTH,
    height,
    boxWidth: layout.boxWidth,
    lifeLineBottom: height - LIFE_LINE_BOTTOM_SPACE,
    lanes: lanes.map((name, index) => {
      const x = laneCenterX(layout, index);
      return { name, x, boxX: x - layout.boxWidth / 2 };
    }),
    steps: steps.map((step, index) => stepShape(step, index, layout)),
  };
}
