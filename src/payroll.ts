import { cents, bps, min, positive, round, out, usd } from './money.js'
import { lookup, rates, wageBase, type Filing, type Year } from './tables.js'
import { ordinaryRaw } from './income.js'

export interface PaycheckInput {
  year: Year
  status: 'single' | 'separate' | 'joint' | 'head'
  periods: 12 | 24 | 26 | 52
  /** This check and previous wages with this employer. Same base for FIT and FICA. */
  wagesCents: number
  previousWagesCents: number
  step2Checked?: boolean
  annualCreditsCents?: number
  annualOtherIncomeCents?: number
  annualDeductionsCents?: number
  extraPerCheckCents?: number
}

// IRS 15-T, annual percentage method. Step 2 uses rounded column A thresholds
// and independent column C base amounts in cents. Do not halve standard tax.
const checked = {
  2026: {
    joint: [[16100,28500,66500,121800,217875,272325,400450], [0,124000,580000,1796600,4102400,5844800,10329175]],
    single: [[8050,14250,33250,60900,108938,136163,328350], [0,62000,290000,898300,2051200,2922400,9648963]],
    head: [[12075,20925,45800,64925,112950,140175,332375], [0,88500,387000,807750,1960350,2831550,9558550]]
  },
  2027: {
    joint: [[16600,29400,68625,125725,224925,281150,413425], [0,128000,598700,1854900,4235700,6034900,10664525]],
    single: [[8300,14700,34313,62863,112463,140575,338988], [0,64000,299350,927450,2117850,3017450,9961888]],
    head: [[12463,21588,47288,67013,116613,144738,343138], [0,91250,399650,833600,2024000,2924000,9868000]]
  }
} as const

function withholdingRaw(p: PaycheckInput, annual: bigint) {
  const { year, status } = p
  const group = status === 'separate' ? 'single' : status
  const rule = lookup({ year, status: group })
  if (!p.step2Checked) {
    // Combine Worksheet 1A line 1g with the zero band in the standard table.
    return ordinaryRaw(positive(annual - usd(rule.deduction)), rule.ends).raw
  }
  const [starts, bases] = checked[year][group]
  for (let i = starts.length - 1; i >= 0; --i) {
    const floor = usd(starts[i]!)
    if (annual >= floor) return BigInt(bases[i]!) * 100n + (annual - floor) * BigInt(rates[i]!)
  }
  return 0n
}

/** Employee taxes on regular wages using a 2020 or later, non-exempt W-4. */
export function paycheck(p: PaycheckInput) {
  const { year, periods, wagesCents, previousWagesCents, annualCreditsCents = 0,
    annualOtherIncomeCents = 0, annualDeductionsCents = 0, extraPerCheckCents = 0 } = p
  const cap = wageBase(year)
  if (!['single','separate','joint','head'].includes(p.status)) throw new RangeError('Invalid W-4 status')
  if (![12,24,26,52].includes(periods)) throw new RangeError('Invalid periods')
  if (p.step2Checked !== undefined && typeof p.step2Checked !== 'boolean')
    throw new TypeError('step2Checked must be boolean')
  const wage = cents(wagesCents,'wagesCents')
  const prior = cents(previousWagesCents,'previousWagesCents')
  const annual = positive(wage * BigInt(periods) + cents(annualOtherIncomeCents,'annualOtherIncomeCents')
    - cents(annualDeductionsCents,'annualDeductionsCents'))
  const raw = withholdingRaw(p,annual) - 100n * cents(annualCreditsCents,'annualCreditsCents')
  const federal = round(positive(raw), 100n * BigInt(periods)) + cents(extraPerCheckCents,'extraPerCheckCents')
  const ss = bps(min(wage,positive(cap - prior)),620n)
  const medicare = bps(wage,145n)
  const extra = bps(positive(wage - positive(usd(200000) - prior)),90n)
  const total = federal + ss + medicare + extra
  if (total > wage) throw new RangeError('Withholding exceeds wages. Insufficient-pay rules are unsupported.')
  return { federalWithheldCents: out(federal), socialSecurityCents: out(ss),
    medicareCents: out(medicare), additionalMedicareWithheldCents: out(extra),
    totalWithheldCents: out(total), afterFederalCents: out(wage - total) }
}

/** Regular Schedule SE method for one person. Additional Medicare is separate. */
export function selfEmploymentTax(input: { year: Year; netProfitCents: number; socialSecurityWagesCents: number }) {
  const cap = wageBase(input.year)
  const wages = cents(input.socialSecurityWagesCents,'socialSecurityWagesCents')
  const net = bps(cents(input.netProfitCents,'netProfitCents'),9235n)
  const taxable = net < usd(400) ? 0n : net
  const ss = bps(min(taxable, positive(cap - wages)),1240n)
  const medicare = bps(taxable,290n)
  return { taxableEarningsCents: out(taxable), socialSecurityCents: out(ss),
    medicareCents: out(medicare), taxCents: out(ss + medicare), deductionCents: out(round(ss + medicare,2n)) }
}

/** Annual liability. Use household totals on a joint return. */
export function additionalMedicareTax(input: Filing & { medicareWagesCents: number; seTaxableCents: number }) {
  lookup(input)
  const wages = cents(input.medicareWagesCents,'medicareWagesCents')
  const se = cents(input.seTaxableCents,'seTaxableCents')
  const threshold = usd(input.status === 'joint' ? 250000 : input.status === 'separate' ? 125000 : 200000)
  const onWages = bps(positive(wages - threshold),90n)
  const onSE = bps(positive(se - positive(threshold - wages)),90n)
  return { wageTaxCents: out(onWages), seTaxCents: out(onSE), taxCents: out(onWages + onSE) }
}
