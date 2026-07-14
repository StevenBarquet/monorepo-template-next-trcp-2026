import { useEffect } from 'react';
import { api } from 'src/app/_providers/_trpc/react';
import { useExampleStore } from 'src/app/_store/exampleData/exampleStore';

export function useFetchExample() {
  const { setItems } = useExampleStore();
  const query = api.example.getAll.useQuery();

  useEffect(() => {
    if (query.data) setItems(query.data);
  }, [query.data, setItems]);

  return query;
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
