'use client';

// ---Dependencies
import { useEffect, useState, type ReactElement } from 'react';
// ---Components
import { ItemsList } from '../ItemsList/ItemsList';
import { CreateItemForm } from '../CreateItemForm/CreateItemForm';
// ---Config/Utils
import { vanillaTRCP } from 'src/app/_querys/config/vanilaClient';
import { type ExampleFromDB } from 'src/server/entities/example/exampleTypes';

/**
 * VanillaExample: mismo CRUD que `HelloWorld`, pero consumiendo tRPC con el
 * **cliente vanilla** (promesas asíncronas, estilo axios) en vez de hooks.
 *
 * - Fetch inicial de `example.getAll` al montar.
 * - Al resolver la mutación `example.upsert` sin error, vuelve a hacer fetch.
 * - Estado de carga/error manejado a mano (el cliente vanilla no trae cache).
 *
 * Reutiliza `ItemsList` y `CreateItemForm` para que la diferencia entre ambos
 * ejemplos sea solo el mecanismo de datos, no la UI.
 */
export function VanillaExample(): ReactElement {
  // -----------------------CONSTS, HOOKS, STATES
  const [items, setItems] = useState<ExampleFromDB[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // -----------------------MAIN METHODS
  // El React Compiler estabiliza esta función automáticamente (antes: useCallback).
  async function fetchItems(): Promise<void> {
    setIsLoading(true);
    setError(null);
    try {
      const data = await vanillaTRCP.example.getAll.query();
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreate(name: string): Promise<void> {
    setCreating(true);
    try {
      await vanillaTRCP.example.upsert.mutate({ id: crypto.randomUUID(), name });
      // La promesa resolvió sin error → refrescamos la lista.
      await fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear');
    } finally {
      setCreating(false);
    }
  }

  // -----------------------HELPERS
  // WHY: el cliente vanilla no tiene cache ni ciclo de vida, así que el fetch inicial
  // se dispara a mano en el mount (excepción "initial data fetching" de claude.md).
  // Es el punto de la demo: contrasta con HelloWorld, donde React Query lo hace solo.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial data fetch: el cliente vanilla no tiene cache, el mount es el único trigger (excepción documentada en claude.md)
    void fetchItems();
  }, []);

  // -----------------------RENDER
  return (
    <div className="VanillaExample">
      <p>tRPC · example (cliente vanilla):</p>
      <ItemsList items={items} isLoading={isLoading} error={error} />
      <div style={{ marginTop: 12 }}>
        <CreateItemForm onCreate={handleCreate} loading={creating} />
      </div>
    </div>
  );
}
