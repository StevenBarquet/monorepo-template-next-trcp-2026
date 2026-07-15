'use client';

import { useEffect } from 'react';
import { allEnvs } from 'src/shared/config/allEnvs';

export function ServiceWorkerRegister(): null {
  // -----------------------CONSTS, HOOKS, STATES

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    // WHY: el SW solo debe correr en producción. En dev su `fetch` handler
    // intercepta cada navegación y choca con el HMR/RSC de Next → recargas
    // infinitas de `GET /`. Además desregistramos cualquier SW previo para
    // que un dev que ya lo tenía instalado se auto-corrija sin borrar caché a mano.
    if (allEnvs.NODE_ENV !== 'production') {
      void navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          registrations.forEach((registration) => registration.unregister())
        );
      return;
    }

    void navigator.serviceWorker.register('/sw.js');
  }, []);

  // -----------------------RENDER
  return null;
}
