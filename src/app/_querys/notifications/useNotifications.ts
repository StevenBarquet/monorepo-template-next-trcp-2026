import { useState } from 'react';
import { api } from 'src/app/_providers/_trpc/react';

/**
 * useOnNotification: se suscribe al canal SSE `notifications.onNotification` y
 * acumula los mensajes recibidos en estado local. tRPC reconecta solo tras una
 * caída (reenvía el `lastEventId`), gracias a `tracked()` en el servidor.
 */
export function useOnNotification() {
  const [notifications, setNotifications] = useState<string[]>([]);

  api.notifications.onNotification.useSubscription(undefined, {
    onData: (event) => {
      // El payload viene envuelto por `tracked()`: { id, data }.
      const message = event.data.message;
      setNotifications((prev) => [...prev, message]);
    },
  });

  return { notifications };
}

/**
 * usePingNotification: dispara la mutation `notifications.ping`, que emite una
 * notificación al canal. Todos los suscritos (incluida esta pestaña) la reciben.
 */
export function usePingNotification() {
  const ping = api.notifications.ping.useMutation();
  return { ping: ping.mutate, isPinging: ping.isPending };
}
