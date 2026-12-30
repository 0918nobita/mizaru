/** 目次の項目。ページの中の見出しを指す */
export type TocItem = {
  /** 見出しの id */
  id: string;
  /** 目次に表示する文言 */
  label: string;
};

/** 目次の項目のまとまり */
export type TocGroup = {
  /** まとまりの見出し */
  title: string;
  /** まとまりに入る項目 */
  items: ReadonlyArray<Readonly<TocItem>>;
};
