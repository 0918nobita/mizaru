// 目次 (nav.toc) に小見出しを足し、読んでいる位置の項目に印を付ける。Toc.astro の <script> から呼ぶ

/** 見出しと目次の項目の対応 */
type TocIndex = {
  /** 見出しの要素 → 目次のリンク */
  linkOfHeading: Map<Element, Element>;
  /** 見出しの要素 → その節の目次の li */
  itemOfHeading: Map<Element, HTMLElement>;
  /** 節ごとの目次の li */
  sectionItems: HTMLElement[];
};

/**
 * 節 (h2) の中の小見出し (h3) を、節の目次の項目の下に足す
 * @param section 節の見出し
 * @param item 節の目次の li
 * @param index 見出しと目次の項目の対応。足した小見出しを登録する
 */
function appendSubHeadings(section: Element, item: HTMLElement, index: TocIndex): void {
  const subList = document.createElement('ul');
  for (
    let node = section.nextElementSibling;
    node !== null && node.tagName !== 'H2';
    node = node.nextElementSibling
  ) {
    if (node.tagName !== 'H3') continue;
    if (node.id === '') {
      throw new Error(`小見出しに id がありません: ${node.textContent}`);
    }
    const subLink = document.createElement('a');
    subLink.href = `#${node.id}`;
    subLink.textContent = node.textContent;
    const subItem = document.createElement('li');
    subItem.append(subLink);
    subList.append(subItem);
    index.linkOfHeading.set(node, subLink);
    index.itemOfHeading.set(node, item);
  }
  if (subList.children.length > 0) item.append(subList);
}

/**
 * 目次のリンクから、見出しと目次の項目の対応を作る
 * @param toc 目次の要素
 * @returns 見出しと目次の項目の対応
 */
function buildIndex(toc: Element): TocIndex {
  const index: TocIndex = { linkOfHeading: new Map(), itemOfHeading: new Map(), sectionItems: [] };
  for (const link of toc.querySelectorAll('a[href^="#"]')) {
    const href = link.getAttribute('href');
    if (href === null) {
      throw new Error('目次のリンクから href を取得できませんでした');
    }
    const section = document.getElementById(href.slice(1));
    if (section === null) {
      throw new Error(`目次のリンクが指す見出しがありません: ${href}`);
    }
    const item = link.parentElement;
    if (item === null) {
      throw new Error(`目次のリンクに親要素がありません: ${href}`);
    }
    index.sectionItems.push(item);
    index.linkOfHeading.set(section, link);
    index.itemOfHeading.set(section, item);
    if (section.tagName === 'H2') appendSubHeadings(section, item, index);
  }
  return index;
}

/**
 * 読み進めた見出しのうち、最後のものを返す。どの見出しにも達していなければ、ページの最初の h1 を返す
 * @param headings 目次に載っている見出し
 * @returns 今の位置の見出し
 */
function currentHeading(headings: Iterable<Element>): Element {
  /** 見出しの上端がこの高さ (画面の上端からの px) より上に来たら、その見出しまで読み進めたとみなす */
  const CURRENT_HEADING_LINE = 120;

  let current: Element | null = null;
  for (const heading of headings) {
    if (heading.getBoundingClientRect().top <= CURRENT_HEADING_LINE) current = heading;
  }
  current ??= document.querySelector('h1');
  if (current === null) {
    throw new Error('h1 要素の取得に失敗しました');
  }
  return current;
}

/**
 * 読んでいる位置の項目に印を付け、上端のバーにその節と小見出しを表示する
 * @param index 見出しと目次の項目の対応
 * @param tocNow 上端のバーの、今の位置を表示する要素
 */
function markCurrent(index: TocIndex, tocNow: Element): void {
  const current = currentHeading(index.linkOfHeading.keys());
  for (const [heading, link] of index.linkOfHeading) {
    if (heading === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  const openItem = index.itemOfHeading.get(current);
  if (openItem === undefined) {
    throw new Error('今の位置の見出しに対応する目次の項目がありません');
  }
  for (const item of index.sectionItems) {
    item.classList.toggle('open', item === openItem && current.tagName !== 'H1');
  }
  const sectionLink = openItem.querySelector(':scope > a');
  if (sectionLink === null) {
    throw new Error('目次の項目からリンクを取得できませんでした');
  }
  const sectionName = sectionLink.textContent;
  tocNow.textContent =
    current.tagName === 'H3' ? `${sectionName} / ${current.textContent}` : sectionName;
}

/**
 * 幅の狭い画面で、目次を開く・たたむ
 * @param tocToggle 上端のバーのボタン
 * @param isOpen 目次を開いた状態にするか
 */
function setTocOpen(tocToggle: Element, isOpen: boolean): void {
  document.body.classList.add('toc-animated');
  document.body.classList.toggle('toc-open', isOpen);
  tocToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
  tocToggle.setAttribute('aria-label', isOpen ? '目次を閉じる' : '目次を開く');
}

/** 目次に小見出しを足し、開閉の操作と、読んでいる位置の表示を有効にする */
export function setUpToc(): void {
  const toc = document.querySelector('nav.toc');
  if (toc === null) {
    throw new Error('nav.toc 要素の取得に失敗しました');
  }
  const tocToggle = document.querySelector('.toc-toggle');
  if (tocToggle === null) {
    throw new Error('.toc-toggle 要素の取得に失敗しました');
  }
  const tocNow = document.querySelector('.toc-now');
  if (tocNow === null) {
    throw new Error('.toc-now 要素の取得に失敗しました');
  }
  const backdrop = document.querySelector('.toc-backdrop');
  if (backdrop === null) {
    throw new Error('.toc-backdrop 要素の取得に失敗しました');
  }

  const index = buildIndex(toc);
  document.body.classList.add('toc-ready');

  tocToggle.addEventListener('click', () => {
    setTocOpen(tocToggle, !document.body.classList.contains('toc-open'));
  });
  backdrop.addEventListener('click', () => {
    setTocOpen(tocToggle, false);
  });
  toc.addEventListener('click', (event) => {
    const { target } = event;
    if (target instanceof Element && target.closest('a') !== null) setTocOpen(tocToggle, false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setTocOpen(tocToggle, false);
  });

  const update = (): void => {
    markCurrent(index, tocNow);
  };
  document.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
