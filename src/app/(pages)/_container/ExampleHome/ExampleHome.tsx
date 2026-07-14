'use client';

// ---Dependencies
import { type ReactElement, useState } from 'react';
import { Button, Checkbox, Input, List } from 'antd';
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

      {items.length === 0 && !query.isLoading ? (
        <EmptyState icon="mdi:playlist-remove" text="No items yet" />
      ) : (
        <List
          className="list"
          loading={query.isLoading}
          dataSource={items}
          renderItem={(item) => (
            <List.Item
              className="item"
              actions={[
                <Button
                  key="delete"
                  type="text"
                  danger
                  onClick={() => handleDelete(item.id)}
                  icon={<Icon icon="mdi:trash-can-outline" width={18} />}
                />,
              ]}
            >
              <Checkbox
                checked={item.done}
                onChange={(e) => handleToggle(item.id, e.target.checked)}
              >
                <span className={item.done ? 'done' : ''}>{item.name}</span>
              </Checkbox>
            </List.Item>
          )}
        />
      )}
    </div>
  );
}
