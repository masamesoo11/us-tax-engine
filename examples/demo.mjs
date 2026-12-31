import { federalTax, paycheck, selfEmploymentTax, additionalMedicareTax, illinoisTax } from 'us-tax-engine'

const filing = { year: 2026, status: 'single' }
const dollars = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100)
const annual = federalTax({ ...filing, ordinaryCents: 7_500_000 })
console.log('Annual federal income tax on $75,000:', dollars(annual.taxCents))
console.table(annual.bands)
const check = paycheck({ ...filing, periods: 24, wagesCents: 312_500, previousWagesCents: 0 })
console.log('First semimonthly paycheck after federal taxes:', dollars(check.afterFederalCents))
const business = selfEmploymentTax({ year: 2026, netProfitCents: 4_000_000, socialSecurityWagesCents: 18_000_000 })
console.log('Regular SE tax with $180,000 of wages and $40,000 of profit:', dollars(business.taxCents))
const extra = additionalMedicareTax({ ...filing, medicareWagesCents: 18_000_000, seTaxableCents: business.taxableEarningsCents })
console.log('Additional Medicare liability in this scenario:', dollars(extra.taxCents))
console.log('Illinois tax on $50,000 of IL net income:', dollars(illinoisTax({year: 2026, netIncomeCents: 5_000_000}).taxCents))
