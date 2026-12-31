# Contributing

Start with a reproducible example using fictional dollar amounts. Include the tax year, filing status, exact integer-cent inputs, actual result and expected result. Link the official source, edition and table or worksheet. Keep personal tax documents and identifiers private.

1. Install the pinned development tool with `npm ci --ignore-scripts`.
2. Add a regression test in `test/engine.test.mjs` with an independently computed expected result.
3. Keep rates for prior years intact. Test immediately below, at and above each changed boundary. Include unsupported cases and input validation.
4. Run `npm test`, `npm run demo` and `npm pack --dry-run`.
5. Update SOURCES.md, README.md and CHANGELOG.md when behavior changes.

For a new state, document how its input differs from federal income, the residency assumptions, allowed deductions and unsupported credits. Avoid claiming full state coverage for a single rate.

## Release checklist

Review the license, package name and ownership first. Confirm the archive contains only distributable files. Verify a clean install in a separate project. Tag only after CI succeeds. The check workflow has read access and does not publish releases.
