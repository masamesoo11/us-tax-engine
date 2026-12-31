export type Year = 2026 | 2027
export type Status = 'single' | 'joint' | 'separate' | 'head' | 'surviving'
export interface Filing { year: Year; status: Status }

// Dollars. See SOURCES.md for the exact revenue procedures.
function schedule(deduction: number, ends: number[], zeroEnd: number, fifteenEnd: number) {
  return { deduction, ends, zeroEnd, fifteenEnd }
}
const joint26 = schedule(32200, [24800,100800,211400,403550,512450,768700], 98900,613700)
const joint27 = schedule(33200, [25600,104050,218250,416650,529100,793650], 102100,633600)
const tables = {
  2026: {
    single: schedule(16100, [12400,50400,105700,201775,256225,640600], 49450,545500),
    separate: schedule(16100, [12400,50400,105700,201775,256225,384350], 49450,306850),
    head: schedule(24150, [17700,67450,105700,201750,256200,640600], 66200,579600),
    joint: joint26, surviving: joint26
  },
  2027: {
    single: schedule(16600, [12800,52025,109125,208325,264550,661375], 51050,563200),
    separate: schedule(16600, [12800,52025,109125,208325,264550,396825], 51050,316800),
    head: schedule(24925, [18250,69650,109100,208300,264550,661350], 68350,598400),
    joint: joint27, surviving: joint27
  }
}
export const rates = [10,12,22,24,32,35,37]
export function validateYear(year: Year) {
  if (year !== 2026 && year !== 2027) throw new RangeError('year must be 2026 or 2027')
}
export function lookup({ year, status }: Filing) {
  validateYear(year)
  if (typeof status !== 'string' || !Object.hasOwn(tables[year], status))
    throw new RangeError('Unknown filing status')
  return tables[year][status]
}
export function wageBase(year: Year) {
  validateYear(year)
  return year === 2026 ? 18450000n : 19230000n
}
