import { defineConfig } from 'oxlint';

export default defineConfig({
  options: {
    typeAware: true,
    typeCheck: true,
  },
  // https://oxc.rs/docs/guide/usage/linter/plugins
  plugins: ['eslint', 'typescript', 'oxc', 'import', 'jsdoc', 'node', 'promise', 'vitest'],
  // https://oxc.rs/docs/guide/usage/linter/config.html#enable-groups-of-rules-with-categories
  categories: {
    correctness: 'error',
    suspicious: 'error',
    pedantic: 'warn',
    perf: 'warn',
  },
  rules: {
    // Pedantic
    'typescript/prefer-readonly-parameter-types': ['error', { ignoreInferredTypes: true }],

    // Restriction
    'default-case': 'error',
    'no-alert': 'error',
    'no-div-regex': 'error',
    'no-eq-null': 'error',
    'no-param-reassign': 'error',
    'no-plusplus': 'error',
    'no-proto': 'error',
    'no-regex-spaces': 'error',
    'no-sequences': 'error',
    'no-use-before-define': 'error',
    'no-var': 'error',
    'no-void': ['error', { allowAsStatement: true }],
    'unicode-bom': 'error',
    'node/no-path-concat': 'error',
    'node/no-process-env': ['error', { allowedVariables: [] }],
    'import/no-amd': 'error',
    'import/no-commonjs': 'error',
    'import/no-cycle': 'error',
    'import/no-default-export': 'error',
    'import/no-webpack-loader-syntax': 'error',
    'oxc/no-barrel-file': 'error',
    'oxc/no-const-enum': 'error',
    'promise/catch-or-return': 'error',
    'promise/spec-only': 'error',
    'typescript/explicit-function-return-type': 'error',
    'typescript/explicit-member-accessibility': 'error',
    'typescript/explicit-module-boundary-types': 'error',
    'typescript/no-dynamic-delete': 'error',
    'typescript/no-empty-object-type': 'error',
    'typescript/no-explicit-any': 'error',
    'typescript/no-import-type-side-effects': 'error',
    'typescript/no-invalid-void-type': 'error',
    'typescript/no-namespace': 'error',
    'typescript/no-require-imports': 'error',
    'typescript/non-nullable-type-assertion-style': 'error',
    'typescript/prefer-literal-enum-member': 'error',
    'unicorn/no-abusive-eslint-disable': 'error',
    'unicorn/no-array-for-each': 'error',
    'unicorn/no-document-cookie': 'error',
    'unicorn/no-process-exit': 'error',
    'unicorn/prefer-module': 'error',
    'class-methods-use-this': 'warn',
    complexity: 'warn',
    'no-empty': 'warn',
    'no-empty-function': 'warn',
    'no-bitwise': 'warn',
    'import/no-relative-parent-imports': 'warn',
    'typescript/promise-function-async': 'warn',
    'unicorn/no-length-as-slice-end': 'warn',
    'unicorn/prefer-modern-math-apis': 'warn',
    'unicorn/prefer-node-protocol': 'warn',
    'unicorn/prefer-number-properties': 'warn',
    'vitest/require-test-timeout': 'warn',

    // Style
    'no-magic-numbers': 'warn',
  },
  overrides: [
    {
      files: ['oxfmt.config.ts', 'oxlint.config.ts'],
      rules: {
        'import/no-default-export': 'off',
        'unicorn/no-anonymous-default-export': 'error',
      },
    },
    {
      files: ['docs/**'],
      rules: {
        'no-magic-numbers': 'off',
      },
    },
  ],
});
