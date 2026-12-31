import { stateTax } from 'us-tax-engine'

// The inputs below are already state taxable income, after applicable exemptions.
for (const [state, dollars] of [['VA',50000], ['MS',15000], ['MA',1108750]]) {
  const result = stateTax({ year:2026, state, stateTaxableCents: dollars * 100 })
  console.log(state, 'estimated tax in dollars:', (result.taxCents / 100).toFixed(2))
  console.table(result.bands)
}
