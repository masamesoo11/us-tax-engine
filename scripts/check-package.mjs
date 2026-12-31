// Run after building. Only local files are used. No registry access or publish step.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const npm = process.env.npm_execpath
assert.ok(npm, 'Run via npm run check:package')
const run = (cwd, ...args) => execFileSync(process.execPath, args, {
  cwd, encoding: 'utf8', env: { ...process.env, npm_config_update_notifier:'false' }
})
const manifest = JSON.parse(readFileSync('package.json','utf8'))
const dir = mkdtempSync(join(tmpdir(), 'us-tax-consumer-'))
const [tar] = JSON.parse(run(process.cwd(), npm, 'pack', '--ignore-scripts', '--offline', '--json','--pack-destination',dir))
assert.equal(tar.filename, 'us-tax-engine-' + manifest.version + '.tgz')
const expected = ['LICENSE','README.md','package.json','SOURCES.md','CHANGELOG.md']
for (const name of ['income','index','money','payroll','states','tables']) {
  expected.push('src/' + name + '.ts','dist/' + name + '.js','dist/' + name + '.d.ts')
}
assert.deepEqual(tar.files.map(f=>f.path).sort(),expected.sort())
writeFileSync(join(dir,'package.json'),JSON.stringify({name:'tax-consumer',private:true,type:'module'}))
run(dir,npm,'install','--offline','--ignore-scripts','--no-fund','--no-audit','./'+tar.filename)
const sample = `import { stateTax, compareFederal, supportedStates } from 'us-tax-engine'
const ohio = stateTax({year:2026, state:'OH', stateTaxableCents:6805000})
if (ohio.taxCents !== 148700 || ohio.adjustmentCents !== 33200) throw Error('OH adjustment')
const virginia = stateTax({year:2026, state:'VA', stateTaxableCents:5000000})
if (virginia.taxCents !== 261750 || supportedStates.length !== 51) throw Error('State API mismatch')
if (compareFederal({status:'single', ordinaryCents:7500000}).taxChangeCents !== -28050) throw Error('Federal API mismatch')
`
writeFileSync(join(dir,'consumer.mjs'),sample)
writeFileSync(join(dir,'consumer.mts'),sample + `
// @ts-expect-error Only implemented states may be selected.
stateTax({year:2026, state:'XX', stateTaxableCents:100})
// @ts-expect-error State tables are limited to 2026.
stateTax({year:2027, state:'VA', stateTaxableCents:100})
`)
run(dir,'consumer.mjs')
run(dir,resolve('node_modules/typescript/bin/tsc'),'--strict','--module','NodeNext','--target','ES2022','--noEmit','consumer.mts')
console.log('Verified 23 package files, isolated offline install, ESM imports and strict TypeScript')
console.log('Tarball:',join(dir,tar.filename))
console.log('Integrity:',tar.integrity)

// Preserve the very archive installed by the consumer test, never a second pack.
if (process.env.EXPORT_PREVIEW === '1') {
  mkdirSync('artifacts',{recursive:true})
  copyFileSync(join(dir,tar.filename),join('artifacts',tar.filename))
  writeFileSync('artifacts/integrity.txt',tar.integrity + '  ' + tar.filename + '\n')
}
