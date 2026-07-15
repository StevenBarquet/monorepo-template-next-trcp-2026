import { api } from 'src/app/_providers/_trpc/react';

export function useFetchExample() {
  return api.example.getAll.useQuery();
}

export function useUpsertExample() {
  const utils = api.useUtils();
  return api.example.upsert.useMutation({
    onSuccess: () => {
      void utils.example.getAll.invalidate();
    },
  });
}

export function useDeleteExample() {
  const utils = api.useUtils();
  return api.example.delete.useMutation({
    onSuccess: () => {
      void utils.example.getAll.invalidate();
    },
  });
}
