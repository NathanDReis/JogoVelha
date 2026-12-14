export const SIMBOLOS = ["O", "X"] as const;
export type Simbolo = typeof SIMBOLOS[number]; // "O" | "X"
