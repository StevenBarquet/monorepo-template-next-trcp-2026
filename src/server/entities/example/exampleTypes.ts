export interface ModelExample {
  name: string;
  description: string;
  done: boolean;
}

export interface ExampleFromDB extends ModelExample {
  id: string;
}

export type UpsertExample = Partial<ModelExample> & { id: string };
