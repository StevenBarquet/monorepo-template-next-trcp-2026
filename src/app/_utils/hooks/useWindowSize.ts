import { useState } from 'react';
import { useEventListener } from './useEventListener';
import { useIsomorphicLayoutEffect } from './useIsomorphicLayoutEffect';

interface WindowSize {
  width: number;
  height: number;
}

/**
 * Devuelve las dimensiones de la ventana y las mantiene sincronizadas en cada resize.
 */
export function useWindowSize(): WindowSize {
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: 0,
    height: 0,
  });

  const handleSize = (): void => {
    setWindowSize({
      width: window.innerWidth,
      height: window.innerHeight,
    });
  };

  useEventListener('resize', handleSize);

  // Fija el tamaño en la primera carga del cliente (aún sin evento de resize).
  useIsomorphicLayoutEffect(() => handleSize(), []);

  return windowSize;
}
