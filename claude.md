# Language

- SIEMPRE responde en español. Nunca uses inglés en tus respuestas al usuario.

# Project Rules

## Git Policy

- NEVER commit, push, or interact with git in any way
- The user is solely responsible for all git operations
- Do not run git add, git commit, git push, git stash, or any other git command

## Stack

- Next.js 16 (App Router, **React Compiler** activo — ver Memoización)
- tRPC 11 (with SuperJSON transformer, **Zod 4** for input validation)
- React Query 5 (via tRPC react hooks)
- Ant Design 6 (ConfigProvider for theming)
- Manual forms (useState + Ant Design components) — no forms library, to keep the initial payload light
- Zustand 5 (with devtools middleware) for client state
- Firebase/Firestore as database (via `createFirestoreRepo` pattern)
- SCSS Modules for styling
- dayjs for dates
- react-forge-grid (Frow, Fcol) for form layouts
- TypeScript strict

## Dependencies

- **Package manager: npm.** Runtime **Node ≥26** (`engines` en `package.json`).
- **PROHIBIDO instalar dependencias sin el flag `-E` (`--save-exact`).** Siempre
  versiones exactas, nunca rangos con caret (`^`) ni tilde (`~`). Ejemplo correcto:
  `npm install -E <pkg>` / `npm install -D -E <pkg>`. Todo `package.json` de este
  repo está pineado a versión exacta: si termina con `^` o `~`, es un error —
  pínnealo.
  ⚠️ Poner la versión en el nombre (`npm i pkg@1.2.3`) **NO basta**: npm igual
  escribe `^1.2.3`. El flag `-E` es obligatorio SIEMPRE, incluso con versión
  explícita. Antes de correr cualquier `npm install`, verifica que `-E` esté presente.

## Scaffolding — Prefer Generators

- Para crear componentes, páginas o stores, **usa los generadores plop**
  (`npm run generate-comp`, `npm run generate-page`, `npm run generate-store`) en vez
  de crear los archivos a mano. Garantizan estructura, naming y boilerplate
  consistentes con estas convenciones.
- Crea archivos a mano solo cuando ningún generador cubra el caso.
- Si un generador produce algo desactualizado respecto a estas reglas, **arregla la
  plantilla** (`generators/`), no solo el archivo generado.

> **Hook de convenciones.** Existe un hook `PreToolUse` (ver
> [`.claude/settings.json`](.claude/settings.json) →
> [`.claude/hooks/conventions-reminder.mjs`](.claude/hooks/conventions-reminder.mjs))
> que, al escribir/editar archivos en `src/app` o `src/server`, reinyecta un
> recordatorio de releer la sección relevante de este archivo. **claude.md es la fuente
> única de verdad**: agrega o modifica convenciones AQUÍ; el hook solo apunta a este
> archivo, no duplica reglas. La regla es firme por defecto; solo se salta si el usuario
> lo autoriza explícitamente para ese archivo (sin extenderse al resto de la conversación).

## Verification (before calling something done)

- Tras cambios no triviales, **verifica que compila** antes de darlo por terminado:
  `npm run build` (o al menos `tsc --noEmit` + levantar `npm run dev`) y `npm run lint`.
- Confirmar que **no hay errores ni warnings** nuevos.
- No reportar un cambio como completo sin esta verificación.

## Prefer Modern Syntax

- Al tocar configs, estilos o TS, usa siempre la **API moderna vigente** de cada
  herramienta y evita sintaxis deprecada aunque "todavía funcione". Ejemplos ya
  adoptados: `@use`/`@forward` en Sass (nunca `@import`), módulo `sass:color`
  (`color.mix(...)`) en vez de las funciones globales `mix()`/`lighten()`/`darken()`.

## No Quick-Fix Hacks

- **Nunca implementes soluciones rápidas que trasladen complejidad al developer.**
  Si un problema es de tooling/config, resuélvelo en tooling/config — no ensucies el
  código fuente para "salir del paso".
- Ante un problema de build/runtime, **arregla la configuración o cambia la
  herramienta** — nunca parches repetitivos en el código fuente.

## Project Structure

```
src/
├── app/
│   ├── (pages)/          # Route groups
│   │   ├── _container/   # Page-level components (one per page)
│   │   └── page.tsx      # Thin — just re-exports the container
│   ├── _common/          # Generic reusable UI building blocks (design-system level)
│   ├── _layout/          # App shell components (nav, headers, wrappers)
│   ├── _providers/       # Logical wrappers (providers, contexts, library config)
│   ├── _querys/          # tRPC fetch hooks (one file per entity)
│   ├── _store/           # Zustand stores (one folder per domain)
│   ├── _utils/           # Hooks and utility functions
│   ├── _styles/          # Global SCSS (variables, utils, theme)
│   └── _config/          # App-level config
├── server/
│   ├── api/
│   │   ├── trpc.ts       # tRPC initialization (don't touch)
│   │   ├── root.ts       # Router aggregation
│   │   └── routers/      # One router per entity
│   ├── entities/         # Types and models per entity
│   └── firebase/         # Firestore config and repo factory
└── shared/               # Shared between client and server
```

## Component Conventions

### Structure

Every component follows this internal structure:

```tsx
// -----------------------CONSTS, HOOKS, STATES
// -----------------------MAIN METHODS
// -----------------------AUX METHODS
// -----------------------RENDER
```

### Naming and Files

- Component name in PascalCase matches its folder and file name
- Each component lives in its own folder: `ComponentName/ComponentName.tsx`
- SCSS module file: `ComponentName/ComponentName.module.scss`
- Auxiliary files (utils, constants, hooks) go in the same folder as the component that uses them

### Component Placement (Where does it live?)

Decide placement by asking: **who uses this component?**

| Who uses it | Where it lives | Examples |
|-------------|---------------|----------|
| Any component, context-agnostic (design-system level) | `src/app/_common/` | `EmptyState`, `Button`, generic form inputs |
| All pages (app shell / global visual structure) | `src/app/_layout/` | `BottomNav`, `PageHeader`, `LayoutProvider` |
| All pages (logical wrapper, non-visual) | `src/app/_providers/` | `TRPCReactProvider`, `AntdProv`, `AllProviders` |
| A single parent component | Co-located inside the parent's folder | `ItemRow/` inside `ExampleHome/` |

### Co-location Rules

Components specific to a parent live inside its folder, mirroring the component tree:

```
ParentComponent/
├── ParentComponent.tsx
├── ParentComponent.module.scss
├── ChildA/
│   ├── ChildA.tsx
│   ├── ChildA.module.scss
│   ├── GrandchildX/
│   │   └── GrandchildX.tsx
│   └── GrandchildY/
│       └── GrandchildY.tsx
└── ChildB/
    └── ChildB.tsx
```

- Hooks, utils, constants that are specific to a component live in that component's folder
- If `_common/` grows, group by type: `_common/buttons/`, `_common/FormControl/`, etc.

### Abstraction Rule

When a pattern (component, hook, util, mixin) repeats across unrelated components, extract it into `_common/`, `_utils/`, or `_styles/` as appropriate. Do not tolerate copy-paste across siblings.

### Style Import Variable

Use `style` (singular), not `styles`:

```tsx
import style from './MyComponent.module.scss';
```

### className Usage

- The root element uses the SCSS module reference: `className={style.ComponentName}`
- All child elements use plain string classNames: `className="childClass"`
- Never reference `style.xxx` for anything other than the root element
- This works because SCSS modules have class collision names disabled in this project
- If the component has NO SCSS file, the root also uses a plain string: `className="ComponentName"`

### Class naming — camelCase

- Todas las clases y classNames van en **camelCase**, nunca kebab-case ni
  snake_case. El nombre del componente raíz es PascalCase (coincide con el
  componente); los hijos son camelCase: `dayHeader`, `emptyState`, `badgeActive`.

```tsx
<div className="dayHeader">      {/* GOOD */}
<div className="day-header">     {/* BAD — kebab-case */}
```

## Styling Rules

### SCSS Module Boilerplate

Every SCSS module file MUST forward variables and utils, even if not immediately used. Use `@use ... as *` (modern Sass module system — `@import` is deprecated and slated for removal in Dart Sass 3):

```scss
@use '/src/app/_styles/variables' as *;
@use '/src/app/_styles/utils' as *;

.ComponentName {
  // styles here
}
```

The `as *` suffix keeps variables and mixins available unqualified (`$primaryColor`, `@include onlyIn(mob)`), matching the plop generators. Inside `_styles/`, color helpers come from `sass:color` (`@use 'sass:color'; color.mix(...)`) and map helpers from `sass:map`.

### Minimize classNames in JSX

- The root element gets the component name className — that's mandatory
- For child elements, prefer targeting HTML tag specificity inside the parent scope rather than adding classNames
- Good targets: `h1`, `h2`, `header`, `footer`, `ul`, `li`, `button`, `blockquote`, `table`, `th`, `td`, `p`, `strong`, `small`
- Avoid targeting overly generic tags: `span`, `div` — these need a className
- Only add a className when the tag is too generic or when there are multiple sibling elements of the same tag that need different styles

```scss
// GOOD: targeting specific tags within component scope
.DaySummary {
  header { ... }
  ul { ... }
  li { ... }
  blockquote { ... }
}

// GOOD: className only when needed for specificity
.DaySummary {
  .badge { ... }
  .empty { ... }
}
```

### Nesting Rules

- Only 1 level of nesting depth inside the component class
- For deeper specificity, chain class names on the same level:

```scss
// GOOD
.Parent {
  .child .grandchild { ... }
}

// BAD
.Parent {
  .child {
    .grandchild { ... }
  }
}
```

### No :global Required

SCSS modules have class collision names disabled — no need for `:global` to target library classes (like Ant Design). Just write them directly:

```scss
.ExampleList {
  .ant-list-item { ... }
}
```

### No Inline Styles (almost)

- Never use inline `style={{}}` for layout or design
- Acceptable inline style: dynamic values that come from JS (like `backgroundColor` from a variable/map)
- If you already have a className, all its styles go in the SCSS file

### Style Responsibility

- Each component is responsible for styling its OWN elements only
- Never style a child component's internal elements from a parent's SCSS
- You CAN control a child component's positioning/margin from the parent (e.g., margin, grid placement)

## tRPC Conventions

### Router Structure

- One router file per entity in `src/server/api/routers/`
- Use **Zod** for input validation
- Validation via `.input(mySchema)` — Zod schemas plug directly into tRPC's `.input()`, no async wrapper needed
- Register routers in `src/server/api/root.ts`

### When Routers Grow

- If a router file grows large, extract logic (mock data, helpers, validation schemas) into separate files in the same directory or in `src/server/entities/<entity>/`

### Client-Side Hooks

- Fetch hooks live in `src/app/_querys/<entity>/`
- Hook names: `useFetch<Entity><Action>` (e.g., `useFetchExample`)
- Los fetch hooks devuelven el resultado de `useQuery` y los componentes consumen
  `query.data` directamente (patrón idiomático de React Query 5). **No** existe el
  callback `onSuccess` en `useQuery` en RQ5, así que no se usa para sincronizar al
  store. Reserva Zustand para estado de cliente (UI, sesión), no para cachear la
  respuesta del servidor — de eso ya se encarga React Query.

## Zustand Store Conventions

- One store per domain in `src/app/_store/<domain>/`
- Always use `devtools` middleware with a descriptive name
- Define `State` interface, `initialState`, and the store interface extending State
- Always include a `reset` method
- Derived/computed values can be functions on the store (e.g., `getSelectedEntry`)
- Use the `update` pattern from plop template for simple stores: `update: (data) => set((state) => ({ ...state, ...data }))`

## Environment Variables

### Structure

```
src/env/
├── profiles/
│   ├── default.mjs    # Base variables (shared across all environments)
│   ├── dev.mjs        # Dev-only overrides
│   ├── prod.mjs       # Prod-only overrides
│   └── secrets.js     # Sensitive values (gitignored, local-only)
└── loadEnvs.mjs       # Loader: merges layers, validates, exports
```

### How It Works

- `loadEnvs.mjs` merges: `defaultEnvs + runtimeEnvs (dev or prod based on NODE_ENV)`
- Runtime envs override default envs on key collision
- After merge, `verify()` validates that no variable is undefined or empty string — fails fast with descriptive error
- Final typed export: `src/shared/config/allEnvs.ts` casts the validated result as `NonUndefined<>` so TypeScript knows all values are `string`

### Adding a New Variable

1. **Non-sensitive:** Add directly in `default.mjs`, `dev.mjs`, or `prod.mjs` as appropriate
2. **Sensitive:** Add to `secrets.js` with the real value, then reference it in `default.mjs` (or `prod.mjs`) with the pattern:
   ```js
   MY_VAR = process.env.MY_VAR || secrets?.MY_VAR;
   ```
3. Import from `src/shared/config/allEnvs` wherever needed — never use `process.env` directly in app code

### Conventions

- Frontend variables require `NEXT_PUBLIC_` prefix
- `secrets.js` is the local fallback; in production, values are injected via `process.env`
- Each profile file uses the `class Environments` + named export pattern
- Never commit `secrets.js` — it's gitignored

## Form Conventions

### Manual Forms (no library)

Forms are implemented **without a forms library**: plain `useState` for the values plus Ant Design components (`Input`, `Select`, `Checkbox`, etc.). This keeps the initial payload light.

### Custom Hook Pattern

Every form MUST be implemented through a custom hook that encapsulates all form logic. The component only renders — it never owns form state or submit logic.

```tsx
// useMyForm.ts
export function useMyForm() {
  const [values, setValues] = useState(initialValues);

  const handleChange = (key, value) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async () => {
    // validate (optionally with a Zod schema shared with the server)
    // run tRPC mutation, side-effects (swal confirms, close drawer)
  };

  return { values, handleChange, handleSubmit };
}

// MyFormComponent.tsx
export function MyFormComponent(): ReactElement {
  const { values, handleChange, handleSubmit } = useMyForm();
  // render Ant Design inputs bound to values / handleChange
}
```

### Rules

- The hook owns: value state, validation (may reuse a Zod schema shared with the server to validate before submitting), submit (tRPC mutation) and side effects (swal confirms, closing drawers)
- The hook returns `{ values, setValue/handleChange, handleSubmit, ... }` — the component destructures and renders
- The component is purely presentational — it never owns form state or submit logic
- Hook file lives in the same folder as the component: `ComponentName/useComponentNameForm.ts`
- If a project needs complex forms, it can add `react-hook-form` or `formik`, but the template does not include them by default

## useEffect Rules

- **Never use `useEffect` unless absolutely impossible to achieve otherwise**
- Para datos del servidor: consume `query.data` del hook de React Query directamente
  (no lo copies al store con un `useEffect`). React Query ya es tu cache de servidor.
- For derived state: compute it inline or use Zustand computed functions
- For subscriptions/event listeners: use dedicated hooks (`useEventListener`)
- If you think you need `useEffect`, first consider: Zustand, context, `onSuccess`, computed values, or restructuring the data flow
- The only acceptable uses: third-party library integration that requires imperative setup, or browser APIs with no React binding

## Memoización

- **NO uses `useCallback` ni `useMemo`.** El React Compiler (activo en el build vía
  `reactCompiler: true` en `next.config.js`) memoiza automáticamente componentes y
  hooks: escribe funciones y valores normales.

## TypeScript Conventions

- Use `type` imports where possible
- Export constants with `as const` for literal types
- Define domain types in `src/server/entities/<entity>/`
- Prefer union types over enums (`'A' | 'B' | 'C' | 'D'`)
- Extract constants arrays for runtime use: `const CALIFICACIONES = ['A', 'B', 'C', 'D'] as const`

## General Code Style

- Use named exports, never default exports (except Next.js pages that require it)
- `'use client'` directive at the top of client components
- Explicit return types on components (`: ReactElement`)
- No comments explaining WHAT — only WHY when non-obvious
- **Idioma del código: español.** Nombres de variables, funciones, etc. van en
  español por defecto. Se permite inglés en un nombre puntual solo si **reduce
  significativamente** su longitud sin perder claridad. Comentarios, JSDoc, notas,
  mensajes de commit y textos van **siempre en español**.
- Keep JSX clean and readable — minimal props, minimal className noise
- Prefer semantic HTML tags for both accessibility and styling convenience
- Responsive design via the `onlyIn()` mixin (mob, desk, xs, sm, md, lg, xl, xxl)

## File Organization

- Los imports van todos **hasta arriba del archivo**. No importa su orden, su
  agrupación ni el estilo — solo que estén al inicio.
- No uses comentarios decoradores de sección en los imports (`// ---Dependencies`,
  `// ---Styles`, etc.).
