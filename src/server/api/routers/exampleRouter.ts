import { createTRPCRouter, publicProcedure } from "src/server/api/trpc";
import { exampleRepo } from "src/server/entities/example/db/documentModel";
import {
  exampleUpsertSchema,
  exampleDeleteSchema,
} from "src/server/entities/example/validations/model";
import { type ExampleFromDB } from "src/server/entities/example/exampleTypes";

export const exampleRouter = createTRPCRouter({
  getAll: publicProcedure.query(async () => {
    const result = await exampleRepo.find();
    return result.results as ExampleFromDB[];
  }),

  upsert: publicProcedure
    .input(exampleUpsertSchema)
    .mutation(async ({ input }) => {
      const { id, ...data } = input;
      await exampleRepo.upsert({ id, ...data });
      return { success: true, id };
    }),

  delete: publicProcedure
    .input(exampleDeleteSchema)
    .mutation(async ({ input }) => {
      await exampleRepo.delete(input.id);
      return { success: true, id: input.id };
    }),
});
