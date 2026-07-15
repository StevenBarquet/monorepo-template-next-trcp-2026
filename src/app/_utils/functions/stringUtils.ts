/**
 * Ordena dos valores alfanuméricos, priorizando números, seguido de letras y finalmente símbolos.
 * Los símbolos se tratan como caracteres especiales y se colocan al final.
 * 
 * @param {string|number} a - El primer valor a comparar.
 * @param {string|number} b - El segundo valor a comparar.
 * @returns {number} Un número negativo, cero o positivo dependiendo de si 'a' es menor, igual o mayor que 'b'.
 * 
 * @example
 * const arr = ["ax", "mof", "4", "63", "42", "3", "10", "[", "23", "adidas", "ba", ")", "ABC"];
 * arr.sort(compare);
 * console.log(arr); // Salida esperada: ['3', '4', '10', '23', '42', '63', 'ABC', 'adidas', 'ax', 'ba', 'mof', '[', ')']
 */
export function compare(a: string | number, b: string | number): number {
  const symbols = "()[]{}@#$%¨&*-_=+".split("");

  let valA = String(a);
  let valB = String(b);

  if (symbols.includes(valA)) valA = "zzzzzzz";
  if (symbols.includes(valB)) valB = "zzzzzzz";

  const numA = Number(valA);
  const numB = Number(valB);

  if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
    return numA - numB;
  }

  if (Number.isNaN(numA) && Number.isNaN(numB)) {
    return valA.toUpperCase().localeCompare(valB.toUpperCase());
  }

  // Si uno es número y otro letra, el número va primero.
  if (!Number.isNaN(numA)) return -1;
  if (!Number.isNaN(numB)) return 1;

  return 0;
}