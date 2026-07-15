import { useState } from 'react';

interface Params {
  onCreate: (name: string) => void | Promise<void>;
}

export function useCreateItemForm({ onCreate }: Params) {
  const [name, setName] = useState('');

  const handleChange = (value: string): void => setName(value);

  async function handleSubmit(): Promise<void> {
    const nombre = name.trim();
    if (!nombre) return;
    await onCreate(nombre);
    setName('');
  }

  return { name, handleChange, handleSubmit };
}
