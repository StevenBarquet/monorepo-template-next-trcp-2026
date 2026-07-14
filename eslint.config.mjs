// eslint.config.mjs — Config de la app (raíz).
//
// ESLint 9 (flat config). Single-app Next.js 14 / React 18.
//
// Filosofía (separación estricta de responsabilidades):
//   - ESLint   -> caza ERRORES potenciales (como TypeScript). NO formatea.
//   - Prettier -> formatea (comillas, comas, indentación) vía .prettierrc.json.
// El bloque `prettier` (eslint-config-prettier) al final SOLO apaga las reglas
// de formato de ESLint para que no choquen con Prettier. No añade reglas.

import js from '@eslint/js' //                          reglas base de JS
import nextPlugin from '@next/eslint-plugin-next' //    reglas de Next.js
import prettier from 'eslint-config-prettier' //        apaga formato (Prettier)
import reactHooks from 'eslint-plugin-react-hooks' //   reglas de hooks de React
import tseslint from 'typescript-eslint' //             base TypeScript caza-bugs

export default tseslint.config(
  // 1. Ignores globales.
  {
    ignores: [
      '**/.next/**',
      '**/node_modules/**',
      '**/dist/**',
      '**/coverage/**',
      'generators/**',
      'scripts/**',
      '**/*.mjs', // configs y envs .mjs
      '**/*.js', //  JS suelto de config
    ],
  },

  // 2. Base para TODO el TypeScript de la app.
  //    `recommended` = errores casi seguros, poco ruido. Base moderna caza-bugs.
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // 2b. Ajustes a reglas de la base TS.
  {
    rules: {
      // Permite vars/args/catch sin usar SI empiezan con "_" (patrón underscore).
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
        },
      ],
      // firestoreRepo.ts usa `any` intencionalmente en genéricos.
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },

  // 3. React (hooks) + Next para el código de la app.
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      '@next/next': nextPlugin,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },

  // 4. Prettier al FINAL: apaga las reglas de formato de ESLint para que no
  //    peleen con Prettier. Debe ir de último para ganar el override.
  prettier,
)
