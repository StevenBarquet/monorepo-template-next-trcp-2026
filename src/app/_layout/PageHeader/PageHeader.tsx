'use client';

import { type ReactElement } from 'react';
import style from './PageHeader.module.scss';

interface Props {
  subtitle: string;
}

export function PageHeader({ subtitle }: Props): ReactElement {
  // -----------------------RENDER
  return (
    <header className={style.PageHeader}>
      <span className="brandIcon">⚡</span>
      <div className="brandText">
        <h1>App Template</h1>
        <span className="brandSub">{subtitle}</span>
      </div>
    </header>
  );
}
