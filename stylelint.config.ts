import type { Config } from 'stylelint';

const config: Config = {
  extends: ['stylelint-config-recommended'],
  plugins: ['stylelint-plugin-use-baseline'],
  overrides: [
    {
      files: ['**/*.astro'],
      customSyntax: 'postcss-html',
    },
  ],
  rules: {
    // 関係のない要素に向けたセレクタ同士でも、詳細度の順序だけを見て指摘するため無効化している
    'no-descending-specificity': null,
    'plugin/use-baseline': [
      true,
      {
        available: 'widely',
        ignoreProperties: {
          // 対応していないブラウザでは、後ろに並べたフォントが使われる
          'font-family': ['ui-monospace'],
        },
      },
    ],
    'selector-pseudo-class-no-unknown': [
      true,
      {
        ignorePseudoClasses: ['global'],
      },
    ],
  },
};

export default config;
