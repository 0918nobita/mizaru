/** 手順。from と to が同じなら、その列の中の処理として枠で表す */
export type Step = {
  /** 始点の列の番号 */
  from: number;
  /** 終点の列の番号 */
  to: number;
  /** 手順の説明 */
  label: string;
  /** 案の経路なら true */
  cand?: boolean;
  /** 途中で経由する列の番号 */
  via?: number;
};
