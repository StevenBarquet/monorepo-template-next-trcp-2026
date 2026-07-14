# Next.js + tRPC + Firebase Template

Template base opinado para arrancar aplicaciones web con este stack. Trae una arquitectura ya definida (cliente React → tRPC → Firestore), convenciones de código, sistema de envs por capas y un CRUD de ejemplo listo para duplicar o borrar.

## Stack

- Next.js 14 (App Router)
- tRPC + React Query v5
- Zod (validación de inputs)
- Ant Design 5
- Zustand
- Firebase/Firestore
- SCSS Modules
- dayjs

Los formularios se hacen de forma **manual** (`useState` + componentes de Ant Design), sin librería de forms, para mantener el payload inicial ligero. Si un proyecto necesita forms complejos, puede agregar `react-hook-form`, `formik` u otra lib — el template no las incluye por defecto.

## Levantar el proyecto

```bash
npm install
npm run dev
```

Requiere el archivo `src/env/profiles/secrets.js` con las credenciales de Firebase (no se commitea).

## Manejo de envs

1. Utiliza `src/env/profiles/(default | dev | prod)` para agregar tus envs
2. Si tienes algún secreto real utiliza `src/env/profiles/secrets.js` o inyecta tus variables directamente en la terminal o plataforma de despliegue que uses
3. Para consumir tus secretos importalos de `secrets.js` o de `process.env` si seguiste el paso 2. Usa `secrets.js` sólo para desarrollo, no para producción
4. Para consumir tus envs en tu aplicación utiliza `src/shared/config/allEnvs.ts`
5. Todos los imports de archivos js de scripts y envs deben incluir la extensión en el path del import

## Arquitectura general

```
Cliente (React) → tRPC hooks → tRPC Router (server) → Firestore
                ↕
           Zustand Store
```

- El cliente nunca toca Firebase directamente, todo pasa por tRPC
- Las credenciales de Firebase NO llevan prefijo `NEXT_PUBLIC_` porque solo se usan en el servidor
- Firestore rules pueden estar en `allow: if true` porque el acceso está protegido a nivel de servidor

## Estructura del ejemplo

El template incluye un CRUD de ejemplo `example` como referencia del patrón a seguir. Puedes borrarlo o duplicarlo para crear features reales:

| Capa | Ubicación |
|------|-----------|
| Entity (types/modelo) | `src/server/entities/example` |
| Router tRPC | `src/server/api/routers/exampleRouter.ts` |
| Zustand store | `src/app/_store/exampleData` |
| Query hooks | `src/app/_querys/example` |
| Página | `src/app/(pages)/_container/ExampleHome` |

## Generadores (plop)

Para crear features rápido siguiendo las convenciones del template:

```bash
npm run generate-store   # nuevo store de Zustand
npm run generate-comp    # nuevo componente
npm run generate-page    # nueva página
```

## Notas importantes

### Patrón upsert — document ID provisto por el cliente

En lugar de `create` (que genera IDs automáticos), el patrón usa `upsert` con `setDoc(merge: true)` y un document ID provisto por el cliente. Esto:

- Evita duplicados naturalmente (el ID identifica de forma única al registro)
- Simplifica el CRUD a un solo método para crear y actualizar
- Hace las queries más intuitivas (puedes filtrar por prefijo de ID)

### Sincronización query → store con useEffect

React Query v5 eliminó el callback `onSuccess` de `useQuery` (solo sobrevive en `useMutation`). Para sincronizar la data del query con el Zustand store dependemos de un `useEffect` que observa `query.data`. Es la única forma soportada en v5 para este patrón. Ver `src/app/_querys/example/useFetchExample.ts`.

## Utils

- Icons: https://iconify.design/docs/iconify-icon/react.html
