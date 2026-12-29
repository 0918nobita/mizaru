// flow-reflection.html の図の列と手順
(function () {
  sequence(
    'seq-review',
    ['拡張', 'Rust のサーバー', 'PostgreSQL', '外部の AI'],
    [
      { from: 0, to: 1, label: 'つぶやき・感情', cand: true },
      { from: 1, to: 2, label: 'つぶやきの表に追記', cand: true },
      { from: 2, to: 1, label: '候補を選ぶ (SQL)', cand: true },
      { from: 1, to: 3, label: '候補の情報', cand: true },
      { from: 3, to: 1, label: '主題ごとのまとめ', cand: true },
      { from: 1, to: 0, label: '振り返りの一覧', cand: true },
      { from: 0, to: 1, label: '本人の選択', cand: true },
      { from: 1, to: 2, label: '選択を保存', cand: true },
    ],
  );
})();
