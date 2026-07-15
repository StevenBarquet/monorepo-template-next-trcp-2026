import { useEffect, useState } from 'react';
import { vanillaTRCP } from 'src/app/_querys/config/vanilaClient';
import { type ExampleFromDB } from 'src/server/entities/example/exampleTypes';

/**
 * Encapsula el CRUD del ejemplo con el cliente vanilla de tRPC (promesas, sin
 * cache ni ciclo de vida). El `useEffect` de montaje vive aquí —aislado en un
 * hook de integración imperativa— porque el cliente vanilla no tiene un trigger
 * propio de fetch inicial, a diferencia de React Query en `HelloWorld`.
 */
export function useVanillaExampleData() {
  const [items, setItems] = useState<ExampleFromDB[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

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
      await fetchItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear');
    } finally {
      setCreating(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- fetch inicial: el cliente vanilla no tiene cache ni trigger propio; el mount es el único disparador.
    void fetchItems();
  }, []);

  return { items, isLoading, error, creating, handleCreate };
}
