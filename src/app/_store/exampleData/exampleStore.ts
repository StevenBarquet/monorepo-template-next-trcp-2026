import { create, type StateCreator } from 'zustand';
import { devtools } from 'zustand/middleware';
import { type ExampleFromDB } from 'src/server/entities/example/exampleTypes';

interface State {
  items: ExampleFromDB[];
}

const initialState: State = {
  items: [],
};

export interface ExampleStore extends State {
  setItems: (items: ExampleFromDB[]) => void;
  reset: () => void;
}

const actions: StateCreator<ExampleStore> = (set) => ({
  ...initialState,
  setItems: (items) => set({ items }),
  reset: () => set(initialState),
});

export const useExampleStore = create<ExampleStore>()(
  devtools(actions, { name: 'ExampleData' }),
);
