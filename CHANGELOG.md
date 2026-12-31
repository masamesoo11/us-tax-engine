# Change log

## 0.4.0 — GitHub preview

- Expanded the 2026 single-resident ordinary income API from eight states to 50 states plus DC. The coverage includes nine no-wage-tax jurisdictions, a caller-supplied Idaho threshold and preliminary Vermont rates.
- Added state AGI validation for New York and Connecticut, Arkansas bracket relief, the Ohio fixed amount, the California surcharge and half-basis-point rates for New Jersey.
- Added signed adjustmentCents to state results. Existing eight-state calls continue to work. Use taxCents for totals and read the updated scope in SOURCES.md before adding new jurisdictions.
- Added a downloadable offline guide, per-jurisdiction official links, executable examples, coverage checks, Chrome tests and a tested npm archive in CI.

## 0.3.0 — GitHub preview

- Added stateTax and supportedStates for IL, IN, KY, MA, MS, NC, PA and VA for 2026. Kept the illinoisTax API.
- Included state-specific base assumptions, bracket details and boundary checks.
- Added a local tarball consumer test for runtime imports and TypeScript declarations on Node 22 and 24.

## 0.2.0 — GitHub preview

- Compare 2026 and 2027 with the same adjusted income and a separate basic deduction for each year.
- Explore the comparison offline, inspect occupied brackets and export a reproducible JSON scenario.
- Check browser output against the package and reject stale embedded code in CI.

## 0.1.0 — Initial GitHub preview

- Added 2026 and 2027 individual ordinary tax bands, basic deductions and eligible preferential gains.
- Added W-4 percentage withholding, employee payroll taxes, regular self-employment tax and annual Additional Medicare.
- Added Illinois 2026 base tax on state net income.
- Included independent bracket fixtures, boundary tests, examples and primary references.
