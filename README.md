# us-tax-engine

Calculate a US federal tax estimate and see exactly how much income lands in each bracket. Includes regular employee paychecks, self-employment tax, qualified gains, and individual income tax schedules for 2026 single filers across all 50 states and DC.

[![npm version](https://img.shields.io/npm/v/us-tax-engine)](https://www.npmjs.com/package/us-tax-engine) · TypeScript · ES modules · No runtime dependencies · MIT

[![Checks](https://github.com/masamesoo11/us-tax-engine/actions/workflows/checks.yml/badge.svg?branch=main)](https://github.com/masamesoo11/us-tax-engine/actions/workflows/checks.yml)
[![CI minimum line coverage 95%](https://img.shields.io/badge/line_coverage_gate-95%25-006b59)](https://github.com/masamesoo11/us-tax-engine/actions/workflows/checks.yml)
[![MIT license](https://img.shields.io/badge/license-MIT-244354)](LICENSE)

## Quick start

```sh
npm install us-tax-engine@0.4.0
```

[Developer guide](https://masamesoo11.github.io/us-tax-engine/guide.html) · [Node.js](https://github.com/masamesoo11/us-tax-engine/blob/main/examples/quickstart.mjs) · [React](https://github.com/masamesoo11/us-tax-engine/blob/main/examples/VirginiaEstimate.tsx) · [Next.js](https://github.com/masamesoo11/us-tax-engine/blob/main/examples/next-page.tsx)

Use integer cents. For a state estimate, start with state taxable income after adjustments and deductions. For a federal comparison, supply ordinary income before the basic deduction.

## Try it without installing anything

**[Open the state tax lab](https://masamesoo11.github.io/us-tax-engine/)** · Start with the Ohio example, switch jurisdictions, inspect the bands and reuse the generated TypeScript. No network connection is required for calculations. The source links open official government publications.

**Scope** · 2026 ordinary income for a single full-year resident, before credits and local taxes. Nine jurisdictions have zero general wage income tax. Idaho requires an external indexed threshold. Vermont uses a preliminary schedule. [Review the jurisdiction notes and official references](SOURCES.md#state-schedules-for-2026).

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

console.log(supportedStates.length) // 51, including DC
const result = stateTax({
  state: 'VA', year: 2026, stateTaxableCents: 5_000_000
})
console.log(result.taxCents) // 261750 ($2,617.50)
console.table(result.bands)
```

Supply the amount left **after** all applicable state adjustments, deductions and exemptions. For Virginia, the first $17,000 of a $50,000 taxable base incurs $720. The remaining $33,000 incurs $1,897.50. Each bracket reports its lower bound, occupied income, tax in cents and rate in basis points (575 means 5.75%).

The `status` input defaults to `'single'`. Other filing statuses for states are unsupported. Use integer cents for all amounts. New Jersey has a fractional basis point (552.5 means 5.525%). Calculate the total as the sum of band taxes **plus** the signed `adjustmentCents`, or read `taxCents` directly.

| Jurisdiction | Extra input or treatment |
| --- | --- |
| CT, NY | Supply `stateAgiCents` separately for phase-outs and recapture. The state AGI must cover the taxable amount. |
| ID | Supply `idahoZeroBandCents` from the official 2026 indexed single schedule in whole-dollar increments. If unavailable, skip the estimate. |
| AR | The table changes above $94,700. A bracket adjustment reduces tax up to $97,600. |
| OH | Taxable nonbusiness income only. Above $26,050 the state adds $332 to the marginal amount. |
| CA, MA | Includes the high-income surcharge on the modeled ordinary base. MA assumes only 5% income. |
| AK, FL, NH, NV, SD, TN, TX, WA, WY | Zero for general wage income. Other levies can still apply. |

```ts
const ohio = stateTax({ state: 'OH', year: 2026, stateTaxableCents: 6_805_000 })
console.log(ohio.taxCents)        // 148700
console.log(ohio.adjustmentCents) // 33200, already included

const ny = stateTax({
  state: 'NY', year: 2026, status: 'single',
  stateTaxableCents: 10_000_000, stateAgiCents: 15_765_000
})
console.log(ny.taxCents) // 590000
```

These estimates precede credits, local taxes and final return rounding. A gross salary or a federal tax base cannot be used as a universal state input. This module does not calculate residency adjustments, multiple income classes, special rates, filing eligibility or taxes owed after withholding. Unsupported codes and years throw an error. See [state authorities](https://github.com/masamesoo11/us-tax-engine/blob/main/SOURCES.md#state-schedules-for-2026).

## Build and test a local checkout

Use Node.js 22 or 24. From the project directory, run

```sh
npm ci --ignore-scripts
npm test
npm run demo
npm run demo:states
npm run check:package
```

To use the local package in another app, run `npm pack` here, then install the resulting archive in that app with `npm install /path/to/us-tax-engine-0.4.0.tgz`.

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
| `stateTax` | year (2026 only), state, stateTaxableCents, required jurisdiction inputs above | Tax before credits and breakdown by bracket. |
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

## Maintenance

[Review procedures and release evidence](MAINTENANCE.md) · [Report a calculation issue or a changed source](https://github.com/masamesoo11/us-tax-engine/issues/new/choose)

The Node 24 push job in [Checks](https://github.com/masamesoo11/us-tax-engine/actions/workflows/checks.yml) provides a tested tarball in an artifact named **us-tax-engine-preview**. Download the artifact for your revision, extract it and install the local .tgz.

## Development

Run `npm run coverage` for the compiled library and `npm run check:docs` to check the embedded code and source index. CI tests Chrome at 375 and 1280 pixels with all 51 jurisdiction choices. To refresh the state guide after editing the module or source table, run `npm run docs`. Keep HTML and interface changes outside the generated region in `docs/index.html`. The coverage badge indicates a required minimum for code lines. Financial correctness requires separate source review.

Run `npm run build:explorer` after editing the federal engine, the example script or its template. Commit the updated HTML with those changes. To report a discrepancy, [open an issue](https://github.com/masamesoo11/us-tax-engine/issues/new) with a fictional scenario, a reference and the expected result.

See [CONTRIBUTING.md](https://github.com/masamesoo11/us-tax-engine/blob/main/CONTRIBUTING.md) and the [change log](CHANGELOG.md). Source code is distributed under the [MIT license](LICENSE).
