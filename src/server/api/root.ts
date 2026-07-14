import { exampleRouter } from "src/server/api/routers/exampleRouter";
import { notificationsRouter } from "src/server/api/routers/notificationsRouter";
import { createCallerFactory, createTRPCRouter } from "src/server/api/trpc";

export const appRouter = createTRPCRouter({
  example: exampleRouter,
  notifications: notificationsRouter,
});

// export type definition of API
export type AppRouter = typeof appRouter;

/**
 * Create a server-side caller for the tRPC API.
 * @example
 * const trpc = createCaller(createContext);
 * const res = await trpc.example.getAll();
 */
export const createCaller = createCallerFactory(appRouter);
