import js from '@eslint/js';
import globals from 'globals';
import eslintPluginPrettier from 'eslint-plugin-prettier';
import prettier from 'eslint-config-prettier';
import tseslint from 'typescript-eslint';
import { defineConfig } from 'eslint/config';

export default defineConfig([
    {
        files: ['**/*.{js,mjs,cjs}'],
        languageOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
            globals: { ...globals.node, ...globals.es2021 },
        },
        plugins: { prettier: eslintPluginPrettier },
        rules: {
            ...js.configs.recommended.rules,
            indent: ['error', 4],
            quotes: ['error', 'single'],
            semi: ['error', 'always'],
            'prettier/prettier': 'error',
        },
    },

    ...tseslint.configs.recommendedTypeChecked.map((config) => ({
        ...config,
        files: ['**/*.ts'],
        languageOptions: {
            ...config.languageOptions,
            parserOptions: {
                project: ['./tsconfig.json'],
                ecmaVersion: 'latest',
                sourceType: 'module',
            },
            globals: { ...globals.node, ...globals.es2022 },
        },
        plugins: { ...config.plugins, prettier: eslintPluginPrettier },
        rules: {
            ...config.rules,
            indent: ['error', 4],
            quotes: ['error', 'single'],
            semi: ['error', 'always'],
            '@typescript-eslint/explicit-function-return-type': 'error',
            '@typescript-eslint/explicit-module-boundary-types': 'error',
            '@typescript-eslint/no-unused-vars': [
                'warn',
                { argsIgnorePattern: '^_' },
            ],
            '@typescript-eslint/no-explicit-any': 'warn',
            'prettier/prettier': 'error',
        },
    })),

    prettier,
]);
