import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { type NextRequest } from "next/server";

import { appRouter } from "src/server/api/root";
import { createTRPCContext } from "src/server/api/trpc";
import { allEnvs } from "src/shared/config/allEnvs";

/**
 * Envuelve el helper `createTRPCContext` y provee el contexto que necesita la API
 * tRPC al manejar una petición HTTP (p. ej. desde Client Components).
 */
const createContext = async (req: NextRequest) => {
  return createTRPCContext({
    headers: req.headers,
  });
};

const handler = (req: NextRequest) =>
  fetchRequestHandler({
    endpoint: "/api/trpc",
    req,
    router: appRouter,
    createContext: () => createContext(req),
    onError:
      allEnvs.NODE_ENV === "development"
        ? ({ path, error }) => {
            console.error(
              `❌ tRPC failed on ${path ?? "<no-path>"}: ${error.message}`
            );
          }
        : undefined,
  });

export { handler as GET, handler as POST };
