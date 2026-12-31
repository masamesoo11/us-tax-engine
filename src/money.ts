// Public amounts are JSON-safe integer cents. Scale percentages using bigint.
export function cents(value: number, field: string): bigint {
  if (!Number.isSafeInteger(value) || value < 0)
    throw new RangeError(field + ' must be nonnegative safe integer cents')
  return BigInt(value)
}
export function out(value: bigint): number {
  const n = Number(value)
  if (!Number.isSafeInteger(n)) throw new RangeError('Result exceeds safe integer cents')
  return n
}
export const usd = (dollars: number) => BigInt(dollars) * 100n
export const min = (a: bigint, b: bigint) => a < b ? a : b
export const positive = (x: bigint) => x > 0n ? x : 0n
export const round = (n: bigint, d: bigint) => (n + d / 2n) / d
export const bps = (value: bigint, rate: bigint) => round(value * rate, 10000n)
