import { type ReactElement, type ReactNode } from 'react';
import { BottomNav } from '../BottomNav/BottomNav';

export function LayoutProvider({ children }: { children: ReactNode }): ReactElement {
  return (
    <main>
      {children}
      <BottomNav />
    </main>
  );
}
