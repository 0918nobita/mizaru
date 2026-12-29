// flow-display.html の図の列と手順
(function () {
  const MAIN = ['拡張', 'Cloudflare', 'Rust のサーバー', 'PostgreSQL'];

  sequence('seq-judge', MAIN, [
    { from: 0, to: 0, label: '検知して隠す' },
    { from: 0, to: 2, via: 1, label: '表示の判断を頼む' },
    { from: 3, to: 2, label: '規則の入力を読む', cand: true },
    { from: 2, to: 2, label: '表示の判断' },
    { from: 2, to: 0, via: 1, label: '結果の種類' },
    { from: 0, to: 0, label: '表示を切り替える' },
  ]);

  sequence(
    'seq-search-a',
    ['検索サイト', '本人', '拡張', 'Rust のサーバー', '外部の AI'],
    [
      { from: 1, to: 0, label: '検索する' },
      { from: 0, to: 2, label: '結果のページ' },
      { from: 2, to: 2, label: '結果を隠す' },
      { from: 2, to: 3, label: '検索語' },
      { from: 3, to: 4, label: '検索語と宣言' },
      { from: 4, to: 3, label: 'AI 所見' },
      { from: 3, to: 3, label: '表示の判断' },
      { from: 3, to: 2, label: '結果の種類' },
      { from: 2, to: 2, label: '結果に応じて表示' },
      { from: 2, to: 2, label: '通した語を覚える', cand: true },
    ],
  );

  sequence(
    'seq-search-u',
    ['自分のページ', '本人', '拡張', '検索サイト'],
    [
      { from: 1, to: 0, label: 'アドレスバーで検索' },
      { from: 2, to: 2, label: '検索語を読む', cand: true },
      { from: 2, to: 2, label: '表示の判断を頼む', cand: true },
      { from: 2, to: 3, label: '表示するときだけ開く', cand: true },
      { from: 2, to: 2, label: 'やり直さない', cand: true },
    ],
  );

  sequence(
    'seq-declare',
    ['本人', '拡張', 'Rust のサーバー', 'PostgreSQL'],
    [
      { from: 0, to: 1, label: '主題と時間の長さ' },
      { from: 1, to: 2, label: '宣言' },
      { from: 2, to: 2, label: '受け入れ判定', cand: true },
      { from: 2, to: 3, label: '宣言を保存' },
      { from: 2, to: 1, label: '引き止め画面', cand: true },
    ],
  );

  sequence(
    'seq-ai',
    ['拡張', 'Rust のサーバー', 'PostgreSQL', '外部の AI'],
    [
      { from: 0, to: 1, label: '概要を頼む', cand: true },
      { from: 1, to: 3, label: '検索語や URL', cand: true },
      { from: 3, to: 1, label: '概要', cand: true },
      { from: 1, to: 0, label: '概要', cand: true },
    ],
  );

  sequence('seq-register', MAIN, [
    { from: 0, to: 2, via: 1, label: 'サイトと分類' },
    { from: 2, to: 3, label: '一覧に行を足す', cand: true },
    { from: 2, to: 2, label: '表示の判断 (1 の流れ)', cand: true },
  ]);
})();
