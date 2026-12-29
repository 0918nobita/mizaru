// flow-recording.html の図の列と手順
(function () {
  const MAIN = ['拡張', 'Cloudflare', 'Rust のサーバー', 'PostgreSQL'];

  sequence('seq-measure', MAIN, [
    { from: 0, to: 0, label: '時間を数える' },
    { from: 0, to: 2, via: 1, label: '記録を送る' },
    { from: 2, to: 3, label: '記録の表に追記' },
    { from: 3, to: 3, label: 'ビューで集計', cand: true },
  ]);

  sequence('seq-health', MAIN, [
    { from: 0, to: 2, via: 1, label: '体調・メンタル', cand: true },
    { from: 2, to: 3, label: '入力を保存', cand: true },
  ]);

  sequence(
    'seq-import',
    ['Mac のスクリプト', 'Cloudflare', 'Rust のサーバー', 'PostgreSQL'],
    [
      { from: 0, to: 0, label: '履歴を読む', cand: true },
      { from: 0, to: 2, via: 1, label: '履歴の行を送る', cand: true },
      { from: 2, to: 3, label: '同じ表に追記', cand: true },
    ],
  );
})();
