export function firstSequenceError(actual: string[], expected: string[]) {
  const i = expected.findIndex((value, index) => actual[index] !== value);
  return i < 0 && actual.length !== expected.length ? expected.length : i;
}
export function xpMissing(required: number, current: number) { return Math.max(0, required-current); }
export function starsLabel(stars: number) { return stars > 0 ? `${stars} de 3 estrellas` : "Sin puntuación registrada"; }
export function describeJavaAttempt(statusId: number | undefined, passed: boolean, outputMatches = false): {state: "compile" | "runtime" | "output" | "behavior"; label: string} {
  if (passed) return {state:"output",label:"Reto superado"};
  if (statusId === 6) return {state:"compile",label:"Error de compilación"};
  if (statusId === 3) return outputMatches ? {state:"behavior",label:"Pruebas de POO incompletas"} : {state:"output",label:"Salida incorrecta"};
  return {state:"runtime",label:"Ejecución no completada"};
}
