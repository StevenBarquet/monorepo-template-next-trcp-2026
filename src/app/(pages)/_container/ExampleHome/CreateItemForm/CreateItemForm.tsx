'use client';

import { type ReactElement } from 'react';
import { Button, Input, Space } from 'antd';
import { useCreateItemForm } from './useCreateItemForm';

interface Props {
  onCreate: (name: string) => void | Promise<void>;
  loading?: boolean;
}

/**
 * CreateItemForm: input + botón para crear un item (presentacional puro).
 * Toda la lógica del formulario vive en `useCreateItemForm`; el padre solo
 * inyecta la operación de datos (`onCreate`), que difiere entre el ejemplo de
 * React Query y el de cliente vanilla.
 */
export function CreateItemForm({ onCreate, loading }: Props): ReactElement {
  // -----------------------CONSTS, HOOKS, STATES
  const { name, handleChange, handleSubmit } = useCreateItemForm({ onCreate });

  // -----------------------RENDER
  return (
    <Space.Compact className="CreateItemForm">
      <Input
        value={name}
        onChange={(e) => handleChange(e.target.value)}
        onPressEnter={handleSubmit}
        placeholder="Nombre del nuevo item"
        allowClear
      />
      <Button type="primary" onClick={handleSubmit} loading={loading}>
        Crear
      </Button>
    </Space.Compact>
  );
}
