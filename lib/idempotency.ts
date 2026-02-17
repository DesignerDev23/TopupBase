export function generateIdempotencyKey(): string {
  return `tb_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}
