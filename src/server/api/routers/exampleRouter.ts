import { createTRPCRouter, publicProcedure } from "src/server/api/trpc";
import {
  exampleUpsertSchema,
  exampleDeleteSchema,
} from "src/server/entities/example/validations/model";
import { type ExampleFromDB } from "src/server/entities/example/exampleTypes";

/**
 * Router de ejemplo `example` — patrón query + mutation con validación Zod.
 *
 * Usa datos **mock in-memory** para que el template arranque y funcione SIN
 * configurar Firebase. Cuando conectes un proyecto Firestore real, cambia el
 * cuerpo de cada procedure por el repo (ver `src/server/entities/example/db/
 * documentModel.ts` → `exampleRepo`):
 *
 *   getAll: publicProcedure.query(async () => {
 *     const result = await exampleRepo.find();
 *     return result.results as ExampleFromDB[];
 *   }),
 *   upsert: publicProcedure.input(exampleUpsertSchema).mutation(async ({ input }) => {
 *     const { id, ...data } = input;
 *     await exampleRepo.upsert({ id, ...data });
 *     return { success: true, id };
 *   }),
 *   delete: publicProcedure.input(exampleDeleteSchema).mutation(async ({ input }) => {
 *     await exampleRepo.delete(input.id);
 *     return { success: true, id: input.id };
 *   }),
 *
 * `firestoreRepo` y `firestoreConfig` quedan intactos y listos para ese momento.
 */

// Datos mock in-memory (sin DB, como arranque del template).
const mockItems: ExampleFromDB[] = [
  { id: "1", name: "Primer elemento", description: "", done: false },
  { id: "2", name: "Segundo elemento", description: "", done: true },
];

export const exampleRouter = createTRPCRouter({
  getAll: publicProcedure.query(() => {
    return mockItems;
  }),

  upsert: publicProcedure
    .input(exampleUpsertSchema)
    .mutation(({ input }) => {
      const { id, ...data } = input;
      const existing = mockItems.find((item) => item.id === id);
      if (existing) {
        Object.assign(existing, data);
      } else {
        mockItems.push({
          id,
          name: data.name ?? "",
          description: data.description ?? "",
          done: data.done ?? false,
        });
      }
      return { success: true, id };
    }),

  delete: publicProcedure
    .input(exampleDeleteSchema)
    .mutation(({ input }) => {
      const index = mockItems.findIndex((item) => item.id === input.id);
      if (index !== -1) mockItems.splice(index, 1);
      return { success: true, id: input.id };
    }),
});
