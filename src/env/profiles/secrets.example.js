// Plantilla de secretos. Copia este archivo como `secrets.js` (gitignored) y
// rellena los valores reales para desarrollo local.
//
//   cp src/env/profiles/secrets.example.js src/env/profiles/secrets.js
//
// En producción inyecta las variables vía process.env en tu plataforma de
// despliegue en lugar de usar este archivo.
class Environments {
  // ---------------------------BACKEND ------
  FIREBASE_API_KEY = '';
  FIREBASE_APP_ID = '';
  FIREBASE_MESSAGING_SENDER_ID = '';
  // Ejemplo de secreto dependiente de entorno (ver prod.mjs)
  SUPER_SECRET_EXAMPLE = '';
}

/**@type {{[s: string]: string}} */
// @ts-ignore
export const secrets = new Environments();
