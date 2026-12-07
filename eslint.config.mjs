import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['out/**', '.next/**', '.ssr-temp/**', 'node_modules/**'],
  },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.ts', '**/*.tsx'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  }
);
