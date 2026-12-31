# Maintenance and verification

[Source register](SOURCES.md) · [Change history](CHANGELOG.md) · [Continuous integration](https://github.com/masamesoo11/us-tax-engine/actions/workflows/checks.yml) · [Contribution guide](CONTRIBUTING.md)

## Scope of the preview

The TypeScript library calculates regular federal estimates and employee payroll scenarios for 2026 and 2027. State schedules cover 2026 single full-year residents with ordinary income only. Federal and state inputs differ. No tax records or remote services are needed. All examples use fictional values.

## Handling a rate update

1. Check the jurisdiction, effective date, income definition, filing status, and publication revision. Distinguish proposed laws and preliminary schedules from enacted rules.
2. Confirm the base calculation by hand. Reproduce the reported difference with fictional cents. Add the failing example before changing the schedule.
3. Review one cent below, at and above each relevant edge. Include changes of regime and recovery of lower-band benefits.
4. Check the state guide and the browser example against the library. Review a clean package install and TypeScript consumer. Record residual limitations with the sources.
5. Revisit provisional Vermont figures and the external Idaho threshold when the agencies issue final 2026 tables. Recheck the 2027 federal methods against final filing instructions.

## Evidence for a release

For a given revision, use the matching **Check** run and inspect both Node jobs. Tests and line coverage apply to the implementation. The independent source review still matters. The Node 24 job exports the tarball that passed the isolated installation check and its integrity value. GitHub retains this preview artifact for 30 days.

For registry publication, verify the npm account and package ownership, then confirm the archive version, inventory and integrity. Use the reviewed artifact in an authenticated npm session. A registry lookup alone cannot reserve the name. This workflow does not publish.

## Reporting issues

[Open an issue](https://github.com/masamesoo11/us-tax-engine/issues/new/choose) with a minimal reproduction, reference, expected amount and actual amount. Do not submit personal returns, account identifiers, credentials or addresses. For a suspected security problem, use GitHub private vulnerability reporting if enabled. Avoid posting sensitive details in public.
