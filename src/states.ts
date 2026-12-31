import { cents, min, out, positive, round, usd } from './money.js'

// 2026 ordinary income, single filer. Lower bounds in USD and marginal rates
// in basis points. New Jersey needs a half basis point. See SOURCES.md.
type Tier = readonly [startDollars: number, rateBps: number]
const schedules = {
  AK: [[0,0]],
  AL: [[0,200], [500,400], [3000,500]],
  AR: [[0,0], [5600,200], [11200,300], [16000,340], [26400,370]],
  AZ: [[0,250]],
  CA: [[0,100], [11456,200], [27157,400], [42861,600], [59498,800], [75197,930], [384109,1030], [460927,1130], [768213,1230], [1000000,1330]],
  CO: [[0,440]],
  CT: [[0,200], [10000,450], [50000,550], [100000,600], [200000,650], [250000,690], [500000,699]],
  DC: [[0,400], [10000,600], [40000,650], [60000,850], [250000,925], [500000,975], [1000000,1075]],
  DE: [[0,0], [2000,220], [5000,390], [10000,480], [20000,520], [25000,555], [60000,660]],
  FL: [[0,0]],
  GA: [[0,499]],
  HI: [[0,140], [9600,320], [14400,550], [19200,640], [24000,680], [36000,720], [48000,760], [125000,790], [175000,825], [225000,900], [275000,1000], [325000,1100]],
  IA: [[0,380]],
  ID: [[0,530]],
  IL: [[0,495]],
  IN: [[0,295]],
  KS: [[0,520], [23000,558]],
  KY: [[0,350]],
  LA: [[0,300]],
  MA: [[0,500], [1107750,900]],
  MD: [[0,200], [1000,300], [2000,400], [3000,475], [100000,500], [125000,525], [150000,550], [250000,575], [500000,625], [1000000,650]],
  ME: [[0,580], [27400,675], [64850,715]],
  MI: [[0,425]],
  MN: [[0,535], [33310,680], [109430,785], [203150,985]],
  MO: [[0,0], [1348,200], [2696,250], [4044,300], [5392,350], [6740,400], [8088,450], [9436,470]],
  MS: [[0,0], [10000,400]],
  MT: [[0,470], [47500,565]],
  NC: [[0,399]],
  ND: [[0,0], [49575,195], [250400,250]],
  NE: [[0,246], [4130,351], [24760,455]],
  NH: [[0,0]],
  NJ: [[0,140], [20000,175], [35000,350], [40000,552.5], [75000,637], [500000,897], [1000000,1075]],
  NM: [[0,150], [5500,320], [16500,430], [33500,470], [66500,490], [210000,590]],
  NV: [[0,0]],
  NY: [[0,390], [8500,440], [11700,515], [13900,540], [80650,590], [215400,685], [1077550,965], [5000000,1030], [25000000,1090]],
  OH: [[0,0], [26050,275]],
  OK: [[0,0], [3750,250], [4900,350], [7200,450]],
  OR: [[0,475], [4550,675], [11400,875], [125000,990]],
  PA: [[0,307]],
  RI: [[0,375], [82050,475], [186450,599]],
  SC: [[0,199], [30000,521]],
  SD: [[0,0]],
  TN: [[0,0]],
  TX: [[0,0]],
  UT: [[0,445]],
  VA: [[0,200], [3000,300], [5000,500], [17000,575]],
  VT: [[0,335], [50750,660], [122850,760], [256300,875]],
  WA: [[0,0]],
  WI: [[0,350], [15110,440], [51950,530], [332720,765]],
  WV: [[0,211], [10000,281], [25000,316], [40000,422], [60000,458]],
  WY: [[0,0]]
} as const satisfies Record<string, readonly Tier[]>

export type StateCode = keyof typeof schedules
export const supportedStates: readonly StateCode[] = Object.freeze(Object.keys(schedules) as StateCode[])

export interface StateInput {
  year: 2026
  state: StateCode
  /** Single full-year resident only. Omit for the same default. */
  status?: 'single'
  /** Ordinary state tax base AFTER state adjustments, deductions and exemptions. */
  stateTaxableCents: number
  /** Required for CT and NY. Use that state's adjusted gross income. */
  stateAgiCents?: number
  /** Required for ID. Enter the published indexed single-filer zero band, in cents. */
  idahoZeroBandCents?: number
}

export interface StateBand {
  lowerCents: number
  rateBps: number
  taxableCents: number
  taxCents: number
}

// CT-1040 TCS, tables C and D. A partial $5,000 step counts as a whole step.
function connecticut(agi: bigint) {
  const step = (start: number, count: number, amount: number) =>
    min((positive(agi - usd(start)) + 499999n) / 500000n, BigInt(count)) * usd(amount)
  return step(56500, 10, 25) + step(105000, 10, 25)
    + step(200000, 30, 90) + step(500000, 9, 50)
}

// NY IT-2105-I worksheets 7–11. Keep the printed benefits, even when
// rounded schedule bases differ slightly from continuous marginal sums.
function newYork(agi: bigint, income: bigint, base: bigint) {
  if (agi <= usd(107650)) return 0n
  if (agi > usd(25000000)) return round(income * 109n, 1000n) - base
  const phase = (start: number, benefit: bigint) => {
    const progress = min(10000n, round(positive(agi - usd(start)), 500n))
    return round(progress * benefit, 10000n)
  }
  if (income <= usd(215400)) return phase(107650, positive(round(income * 59n, 1000n) - base))
  if (income <= usd(1077550)) return usd(567) + phase(215400, usd(2047))
  if (income <= usd(5000000)) return usd(2614) + phase(1077550, usd(30172))
  return usd(32786) + phase(5000000, usd(32500))
}

/** Continuous marginal estimate before credits, local taxes and return rounding.
 * Sum band taxes and the signed adjustment to reconcile to the estimate.
 */
export function stateTax(input: StateInput) {
  const {year, state, stateTaxableCents, stateAgiCents, idahoZeroBandCents} = input
  if (year !== 2026) throw new RangeError('State schedules support 2026 only')
  if (input.status !== undefined && input.status !== 'single') throw new RangeError('Single filers only')
  if (typeof state !== 'string' || !Object.hasOwn(schedules, state))
    throw new RangeError('Unsupported state. Expected ' + supportedStates.join(', '))
  const income = cents(stateTaxableCents, 'stateTaxableCents')
  let schedule: readonly Tier[] = schedules[state]
  let adjustment = 0n
  let agi = 0n
  if (state === 'NY' || state === 'CT') {
    if (stateAgiCents === undefined) throw new RangeError('Supply stateAgiCents for ' + state)
    agi = cents(stateAgiCents, 'stateAgiCents')
    if (agi < income) throw new RangeError('State AGI below the tax base is unsupported')
  } else if (stateAgiCents !== undefined) throw new RangeError('stateAgiCents is only used for CT and NY')

  if (state === 'ID') {
    if (idahoZeroBandCents === undefined || cents(idahoZeroBandCents, 'idahoZeroBandCents') === 0n
      || idahoZeroBandCents % 100 !== 0) throw new RangeError('Supply the Idaho indexed threshold in whole-dollar cents')
    schedule = [[0, 0], [idahoZeroBandCents / 100, schedules.ID[0][1]]]
  } else if (idahoZeroBandCents !== undefined) throw new RangeError('Idaho threshold is only used for ID')

  if (state === 'AR' && income > usd(94700)) {
    schedule = [[0, 200], [4700, 370]]
    // Act 1, section 1(C). First $100 interval gets $290, last gets $10.
    if (income <= usd(97600)) adjustment = -((usd(97600) - income) / usd(100) + 1n) * usd(10)
  }
  if (state === 'OH' && income > usd(26050)) adjustment = usd(332)
  const bands: StateBand[] = []
  let raw = 0n
  let total = 0n
  for (const [i, [start, rateBps]] of schedule.entries()) {
    const lower = usd(start)
    if (income <= lower) break
    const next = schedule[i + 1]
    const slice = (next ? min(income, usd(next[0])) : income) - lower
    raw += slice * BigInt(rateBps * 10)
    const cumulative = round(raw, 100000n)
    bands.push({lowerCents: out(lower), rateBps, taxableCents: out(slice), taxCents: out(cumulative - total)})
    total = cumulative
  }
  if (state === 'CT') adjustment = connecticut(agi)
  if (state === 'NY') adjustment = newYork(agi, income, total)
  return {year, state, stateTaxableCents, taxCents: out(total + adjustment),
    adjustmentCents: out(adjustment), bands}
}
