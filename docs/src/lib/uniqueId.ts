/** これまでに生成した id の数 */
let count = 0;

/**
 * サイトの中で重複しない id を生成する。同じページでコンポーネントを複数回使っても id が重複しない
 * @param prefix id の先頭に付ける、用途を表す文字列
 * @returns 生成した id
 */
export function uniqueId<Prefix extends string>(prefix: Prefix): `${Prefix}-${number}` {
  count += 1;
  return `${prefix}-${count}`;
}
