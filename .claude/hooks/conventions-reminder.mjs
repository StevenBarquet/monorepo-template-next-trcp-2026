#!/usr/bin/env node
/**
 * Hook PreToolUse (Write|Edit) — recordatorio de convenciones.
 *
 * Cuando se va a escribir/editar un archivo dentro de src/app (cliente) o
 * src/server (backend/tRPC), inyecta un recordatorio NO bloqueante que apunta a
 * claude.md como FUENTE ÚNICA DE VERDAD de las convenciones. No duplica reglas
 * aquí: solo pide releer la sección relevante y respetarla, para que las
 * convenciones se comporten como "prompt de sistema" presente en el momento de
 * escribir código.
 *
 * Determinista: se dispara siempre que el path coincida. La regla es firme por
 * defecto; solo puede saltarse si el usuario lo autoriza explícitamente para ese
 * archivo, y ese override NO aplica al resto de la conversación.
 *
 * Sin dependencias (no usa jq): lee el JSON del hook por stdin con Node.
 */

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let filePath = '';
  try {
    const input = JSON.parse(raw || '{}');
    filePath = input?.tool_input?.file_path ?? '';
  } catch {
    // JSON inválido → no estorbar, salir en silencio.
    process.exit(0);
  }

  // Normaliza separadores para comparar rutas de forma portable.
  const normalized = filePath.replace(/\\/g, '/');

  const isServer = normalized.includes('src/server');
  const isClient = normalized.includes('src/app');
  if (!isServer && !isClient) process.exit(0);

  // src/server manda: un archivo raramente cae en ambos, pero si lo hiciera,
  // el paradigma de backend es el relevante.
  const area = isServer ? 'SERVER (tRPC/Firebase)' : 'CLIENTE (Next App Router)';

  const specifics = isServer
    ? [
        'un router por entidad en src/server/api/routers/ y registrarlo en src/server/api/root.ts',
        'validación de inputs con Zod vía .input(schema) (sin wrapper async)',
        'tipos de dominio en src/server/entities/<entity>/ y acceso a datos vía createFirestoreRepo',
        'nunca leer process.env directo: importar de src/shared/config/allEnvs',
      ]
    : [
        'PREFERIR los generadores plop (npm run generate-comp / generate-page / generate-store) en vez de crear componentes, pages o stores a mano',
        "'use client' arriba en componentes de cliente; className string en el elemento raíz (nombre del componente) cuando no hay SCSS",
        'return types explícitos (: ReactElement), estructura de componente (CONSTS/HOOKS, MAIN, AUX, RENDER) y classNames en camelCase (sin comentarios decoradores de import)',
        'NO useEffect salvo casos permitidos, y NO useCallback/useMemo (React Compiler los hace redundantes)',
      ];

  const context = [
    `Vas a escribir código de ${area} (${normalized}).`,
    `Antes de generar el archivo, relee la sección relevante de claude.md y respétala. claude.md es la FUENTE ÚNICA DE VERDAD de las convenciones (no dupliques reglas de memoria; usa lo que diga el archivo, que puede haber cambiado).`,
    `Puntos que suelen olvidarse: ${specifics.map((s) => `\n  • ${s}`).join('')}`,
    `La regla es FIRME por defecto. Solo puedes saltarte una convención si el usuario te lo autorizó EXPLÍCITAMENTE para este archivo; ese override NO se extiende al resto de la conversación (este recordatorio vuelve a aplicar en el siguiente Write/Edit).`,
  ].join('\n\n');

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        additionalContext: context,
      },
    }),
  );
  process.exit(0);
});
