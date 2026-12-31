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

Single full-year resident, ordinary wage income only. Use the state taxable base after the applicable adjustments, deductions and exemptions. Do not substitute gross wages or federal taxable income. These are rate estimates before credits and local taxes. Use the official return instructions for required lookup tables, rounding and eligibility.

The table links to official publications or laws. The Illinois General Assembly's 2026 Tax Handbook (p. 76) identifies jurisdictions without a broad individual wage tax. The Washington link also explains its separate taxes. Links to current-year documents may roll over. Check the year printed on the form.

The estimator applies marginal rates continuously and rounds cumulative totals to cents. Some agencies round the starting tax of each bracket to a dollar or cent, group incomes in lookup tables or prescribe whole-dollar inputs. The resulting differences can propagate through recapture. The Arkansas and Ohio discontinuities are intentional. New York uses the printed recapture constants and a four-decimal phase-in factor. This is not a filing calculator.

| Code | Jurisdiction | Scope | Authority |
| --- | --- | --- | --- |
| AK | Alaska | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |
| AL | Alabama | Use 2026 resident taxable income after state adjustments and exemptions. | [Source](https://www.revenue.alabama.gov/faqs/what-is-alabamas-individual-income-tax-rate/) |
| AR | Arkansas | Act 1 §1, net income. Two schedules and 29 relief rows. Dollar intervals extend continuously to the next boundary. | [Source](https://arkleg.state.ar.us/Home/FTPDocument?path=%2FActs%2F2026S1%2FPublic%2FACT1.pdf) |
| AZ | Arizona | Use 2026 resident taxable income after state adjustments and exemptions. | [Source](https://azdor.gov/individuals/withholding-tax-individual) |
| CA | California | FTB Schedule X plus the 1% Behavioral Health Services Tax over $1 million. No exemption credit. | [Source](https://www.ftb.ca.gov/forms/2026/2026-540-tax-rate-schedules.pdf) · [Details](https://www.ftb.ca.gov/forms/2026/2026-540-es-instructions.pdf) |
| CO | Colorado | DR 0104EP estimated rate, excluding AMT and recapture. | [Source](https://tax.colorado.gov/sites/tax/files/documents/DR0104EP_2026.pdf) |
| CT | Connecticut | CT-1040 TCS tables B–D. Enter Connecticut AGI and the taxable base after exemptions. Before personal credits. | [Source](https://portal.ct.gov/-/media/drs/forms/2026/income/ct-1040-tcs_1226.pdf) |
| DC | District of Columbia | District resident taxable income. Excludes credits and other district taxes. | [Source](https://otr.cfo.dc.gov/am/page/dc-individual-and-fiduciary-income-tax-rates) |
| DE | Delaware | Title 30 §1102, current resident schedule. | [Source](https://delcode.delaware.gov/title30/c011/sc01/) |
| FL | Florida | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |
| GA | Georgia | Georgia 2026 taxable income after applicable deductions. | [Source](https://dor.georgia.gov/taxes/important-tax-updates) |
| HI | Hawaii | Schedule I, ordinary income only. Continuous estimates differ from required table lookups. | [Source](https://tax.hawaii.gov/forms/d_25table-on/d_25table-on_p13/0/) |
| IA | Iowa | Use 2026 resident taxable income after state adjustments and exemptions. | [Source](https://revenue.iowa.gov/press-release/2025-10-21/idr-announces-2026-individual-income-tax-and-interest-rates) |
| ID | Idaho | §63-3024. Enter the 2026 indexed single threshold separately. No verified annual threshold is bundled. Do not use the withholding table. | [Source](https://legislature.idaho.gov/statutesrules/idstat/Title63/T63CH30/SECT63-3024/) · [Details](https://tax.idaho.gov/taxes/income-tax/individual-income/individual-income-tax-rate-schedule/) |
| IL | Illinois | Net income after adjustments and exemptions. | [Source](https://tax.illinois.gov/research/taxrates/income) |
| IN | Indiana | Indiana taxable amount after exemptions. County tax excluded. | [Source](https://www.in.gov/dor/about/news-publications/our-team/tax-types) |
| KS | Kansas | K.S.A. 79-32,110. Single rate schedule before credits. | [Source](https://www.kslegislature.gov/b2025_26/laws/079_000_0000_chapter/079_032_0000_article/079_032_0110_section/079_032_0110_k/) |
| KY | Kentucky | Net income subject to the individual rate. | [Source](https://apps.legislature.ky.gov/LAW/STATUTES/statute.aspx?id=56339) |
| LA | Louisiana | Use 2026 resident taxable income after state adjustments and exemptions. | [Source](https://revenue.louisiana.gov/tax-education-and-faqs/faqs/income-tax-reform/what-are-the-individual-income-tax-rates-and-brackets/) |
| MA | Massachusetts | Regular 5% income only, plus the surtax. No mixed-rate income. | [Source](https://www.mass.gov/info-details/tax-rates) · [Details](https://www.mass.gov/info-details/massachusetts-4-surtax-on-taxable-income) |
| MD | Maryland | State rate schedule for single taxpayers. No county tax or capital gain surcharge. | [Source](https://www.marylandcomptroller.gov/content/dam/mdcomp/tax/legal-publications/facts/withholding-tax-facts-2026.pdf) |
| ME | Maine | Maine taxable income, before credits. Continuous rates can differ from rounded worksheet bases. | [Source](https://www.maine.gov/revenue/sites/maine.gov.revenue/files/2026-05/ind_tax_rate_sched_2026_rev.pdf) |
| MI | Michigan | Use 2026 resident taxable income after state adjustments and exemptions. | [Source](https://www.michigan.gov/treasury/reference/taxpayer-notices/2026/04/15/425-income-tax-rate-for-individuals-and-fiduciaries-in-2026-tax-year) |
| MN | Minnesota | Single resident rates before credits and alternative tax. | [Source](https://www.revenue.state.mn.us/mndor-pp/21641) |
| MO | Missouri | 2026 individual chart. Continuous rates before final rounding. | [Source](https://dor.mo.gov/faq/taxation/individual/general.html) |
| MS | Mississippi | Include the initial $10,000 in the input. The zero band is applied here. | [Source](https://www.dor.ms.gov/general-information) |
| MT | Montana | HB 337 ordinary income only. No net long-term capital gains. | [Source](https://revenue.mt.gov/news/recent-news/HB-337) |
| NC | North Carolina | Use 2026 resident taxable income after state adjustments and exemptions. | [Source](https://www.ncdor.gov/taxes-forms/individual-income-tax/tax-rate-schedules) |
| ND | North Dakota | Form ND-1ES. Use North Dakota taxable income including the zero band. | [Source](https://www.tax.nd.gov/sites/www/files/documents/forms/individual/2025-iit/28709-form-nd-1es-2026.pdf) |
| NE | Nebraska | Form 1040N-ES page 6. Estimated tax schedule only. | [Source](https://revenue.nebraska.gov/sites/default/files/doc/tax-forms/2025/f_1040N-ES.pdf) |
| NH | New Hampshire | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |
| NJ | New Jersey | NJ-1040 Table A. The 5.525% band retains half a basis point. | [Source](https://www.nj.gov/treasury/taxation/pdf/current/1040i.pdf) |
| NM | New Mexico | HB 252 single-filer schedule, ordinary income only. | [Source](https://www.nmlegis.gov/sessions/24%20Regular/firs/HB0252.PDF) · [Details](https://www.nmlegis.gov/Legislation/Legislation?Chamber=H&LegNo=252&LegType=B&year=24) |
| NV | Nevada | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |
| NY | New York | IT-2105-I single rates and worksheets 7–11. Supply NY AGI separately. No NYC, Yonkers or MCTMT. | [Source](https://www.tax.ny.gov/pdf/current_forms/it/it2105i.pdf) |
| OH | Ohio | IT 1040 line 7, taxable nonbusiness income only. The $332 base applies above $26,050. | [Source](https://forms.tax.ohio.gov/forms/ohio_individual/individual/2026/it1040-booklet.pdf) |
| OK | Oklahoma | 2026 single schedule before credits, including the initial zero band. | [Source](https://oklahoma.gov/content/dam/ok/en/tax/documents/resources/publications/legislation/2025LegislativeUpdate.pdf) |
| OR | Oregon | OR-ESTIMATE single schedule after Oregon adjustments, excluding local taxes. | [Source](https://www.oregon.gov/dor/forms/FormsPubs/publication-or-estimate_101-026_2026.pdf) |
| PA | Pennsylvania | Total taxable income after applying Pennsylvania income-class rules. | [Source](https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/personal-income-tax) |
| RI | Rhode Island | 2026 uniform tax table. Later years are outside this estimate. | [Source](https://tax.ri.gov/sites/g/files/xkgbur541/files/2026-11/ADV_2026_24_Inflation_Adjustments.pdf) |
| SC | South Carolina | Apply the 2026 South Carolina deduction before entry. H.4216 rates. | [Source](https://dor.sc.gov/news/information-about-h-4216) |
| SD | South Dakota | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |
| TN | Tennessee | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |
| TX | Texas | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |
| UT | Utah | Utah taxable income before the taxpayer tax credit. | [Source](https://le.utah.gov/xcode/Title59/Chapter10/C59-10-S104_2026050620260506.pdf) |
| VA | Virginia | Virginia taxable income after exemptions and deductions. | [Source](https://law.lis.virginia.gov/vacode/title58.1/chapter0/section58.1-320/) |
| VT | Vermont | Preliminary 2026 IN-114 Schedule X. Excludes alternative minimum and other tax calculations. | [Source](https://tax.vermont.gov/sites/tax/files/documents/IN-114-Instr-2026.pdf) |
| WA | Washington | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) · [Details](https://dor.wa.gov/taxes-rates/income-tax) |
| WI | Wisconsin | Single resident taxable income. No special capital gains calculation. | [Source](https://www.revenue.wi.gov/Pages/FAQS/pcs-taxrates.aspx) |
| WV | West Virginia | 2026 adjusted rates, ordinary single-filer schedule. | [Source](https://tax.wv.gov/Individuals/Pages/PersonalIncomeTaxReductionBill.aspx) |
| WY | Wyoming | No general state tax on wage income. Other taxes, including any separate capital gains tax, are outside this estimate. | [Source](https://www.ilga.gov/commission/lru/TaxHandbook2026.pdf) |

### Checkpoints for independent review

- Ohio IT 1040, Mitchell example. $68,050 in taxable nonbusiness income produces $332 plus $42,000 × 2.75%, or $1,487.
- Connecticut CT-1040 TCS, Table B. The $13,000 single example gives $200 plus $3,000 × 4.5%, or $335 before Tables C and D.
- New Jersey NJ-1040, Table A. At $75,000 the multiplication-and-subtraction method gives $75,000 × 0.05525 − $1,492.50 = $2,651.25.
- The 51 test snapshots at $50,000 are regression fixtures. They are not 51 official examples. Idaho's test threshold is synthetic. Vermont remains preliminary.
