/** 矢印の種類ごとの値 */
type PerArrowKind = {
  /** 決まっている経路の矢印 */
  decided: string;
  /** 案の経路の矢印 */
  candidate: string;
  /** ビルドのときのファイルの受け渡しを表す矢印 */
  build: string;
};

/** 矢印の先端 (marker) の id */
export type ArrowMarkerIds = PerArrowKind;

/** 矢印の先端への参照。url(#id) の形で、marker-start と marker-end にそのまま渡す */
export type ArrowRefs = PerArrowKind;
