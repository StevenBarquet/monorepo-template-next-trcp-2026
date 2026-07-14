'use client';

// ---Dependencies
import type { ReactElement } from 'react';
// ---Components
import { HelloWorld } from './HelloWorld/HelloWorld';
import { VanillaExample } from './VanillaExample/VanillaExample';
// ---Config
import style from './ExampleHome.module.scss';

/**
 * ExampleHome: contenedor principal de la landing. Placeholder base del template
 * — reemplázalo por el contenido real de tu proyecto. Demuestra el CRUD `example`
 * consumido de dos formas: React Query (HelloWorld) y cliente vanilla (VanillaExample).
 */
export function ExampleHome(): ReactElement {
  // -----------------------RENDER
  return (
    <div className={style.ExampleHome}>
      <div className="centerContainer">
        <h2>
          Next.js <span>tRPC · Firebase</span>
        </h2>
        <div className="card">
          <h3>Frontend listo 🎉</h3>
          <HelloWorld />
        </div>
        <div className="card">
          <h3>tRPC · cliente vanilla</h3>
          <VanillaExample />
        </div>
      </div>
    </div>
  );
}
