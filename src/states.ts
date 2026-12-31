import { cents, min, out, round, usd } from './money.js'

// Lower bounds in USD, rates in basis points. See the 2026 sources in SOURCES.md.
type Tier = readonly [startDollars: number, rateBps: number]
const schedules = {
  IL: [[0,495]],
  IN: [[0,295]],
  KY: [[0,350]],
  MA: [[0,500],[1107750,900]],
  MS: [[0,0],[10000,400]],
  NC: [[0,399]],
  PA: [[0,307]],
  VA: [[0,200],[3000,300],[5000,500],[17000,575]]
} as const satisfies Record<string, readonly Tier[]>

export type StateCode = keyof typeof schedules
export const supportedStates: readonly StateCode[] = Object.freeze(Object.keys(schedules) as StateCode[])

export interface StateInput {
  year: 2026
  state: StateCode
  /** State tax base after state adjustments, deductions and exemptions. MA assumes only 5% income. */
  stateTaxableCents: number
}

export interface StateBand {
  lowerCents: number
  rateBps: number
  taxableCents: number
  taxCents: number
}

/** Estimate individual state tax before credits, local taxes and return-level rounding.
 * Each band reports the difference between rounded cumulative totals.
 */
export function stateTax({year, state, stateTaxableCents}: StateInput) {
  if (year !== 2026) throw new RangeError('State schedules support 2026 only')
  if (typeof state !== 'string' || !Object.hasOwn(schedules, state))
    throw new RangeError('Unsupported state. Expected ' + supportedStates.join(', '))
  const income = cents(stateTaxableCents, 'stateTaxableCents')
  const schedule: readonly Tier[] = schedules[state]
  const bands: StateBand[] = []
  let raw = 0n
  let total = 0n
  for (const [i, [start, rateBps]] of schedule.entries()) {
    const lower = usd(start)
    if (income <= lower) break
    const next = schedule[i + 1]
    const slice = (next ? min(income, usd(next[0])) : income) - lower
    raw += slice * BigInt(rateBps)
    const cumulative = round(raw, 10000n)
    bands.push({lowerCents: out(lower), rateBps, taxableCents: out(slice), taxCents: out(cumulative - total)})
    total = cumulative
  }
  return {year, state, stateTaxableCents, taxCents: out(total), bands}
}
