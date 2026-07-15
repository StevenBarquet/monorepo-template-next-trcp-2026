'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  loggerLink,
  httpSubscriptionLink,
  splitLink,
  unstable_httpBatchStreamLink,
} from '@trpc/client';
import { createTRPCReact } from '@trpc/react-query';
import { type inferRouterInputs, type inferRouterOutputs } from '@trpc/server';
import { type ReactElement, useState } from 'react';
import SuperJSON from 'superjson';

import { type AppRouter } from 'src/server/api/root';
import { allEnvs } from 'src/shared/config/allEnvs';

const createQueryClient = () => new QueryClient();

let clientQueryClientSingleton: QueryClient | undefined = undefined;
const getQueryClient = () => {
  if (typeof window === 'undefined') {
    // Server: siempre un query client nuevo por request.
    return createQueryClient();
  }
  // Browser: singleton para reutilizar el mismo query client.
  return (clientQueryClientSingleton ??= createQueryClient());
};

export const api = createTRPCReact<AppRouter>();
export type trcpReactApi = typeof api;
/**
 * Inference helper for inputs.
 *
 * @example type HelloInput = RouterInputs['example']['hello']
 */
export type RouterInputs = inferRouterInputs<AppRouter>;

/**
 * Inference helper for outputs.
 *
 * @example type HelloOutput = RouterOutputs['example']['hello']
 */
export type RouterOutputs = inferRouterOutputs<AppRouter>;

export function TRPCReactProvider(props: { children: React.ReactNode }): ReactElement {
  const queryClient = getQueryClient();

  const [trpcClient] = useState(() =>
    api.createClient({
      links: [
        loggerLink({
          enabled: (op) =>
            allEnvs.NODE_ENV === 'development' ||
            (op.direction === 'down' && op.result instanceof Error),
        }),
        // splitLink enruta por tipo de operación:
        //  - subscriptions → httpSubscriptionLink (SSE, realtime sencillo).
        //  - queries/mutations → httpBatchStreamLink (HTTP con batching).
        splitLink({
          condition: (op) => op.type === 'subscription',
          true: httpSubscriptionLink({
            transformer: SuperJSON,
            url: getBaseTrcpUrl() + '/api/trpc',
          }),
          false: unstable_httpBatchStreamLink({
            transformer: SuperJSON,
            url: getBaseTrcpUrl() + '/api/trpc',
            headers: () => {
              const headers = new Headers();
              headers.set('x-trpc-source', 'nextjs-react');
              return headers;
            },
          }),
        }),
      ],
    })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <api.Provider client={trpcClient} queryClient={queryClient}>
        {props.children}
      </api.Provider>
    </QueryClientProvider>
  );
}

export function getBaseTrcpUrl(): string {
  if (typeof window !== 'undefined') return window.location.origin;
  // VERCEL_URL/PORT son variables de infraestructura inyectadas por el host, no
  // config de app: no pasan por allEnvs porque no existen en local y romperían verify().
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return `http://localhost:${process.env.PORT ?? 3000}`;
}
