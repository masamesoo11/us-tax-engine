# Rate and method references

Reviewed 31 December 2026. Use the edition for the tax year. Online publications can roll forward.

| Area | Authority | Implementation |
| --- | --- | --- |
| Federal 2026 | [Revenue Procedure 2025-32](https://www.irs.gov/pub/irs-drop/rp-25-32.pdf), pp. 10–13 and 18 | Individual rate schedules, maximum 0% and 15% amounts, basic deduction |
| Federal 2027 | [Revenue Procedure 2026-35](https://www.irs.gov/pub/irs-drop/rp-26-35.pdf), pp. 5–7 and 13 | Same inputs for the next tax year |
| Preferential income | [IRS Publication 505](https://www.irs.gov/publications/p505), worksheet 2-7 | Regular capital gains and qualified dividends, without special-rate gains |
| W-4 | [Publication 15-T for 2026](https://www.irs.gov/pub/irs-prior/p15t--2026.pdf) and [2027 edition](https://www.irs.gov/publications/p15t) | Worksheet 1A and percentage method for automated systems |
| Social Security | [SSA contribution and benefit base](https://www.ssa.gov/oact/COLA/cbb.html) | Annual ceilings of $184,500 and $192,300 |
| FICA | [IRS Topic 751](https://www.irs.gov/taxtopics/tc751) | Employee 6.2% capped and 1.45% uncapped |
| Additional Medicare | [IRS Topic 560](https://www.irs.gov/taxtopics/tc560) | Employee withholding over $200,000 and separate annual thresholds |
| Self-employment | [IRS Publication 505](https://www.irs.gov/publications/p505), worksheet 2-3 and [Topic 554](https://www.irs.gov/taxtopics/tc554) | Regular method, 92.35% factor, $400 threshold, wage coordination and deduction |
| Illinois 2026 | [Illinois Department of Revenue](https://tax.illinois.gov/research/taxrates/income) | Individual net income × 4.95%, before credits |

## Review notes

- The 2027 calculations use the published annual limits and tables, with the ordinary SE and gains methods carried forward. Recheck the final annual forms before filing.
- The 2026 standard withholding zero band for a single employee is $7,500 after Worksheet 1A subtracts $8,600. These combine to $16,100. The same algebra works for the other standard W-4 tables in both years. For separate filers the W-4 table is the single table even when return brackets diverge.
- The Step 2 checkbox tables have their own rounded thresholds and base amounts. The code uses the printed amounts directly.
- All tests use synthetic values. IRS base taxes are transcribed separately from the implementation's band widths. The generated sweep tests arithmetic properties and cannot establish legal compliance.

## State schedules for 2026

Individual annual estimates on a state-specific base. Reviewed 31 December 2026.

| Code | Authority | Rule applied |
| --- | --- | --- |
| IL | [Illinois Department of Revenue](https://tax.illinois.gov/research/taxrates/income) | 4.95% of net income |
| IN | [Indiana Department of Revenue, individual adjusted gross income tax](https://www.in.gov/dor/about/news-publications/our-team/tax-types) | State portion at 2.95% after state modifications and exemptions |
| KY | [KRS 141.020](https://apps.legislature.ky.gov/LAW/STATUTES/statute.aspx?id=56339) | 3.5% of applicable net income |
| MA | [Tax rates](https://www.mass.gov/info-details/tax-rates) and [surtax thresholds](https://www.mass.gov/info-details/massachusetts-4-surtax-on-taxable-income) | For 5% income only, an extra 4% on the amount above $1,107,750 |
| MS | [Mississippi Department of Revenue, tax rates](https://www.dor.ms.gov/general-information) | 4% on taxable income above $10,000 |
| NC | [North Carolina Department of Revenue](https://www.ncdor.gov/taxes-forms/individual-income-tax/tax-rate-schedules) | 3.99% of taxable income |
| PA | [Pennsylvania Department of Revenue](https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/personal-income-tax) | 3.07% of taxable income |
| VA | [Code of Virginia § 58.1-320](https://law.lis.virginia.gov/vacode/title58.1/chapter0/section58.1-320/) | Rates of 2%, 3%, 5% and 5.75% starting at $0, $3,000, $5,000 and $17,000 |

The caller determines the tax base. For example, do not subtract the Mississippi zero band before calling the function. Massachusetts mixed-rate returns require separate calculations outside the module.
