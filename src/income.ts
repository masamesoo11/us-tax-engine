import { cents, min, out, positive, round, usd, bps } from './money.js'
import { lookup, rates, type Filing } from './tables.js'

// Return hundredths of one cent before rounding. Include only occupied bands.
export function ordinaryRaw(income: bigint, ends: number[]) {
  let lower = 0n
  let raw = 0n
  const bands = []
  for (const [i, rate] of rates.entries()) {
    if (lower >= income) break
    const upper = i === ends.length ? income : min(income, usd(ends[i]!))
    const amount = upper - lower
    const before = raw
    raw += amount * BigInt(rate)
    bands.push({
      ratePercent: rate, taxableCents: out(amount),
      taxCents: out(round(raw,100n) - round(before,100n))
    })
    lower = upper
  }
  return { raw, bands }
}

/** Ordinary taxable income after all deductions, excluding preferential gains. */
export function ordinaryTax(input: Filing & { taxableCents: number }) {
  const { ends } = lookup(input)
  const { raw, bands } = ordinaryRaw(cents(input.taxableCents,'taxableCents'), ends)
  return { taxCents: out(round(raw,100n)), bands }
}

export interface FederalInput extends Filing {
  /** Ordinary adjusted income before the basic deduction. */
  ordinaryCents: number
  /** Eligible net long-term gains plus qualified dividends. */
  preferentialCents?: number
  /** Override the basic deduction with an already determined allowed amount. */
  deductionCents?: number
}

/** Annual regular federal income tax estimate before credits and surtaxes. */
export function federalTax(input: FederalInput) {
  const rule = lookup(input)
  const ordinary = cents(input.ordinaryCents, 'ordinaryCents')
  const gains = cents(input.preferentialCents === undefined ? 0 : input.preferentialCents, 'preferentialCents')
  const deduction = cents(input.deductionCents === undefined ? rule.deduction * 100 : input.deductionCents, 'deductionCents')
  const total = positive(ordinary + gains - deduction)
  const base = positive(ordinary - deduction)
  const taxableGains = total - base
  const zero = min(taxableGains, positive(usd(rule.zeroEnd) - base))
  const mid = min(taxableGains - zero, positive(usd(rule.fifteenEnd) - base - zero))
  const high = taxableGains - zero - mid
  const { raw, bands } = ordinaryRaw(base, rule.ends)
  // Qualified Dividends and Capital Gain Tax Worksheet caps tax at ordinary rates.
  const combined = raw + mid * 15n + high * 20n
  const limit = ordinaryRaw(total, rule.ends).raw
  const tax = round(min(combined, limit), 100n)
  return {
    deductionUsedCents: out(min(deduction, ordinary + gains)),
    taxableCents: out(total), ordinaryTaxableCents: out(base), bands,
    gains: { at0Cents: out(zero), at15Cents: out(mid), at20Cents: out(high) },
    ordinaryTaxCents: out(round(raw,100n)),
    gainsTaxCents: out(tax - round(raw,100n)), taxCents: out(tax)
  }
}

/** Illinois individual net income, after state adjustments and exemptions. */
export function illinoisTax(input: { year: 2026; netIncomeCents: number }) {
  if (input.year !== 2026) throw new RangeError('Illinois supports 2026 only')
  return { taxCents: out(bps(cents(input.netIncomeCents,'netIncomeCents'),495n)) }
}

export type ComparisonInput = Pick<FederalInput, 'status' | 'ordinaryCents' | 'preferentialCents'>

/** Compare identical adjusted income under each year's basic deduction.
 * All changes are signed 2027 minus 2026, in cents. */
export function compareFederal(input: ComparisonInput) {
  if ('year' in input || 'deductionCents' in input) {
    throw new RangeError('Comparison uses both years and their basic deductions')
  }
  const { status, ordinaryCents, preferentialCents = 0 } = input
  const income = { status, ordinaryCents, preferentialCents }
  const before = federalTax({ ...income, year: 2026 })
  const after = federalTax({ ...income, year: 2027 })
  return {
    years: { 2026: before, 2027: after },
    taxChangeCents: after.taxCents - before.taxCents,
    deductionChangeCents: after.deductionUsedCents - before.deductionUsedCents,
    taxableChangeCents: after.taxableCents - before.taxableCents
  }
}
