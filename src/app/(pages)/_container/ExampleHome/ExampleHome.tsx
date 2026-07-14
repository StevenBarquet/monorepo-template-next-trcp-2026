'use client';

// ---Dependencies
import { type ReactElement, useState } from 'react';
import { Button, Checkbox, Input, Spin } from 'antd';
import { Icon } from '@iconify/react';
// ---Store
import { useExampleStore } from 'src/app/_store/exampleData/exampleStore';
// ---Querys
import {
  useFetchExample,
  useUpsertExample,
  useDeleteExample,
} from 'src/app/_querys/example/useFetchExample';
// ---Common
import { EmptyState } from 'src/app/_common/EmptyState/EmptyState';
// ---Config
import style from './ExampleHome.module.scss';

export function ExampleHome(): ReactElement {
  // -----------------------CONSTS, HOOKS, STATES
  const query = useFetchExample();
  const { items } = useExampleStore();
  const upsert = useUpsertExample();
  const remove = useDeleteExample();
  const [name, setName] = useState('');

  // -----------------------AUX METHODS
  function handleCreate(): void {
    const trimmed = name.trim();
    if (!trimmed) return;
    upsert.mutate({ id: crypto.randomUUID(), name: trimmed });
    setName('');
  }

  function handleToggle(id: string, done: boolean): void {
    upsert.mutate({ id, done });
  }

  function handleDelete(id: string): void {
    remove.mutate({ id });
  }

  // -----------------------RENDER
  return (
    <div className={style.ExampleHome}>
      <h1 className="title">Example</h1>

      <div className="form">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onPressEnter={handleCreate}
          placeholder="New item name"
          allowClear
        />
        <Button
          type="primary"
          onClick={handleCreate}
          loading={upsert.isPending}
          disabled={!name.trim()}
        >
          Add
        </Button>
      </div>

      {query.isLoading ? (
        <div className="loading">
          <Spin />
        </div>
      ) : items.length === 0 ? (
        <EmptyState icon="mdi:playlist-remove" text="No items yet" />
      ) : (
        <ul className="list">
          {items.map((item) => (
            <li key={item.id} className="item">
              <Checkbox
                checked={item.done}
                onChange={(e) => handleToggle(item.id, e.target.checked)}
              >
                <span className={item.done ? 'done' : ''}>{item.name}</span>
              </Checkbox>
              <Button
                type="text"
                danger
                onClick={() => handleDelete(item.id)}
                icon={<Icon icon="mdi:trash-can-outline" width={18} />}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
