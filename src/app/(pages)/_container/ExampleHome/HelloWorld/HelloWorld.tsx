'use client';

// ---Dependencies
import type { ReactElement } from 'react';
// ---UI Dependencies
import { Button } from 'antd';
// ---Custom Hooks
import {
  useFetchExample,
  useUpsertExample,
  useDeleteExample,
} from 'src/app/_querys/example/useFetchExample';
import {
  useOnNotification,
  usePingNotification,
} from 'src/app/_querys/notifications/useNotifications';
// ---Store
import { useExampleStore } from 'src/app/_store/exampleData/exampleStore';
// ---Components
import { ItemsList } from '../ItemsList/ItemsList';
import { CreateItemForm } from '../CreateItemForm/CreateItemForm';
// ---Config/Utils
import { allEnvs } from 'src/shared/config/allEnvs';

/**
 * HelloWorld: ejemplo end-to-end de tRPC con el patrón **TanStack React Query**
 * (hooks: cache + refetch + estados automáticos).
 *
 * Las llamadas al BE NO viven aquí: se encapsulan en hooks bajo `src/app/_querys/`
 * y sincronizan con el store de Zustand. El componente solo consume la data y
 * dispara acciones — no sabe de tRPC, cache ni invalidación.
 *
 * Ver `VanillaExample` para el mismo CRUD con el cliente vanilla (promesas).
 */
export function HelloWorld(): ReactElement {
  // -----------------------CONSTS, HOOKS, STATES
  const query = useFetchExample();
  const { items } = useExampleStore();
  const upsert = useUpsertExample();
  const remove = useDeleteExample();
  const { notifications } = useOnNotification();
  const { ping, isPinging } = usePingNotification();

  // -----------------------MAIN METHODS
  function handleCreate(name: string): void {
    upsert.mutate({ id: crypto.randomUUID(), name });
  }

  function handleToggle(id: string, done: boolean): void {
    upsert.mutate({ id, done });
  }

  function handleDelete(id: string): void {
    remove.mutate({ id });
  }

  // -----------------------RENDER
  return (
    <div className="HelloWorld">
      <p>
        Entorno actual: <span>{allEnvs.NODE_ENV}</span>
      </p>

      <p>tRPC · example (React Query):</p>
      <ItemsList
        items={items}
        isLoading={query.isLoading}
        error={query.error?.message ?? null}
        onToggle={handleToggle}
        onDelete={handleDelete}
      />
      <div style={{ marginTop: 12 }}>
        <CreateItemForm onCreate={handleCreate} loading={upsert.isPending} />
      </div>

      <p style={{ marginTop: 12 }}>tRPC · subscription (SSE):</p>
      <Button onClick={() => ping({ message: 'Hola desde el cliente' })} loading={isPinging}>
        Enviar notificación
      </Button>
      {notifications.length > 0 && (
        <ul className="ItemsList">
          {notifications.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
