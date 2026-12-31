# us-tax-engine

Calculate a US federal tax estimate and see exactly how much income lands in each bracket. Includes regular employee paychecks, self-employment tax, qualified gains, and individual income tax schedules for eight states in 2026.

**GitHub preview 0.3.0** · TypeScript · ES modules · No runtime dependencies · MIT

## Try it without installing anything

[Open the Federal Tax Explorer file](https://github.com/masamesoo11/us-tax-engine/blob/main/examples/federal-explorer.html) and choose **Download raw file** on GitHub. Open the saved HTML in a modern browser. Change the income, filing status or eligible gains to see how the same inputs compare across tax years. All calculations run on your device. The exported JSON contains your inputs and estimates, so use fictional numbers when sharing.

## Compare two tax years

```ts
import { compareFederal } from 'us-tax-engine'

const result = compareFederal({ status: 'single', ordinaryCents: 7_500_000 })
console.log(result.years[2026].taxCents) // 767000
console.log(result.years[2027].taxCents) // 738950
console.log(result.taxChangeCents)        // -28050
```

Changes are **2027 minus 2026**, in cents. This holds income constant and uses each year's basic deduction. Optional `preferentialCents` covers eligible qualified dividends and net long-term gains. To compare different incomes or custom deductions, call `federalTax` twice instead.

## Estimate tax on a state tax base

```ts
import { stateTax, supportedStates } from 'us-tax-engine'

console.log(supportedStates) // IL, IN, KY, MA, MS, NC, PA, VA
const result = stateTax({
  state: 'VA', year: 2026, stateTaxableCents: 5_000_000
})
console.log(result.taxCents) // 261750 ($2,617.50)
console.table(result.bands)
```

Supply the amount left **after** all applicable state adjustments, deductions and exemptions. For Virginia, the first $17,000 of a $50,000 taxable base incurs $720. The remaining $33,000 incurs $1,897.50. Each bracket reports its lower bound, occupied income, tax in cents and rate in basis points (575 means 5.75%).

| Code | 2026 individual schedule | Input |
| --- | --- | --- |
| IL | 4.95% | Illinois net income |
| IN | 2.95% | Indiana taxable base after exemptions, excluding county tax |
| KY | 3.5% | Kentucky net income subject to the rate |
| MA | 5%, plus 4% above $1,107,750 | Only returns with income entirely in the regular 5% category |
| MS | 0% to $10,000, then 4% | Mississippi taxable income before the zero band |
| NC | 3.99% | North Carolina taxable income |
| PA | 3.07% | Total taxable income after Pennsylvania income-class rules |
| VA | 2%, 3%, 5%, 5.75% | Virginia taxable income |

These estimates precede credits, local taxes and final return rounding. A gross salary or a federal tax base cannot be used as a universal state input. This module does not calculate residency adjustments, multiple income classes, special rates, filing eligibility or taxes owed after withholding. Unsupported codes and years throw an error. See [state authorities](https://github.com/masamesoo11/us-tax-engine/blob/main/SOURCES.md#state-schedules-for-2026).

## Run the package

Use Node.js 22 or 24. From the project directory, run

```sh
npm ci --ignore-scripts
npm test
npm run demo
npm run demo:states
npm run check:package
```

To use the local package in another app, run `npm pack` here, then install the resulting archive in that app with `npm install /path/to/us-tax-engine-0.3.0.tgz`. No registry release is assumed.

```ts
import { federalTax, paycheck } from 'us-tax-engine'

const annual = federalTax({
  year: 2026, status: 'single', ordinaryCents: 7_500_000
})
console.table(annual.bands)
console.log(annual.taxCents) // 767000

const firstCheck = paycheck({
  year: 2026, status: 'single', periods: 24,
  wagesCents: 312_500, previousWagesCents: 0
})
console.log(firstCheck.afterFederalCents) // 256636
```

For this single filer the basic $16,100 deduction leaves $58,900 in taxable income.

| Rate | Amount in band | Estimated tax |
| ---: | ---: | ---: |
| 10% | $12,400 | $1,240 |
| 12% | $38,000 | $4,560 |
| 22% | $8,500 | $1,870 |
| **Total** | **$58,900** | **$7,670** |

The first semimonthly check above starts at $3,125 and ends at $2,566.36 after federal withholding and employee payroll taxes. State taxes and benefits can reduce take-home pay further.

## Choose the right function

All money values are **nonnegative integer cents**. For single-year functions pass a numeric `year` of 2026 or 2027. Filing statuses are `single`, `joint`, `separate`, `head` and `surviving` (qualifying surviving spouse). See [working examples](https://github.com/masamesoo11/us-tax-engine/blob/main/examples/demo.mjs) and [primary sources](SOURCES.md).

| Function | Required fields | Result |
| --- | --- | --- |
| `ordinaryTax` | year, status, taxableCents | Income already reduced by deductions. Returns taxCents and a breakdown by rate. |
| `federalTax` | year, status, ordinaryCents | Regular tax before credits. Pass adjusted ordinary income before the deduction. |
| `paycheck` | year, status, periods, wagesCents, previousWagesCents | Employee withholding for one check and remaining pay after federal taxes. |
| `selfEmploymentTax` | year, netProfitCents, socialSecurityWagesCents | Regular SE tax for one person, taxable earnings, and the deductible half. |
| `additionalMedicareTax` | year, status, medicareWagesCents, seTaxableCents | Annual additional liability on wages and SE earnings. |
| `stateTax` | year (2026 only), state, stateTaxableCents | Tax before credits and breakdown by bracket. |
| `illinoisTax` | year (2026 only), netIncomeCents | Illinois individual base tax before credits. Supply Illinois net income after adjustments and exemptions. |

### Ordinary income and gains

Use `preferentialCents` for eligible net long-term gains and qualified dividends. Exclude them from `ordinaryCents`. Use `deductionCents` to override the basic standard deduction with the allowed amount. Set it to zero when both inputs already reflect all deductions. The calculation applies unused deduction to gains, stacks taxable gains above ordinary income and compares the result with tax at ordinary rates.

```js
const result = federalTax({
  year: 2026, status: 'single', ordinaryCents: 6_500_000, preferentialCents: 100_000
})
// $48,900 ordinary taxable income leaves $550 in the zero-rate band.
// The remaining $450 of gains incurs $67.50 of tax.
console.log(result.gainsTaxCents) // 6750
```

### Payroll inputs

Use regular pay with a non-exempt 2020 or later Form W-4. Use `single` or `separate` for the combined W-4 option and `joint` for its joint option, including a qualifying surviving spouse. Enter 12, 24, 26 or 52 payments per year. Use the same taxable wage base for federal withholding, Social Security and Medicare before caps. Previous wages are calendar-year wages paid by **this employer before this check**.

| W-4 field | Optional parameter | Default |
| --- | --- | --- |
| Step 2(c) | step2Checked | false |
| Step 3 | annualCreditsCents | 0 |
| Step 4(a) | annualOtherIncomeCents | 0 |
| Step 4(b) | annualDeductionsCents | 0 |
| Step 4(c) | extraPerCheckCents | 0 |

Withholding and annual liability answer different questions. Compare amounts withheld against the annual calculation when reconciling. Avoid adding both as expenses. For SE tax use each person's own Social Security wages. For a joint return add both spouses' taxable SE earnings and Medicare wages before calling `additionalMedicareTax`.

### Precision and limits

Rates use integer arithmetic internally. The API returns JSON-safe numbers. Monetary inputs outside the safe integer range, invalid statuses, unsupported periods and withholding above wages throw errors. Check field spelling because extra object properties are ignored. Fractional cents round half up. Ordinary band taxes use differences of rounded cumulative totals. Paycheck income tax rounds after annual credits and division. FICA components, adjusted SE earnings and the deductible half round separately.

This is an estimation library. It uses continuous rate schedules, so results can differ from IRS tax-table lookups and whole-dollar filing conventions. It omits credits on annual returns, AMT, NIIT, QBI, automatic age and dependent adjustments, loss netting, collectibles, depreciation recapture, foreign income, special SE methods, RRTA, supplemental wages, nonresident adjustments, local taxes and multi-state allocation. Use an independently determined deduction where the basic one does not apply. Review current rules and validate outputs before relying on them for payroll or filing.

## Development

Run `npm run build:explorer` after editing the federal engine, the example script or its template. Commit the updated HTML with those changes. To report a discrepancy, [open an issue](https://github.com/masamesoo11/us-tax-engine/issues/new) with a fictional scenario, a reference and the expected result.

See [CONTRIBUTING.md](https://github.com/masamesoo11/us-tax-engine/blob/main/CONTRIBUTING.md) and the [change log](CHANGELOG.md). Source code is distributed under the [MIT license](LICENSE).
