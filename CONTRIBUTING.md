# Contributing

Start with a reproducible example using fictional dollar amounts. Include the tax year, filing status, exact integer-cent inputs, actual result and expected result. Link the official source, edition and table or worksheet. Keep personal tax documents and identifiers private.

1. Install the pinned development tool with `npm ci --ignore-scripts`.
2. Add a regression test in the relevant file under `test/` with an independently computed expected result.
3. Keep rates for prior years intact. Test immediately below, at and above each changed boundary. Include unsupported cases and input validation.
4. Run `npm test`, `npm run demo` and `npm pack --dry-run`.
5. Update SOURCES.md, README.md and CHANGELOG.md when behavior changes.

For a new state, document how its input differs from federal income, the residency assumptions, allowed deductions and unsupported credits. Avoid claiming full state coverage for a single rate.

## Release checklist

Review the license, package name and ownership first. Confirm the archive contains only distributable files. Verify a clean install in a separate project. Tag only after CI succeeds. The check workflow has read access and does not publish releases.

## Package verification

Run `npm ci --ignore-scripts`, `npm test` and `npm run check:package` from a clean checkout. The last step creates a temporary consumer, checks the exact package inventory and installs the tarball offline. The printed tarball path and integrity value identify the tested artifact. Use fictional data in any shared examples.

Before a registry release, verify package name availability or ownership, the intended npm account, repository visibility, license and version. Review `npm pack --dry-run` output and the passing CI run for the exact commit. This repository has no automatic publish workflow. Neither an npm name nor a registry release is implied by a GitHub preview.

## Reviewing a state estimate

1. Start in [SOURCES.md](SOURCES.md#state-schedules-for-2026). Check the tax year printed on the source, even when the link says “current.”
2. Separate income adjustments, tax rates, credits and tax already withheld. The state module starts at the state-specific taxable income line.
3. Include one independent calculation in the change description, preferably a worked government example. Describe rounding differences. A copied output from the function only helps catch future regressions.
4. For a new rule, add tests at the first and last affected cent and for missing inputs. Keep the old eight-state calls working.
5. Run `npm run docs`, `npm run check:docs`, `npm run coverage` and `npm run check:package`. Commit the generated guide. The Linux CI job also runs `npm run test:browser` with Google Chrome.

Useful first contributions include finding a final 2026 Idaho index threshold or Vermont schedule published by the state, checking a worked example, or suggesting clearer error text. Include the exact authority and page. Avoid real taxpayer data and credentials.
