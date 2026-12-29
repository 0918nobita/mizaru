// diagram.js がグローバルに登録するものの型。図のデータの .js から参照する

/** 手順。from と to が同じなら、その列の中の処理として枠で表す */
type Step = {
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

/**
 * 列 (lanes) と手順 (steps) から、上から下へ進む図を作る
 * @param containerId 図を入れる要素の id
 * @param lanes 列の名前
 * @param steps 手順
 */
// oxlint-disable-next-line no-var -- globalThis のプロパティとして宣言するには var が要る
declare var sequence: (
  containerId: string,
  lanes: readonly string[],
  steps: ReadonlyArray<Readonly<Step>>,
) => void;
