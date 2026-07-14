// @ts-nocheck
import path from 'path';
import { getDirname } from './scripts/utils/getDirname.js';

const { __dirname } = getDirname();
/**
 * Run `build` or `dev` with `SKIP_ENV_VALIDATION` to skip env validation. This is especially useful
 * for Docker builds.
 */
await import('./src/env/loadEnvs.mjs');

/** @type {import("next").NextConfig} */
const config = {
  output: 'standalone',
  reactStrictMode: true,
  // React Compiler (v1.0): memoiza automáticamente componentes y hooks en build,
  // estabilizando funciones/objetos → useCallback/useMemo/memo manuales dejan de
  // ser necesarios. Next 16 lo integra de forma nativa (usa babel-plugin-react-compiler
  // bajo el capó). El linter que lo acompaña ya vive en eslint-plugin-react-hooks v7.
  reactCompiler: true,
  sassOptions: {
    includePaths: [path.join(__dirname, 'src/app/_styles')]
  },
  // NOTA (Next 16): este proyecto usa el bundler de webpack, NO Turbopack.
  // El hook `getLocalIdent` de abajo desactiva el hash de los nombres de clase de
  // los SCSS Modules (ver claude.md > className Usage: los hijos usan strings
  // planos como `className="child"`). Turbopack no expone un equivalente, así que
  // el build corre con `next build --webpack` (ver package.json).
  webpack(config) {
    // Función original para obtener el identificador local
    const originalIdent = (context, localIdentName, localName, options) => {
      return localName; // Retorna solo el nombre local sin hash
    };

    // Encuentra las reglas relevantes para los módulos SCSS
    const rules = config.module.rules
      .find((rule) => typeof rule.oneOf === 'object')
      .oneOf.filter((rule) => Array.isArray(rule.use));

    // Itera sobre las reglas encontradas
    rules.forEach((rule) => {
      rule.use.forEach((moduleLoader) => {
        // Verifica si el loader es css-loader y maneja archivos SCSS
        if (
          moduleLoader.loader?.includes('css-loader') &&
          !moduleLoader.loader?.includes('postcss-loader') &&
          rule.test?.toString().includes('scss')
        ) {
          // Asegura que la configuración de modules exista
          if (!moduleLoader.options.modules) {
            moduleLoader.options.modules = {};
          }

          // Configura getLocalIdent para usar la función originalIdent
          moduleLoader.options.modules.getLocalIdent = originalIdent;
        }
      });
    });

    return config;
  }
};

export default config;
