export function pantallaDeHash(hash: string, total: number): number {
  const numero = /^#\d+$/.test(hash) ? Number(hash.slice(1)) : 1;
  return Math.min(Math.max(numero, 1), total) - 1;
}

export function pasoDeTecla(tecla: string): -1 | 0 | 1 {
  if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(tecla)) return 1;
  if (["ArrowLeft", "ArrowUp", "PageUp"].includes(tecla)) return -1;
  return 0;
}
