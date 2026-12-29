// 目次 (nav.toc) に小見出しを足し、読んでいる位置の項目に印を付ける。各ページの末尾で読み込む
(function () {
  const toc = document.querySelector('#toc');
  const sectionLinks = toc.querySelectorAll('a[href^="#"]');

  /**
   * 見出しの要素 → 目次のリンク
   * @type {Map<HTMLElement, Element>}
   */
  const tocLinks = new Map();
  /**
   * 見出しの要素 → その節の目次の li
   * @type {Map<HTMLElement, HTMLElement>}
   */
  const tocItemOfHeading = new Map();
  let subCount = 0;
  for (const link of sectionLinks) {
    const section = document.getElementById(link.getAttribute('href').slice(1));
    const item = link.parentElement;
    tocLinks.set(section, link);
    tocItemOfHeading.set(section, item);
    if (section.tagName !== 'H2') continue;
    const subList = document.createElement('ul');
    for (
      let node = section.nextElementSibling;
      node !== null && node.tagName !== 'H2';
      node = node.nextElementSibling
    ) {
      if (node.tagName !== 'H3') continue;
      if (node.id === '') {
        subCount += 1;
        node.id = `sub-${subCount}`;
      }
      const subLink = document.createElement('a');
      subLink.href = `#${node.id}`;
      subLink.textContent = node.textContent;
      const subItem = document.createElement('li');
      subItem.append(subLink);
      subList.append(subItem);
      tocLinks.set(node, subLink);
      tocItemOfHeading.set(node, item);
    }
    if (subList.children.length > 0) item.append(subList);
  }

  // 幅の狭い画面の上端に置くバーと、目次を開いている間の背景
  const bar = document.createElement('div');
  bar.className = 'toc-bar';
  bar.innerHTML =
    '<button type="button" class="toc-toggle" aria-label="目次を開く" aria-expanded="false" aria-controls="toc">' +
    '<svg class="icon-open" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
    '<svg class="icon-close" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
    '</button><span class="toc-now"></span>';
  const backdrop = document.createElement('div');
  backdrop.className = 'toc-backdrop';
  document.body.prepend(bar, backdrop);
  document.body.classList.add('toc-ready');
  const tocToggle = bar.querySelector('.toc-toggle');
  const tocNow = bar.querySelector('.toc-now');

  function markCurrent() {
    /** 見出しの上端がこの高さ (画面の上端からの px) より上に来たら、その見出しまで読み進めたとみなす */
    const CURRENT_HEADING_LINE = 120;

    // 読み進めた見出しのうち、最後のものを今の位置とする
    /** @type {HTMLElement | null} */
    let current = null;
    for (const heading of tocLinks.keys()) {
      if (heading.getBoundingClientRect().top <= CURRENT_HEADING_LINE) current = heading;
    }
    current ??= document.querySelector('#top');
    for (const [heading, link] of tocLinks) {
      if (heading === current) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    const openItem = tocItemOfHeading.get(current);
    for (const link of sectionLinks) {
      link.parentElement.classList.toggle(
        'open',
        link.parentElement === openItem && current.tagName !== 'H1',
      );
    }
    // 上端のバーに、今の位置の節と小見出しを表示する
    const sectionName = openItem.querySelector(':scope > a').textContent;
    tocNow.textContent =
      current.tagName === 'H3' ? `${sectionName} / ${current.textContent}` : sectionName;
  }

  /** @param {boolean} isOpen toc を展開した状態にするか */
  function setTocOpen(isOpen) {
    document.body.classList.add('toc-animated');
    document.body.classList.toggle('toc-open', isOpen);
    tocToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    tocToggle.setAttribute('aria-label', isOpen ? '目次を閉じる' : '目次を開く');
  }
  tocToggle.addEventListener('click', () => {
    setTocOpen(!document.body.classList.contains('toc-open'));
  });
  backdrop.addEventListener('click', () => {
    setTocOpen(false);
  });
  toc.addEventListener('click', (event) => {
    /** @type {Element} */
    const targetElement = event.target;
    if (targetElement.closest('a') !== null) setTocOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setTocOpen(false);
  });
  document.addEventListener('scroll', markCurrent, { passive: true });
  window.addEventListener('resize', markCurrent);

  // 小見出しの id はここで付けているため、URL が小見出しを指しているときは付けたあとに移動する
  if (location.hash.startsWith('#sub-')) {
    const target = document.getElementById(location.hash.slice(1));
    if (target !== null) target.scrollIntoView();
  }
  markCurrent();
})();
