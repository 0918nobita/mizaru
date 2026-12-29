// flow-ai-findings.html の図の列と手順
(function () {
  sequence(
    'seq-label',
    ['拡張', 'Rust のサーバー', 'PostgreSQL', 'サイトの API', '外部の AI'],
    [
      { from: 0, to: 1, label: '一覧の ID とタイトル', cand: true },
      { from: 2, to: 1, label: '保存した AI 所見', cand: true },
      { from: 3, to: 1, label: 'コメント', cand: true },
      { from: 1, to: 4, label: 'タイトルとコメント', cand: true },
      { from: 4, to: 1, label: 'AI 所見', cand: true },
      { from: 1, to: 2, label: 'AI 所見を保存', cand: true },
      { from: 1, to: 1, label: '選別' },
      { from: 1, to: 0, label: '隠すもの', cand: true },
      { from: 0, to: 0, label: '隠して印を残す' },
    ],
  );
})();
