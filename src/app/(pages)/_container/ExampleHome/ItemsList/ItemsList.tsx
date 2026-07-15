'use client';

import { type ReactElement } from 'react';
import { Button, Checkbox } from 'antd';
import { Icon } from '@iconify/react';
import { type ExampleFromDB } from 'src/server/entities/example/exampleTypes';
import style from './ItemsList.module.scss';

interface Props {
  items?: ExampleFromDB[];
  isLoading?: boolean;
  error?: string | null;
  onToggle?: (id: string, done: boolean) => void;
  onDelete?: (id: string) => void;
}

/**
 * ItemsList: renderiza la lista de items (presentacional puro).
 * No sabe de dónde vienen los datos — lo reutilizan ambos ejemplos de tRPC
 * (React Query y cliente vanilla).
 */
export function ItemsList({
  items,
  isLoading,
  error,
  onToggle,
  onDelete,
}: Props): ReactElement {
  // -----------------------RENDER
  if (isLoading) return <p className={style.ItemsList}>Cargando…</p>;
  if (error) return <p className={style.ItemsList}>Error: {error}</p>;
  if (!items?.length) return <p className={style.ItemsList}>Sin items.</p>;

  return (
    <ul className={style.ItemsList}>
      {items.map((item) => (
        <li key={item.id}>
          <Checkbox
            checked={item.done}
            onChange={(e) => onToggle?.(item.id, e.target.checked)}
          >
            <span className={item.done ? 'done' : ''}>{item.name}</span>
          </Checkbox>
          {onDelete && (
            <Button
              type="text"
              danger
              size="small"
              onClick={() => onDelete(item.id)}
              icon={<Icon icon="mdi:trash-can-outline" width={16} />}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
