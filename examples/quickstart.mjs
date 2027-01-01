import { stateTax } from 'us-tax-engine'

const estimate = stateTax({
  state: 'VA',
  year: 2026,
  stateTaxableCents: 5_000_000
})

console.log(estimate.taxCents) // 261750
console.table(estimate.bands)
