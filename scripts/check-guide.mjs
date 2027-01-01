import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import ts from 'typescript'
import { compareFederal, stateTax } from 'us-tax-engine'

const read = path => readFileSync(path, 'utf8').trim()
const guide = read('docs/guide.html')
for (const name of ['quickstart.mjs', 'VirginiaEstimate.tsx', 'next-page.tsx']) {
  const source = read('examples/' + name)
  const escaped = source.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  assert.ok(guide.includes('<code>' + escaped + '</code>'), name + ' differs from guide')
  if (name.endsWith('.tsx')) {
    const result = ts.transpileModule(source, {
      fileName: name, reportDiagnostics: true,
      compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
    })
    assert.deepEqual(result.diagnostics, [])
  }
}
assert.match(execFileSync(process.execPath, ['examples/quickstart.mjs'], { encoding: 'utf8' }), /^261750\r?\n/)
assert.equal(stateTax({state:'VA',year:2026,stateTaxableCents:1700000}).taxCents, 72000)
const { years } = compareFederal({status:'single',ordinaryCents:7500000})
assert.equal(years[2026].taxCents, 767000)
assert.equal(years[2027].taxCents, 738950)
assert.ok(read('docs/index.html').includes('href="guide.html"'))
for (const [, anchor] of guide.matchAll(/href="#([^"]+)"/g)) assert.ok(guide.includes('id="' + anchor + '"'))
console.log('Guide matches examples. Node output, TSX syntax, sample results and anchors passed.')
