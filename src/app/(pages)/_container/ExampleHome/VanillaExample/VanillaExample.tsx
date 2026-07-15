'use client';

import { type ReactElement } from 'react';
import { ItemsList } from '../ItemsList/ItemsList';
import { CreateItemForm } from '../CreateItemForm/CreateItemForm';
import { useVanillaExampleData } from './useVanillaExampleData';
import style from './VanillaExample.module.scss';

/**
 * VanillaExample: mismo CRUD que `HelloWorld`, pero consumiendo tRPC con el
 * cliente vanilla (promesas asíncronas) en vez de hooks de React Query. Toda la
 * lógica de datos vive en `useVanillaExampleData`; aquí solo se renderiza.
 *
 * Reutiliza `ItemsList` y `CreateItemForm` para que la diferencia entre ambos
 * ejemplos sea solo el mecanismo de datos, no la UI.
 */
export function VanillaExample(): ReactElement {
  // -----------------------CONSTS, HOOKS, STATES
  const { items, isLoading, error, creating, handleCreate } = useVanillaExampleData();

  // -----------------------RENDER
  return (
    <div className={style.VanillaExample}>
      <p>tRPC · example (cliente vanilla):</p>
      <ItemsList items={items} isLoading={isLoading} error={error} />
      <div className="formRow">
        <CreateItemForm onCreate={handleCreate} loading={creating} />
      </div>
    </div>
  );
}
