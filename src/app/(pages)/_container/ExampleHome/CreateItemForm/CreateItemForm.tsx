'use client';

// ---Dependencies
import { useState, type ReactElement } from 'react';
// ---UI Dependencies
import { Button, Input, Space } from 'antd';

interface Props {
  onCreate: (name: string) => void;
  loading?: boolean;
}

/**
 * CreateItemForm: input + botón para crear un item (presentacional).
 * Maneja solo el estado del texto; delega el "crear" al padre vía `onCreate`.
 * Lo reutilizan ambos ejemplos de tRPC (React Query y cliente vanilla).
 */
export function CreateItemForm({ onCreate, loading }: Props): ReactElement {
  // -----------------------CONSTS, HOOKS, STATES
  const [name, setName] = useState('');

  // -----------------------MAIN METHODS
  function handleCreate(): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setName('');
  }

  // -----------------------RENDER
  return (
    <Space.Compact className="CreateItemForm" style={{ width: '100%' }}>
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        onPressEnter={handleCreate}
        placeholder="Nombre del nuevo item"
        allowClear
      />
      <Button type="primary" onClick={handleCreate} loading={loading}>
        Crear
      </Button>
    </Space.Compact>
  );
}
