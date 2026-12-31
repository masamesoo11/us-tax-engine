import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import ts from 'typescript'
const read = file=>readFileSync(file,'utf8').replaceAll('\r\n','\n')
const page='docs/index.html'
const html=read(page)
const source = read('src/money.ts') + '\n' + read('src/states.ts')
const compile = s=>ts.transpileModule(s,{
  compilerOptions:{target:ts.ScriptTarget.ES2022, module:ts.ModuleKind.ESNext,
    newLine:ts.NewLineKind.LineFeed,removeComments:true}
}).outputText.trim()
const engine=compile(source.replace(/^import .*$/gm,'').replace(/^export /gm,''))
const records={}
for (const row of read('SOURCES.md').split('## State schedules for 2026')[1].split('\n')) {
  if (!/^\| [A-Z]{2} \|/.test(row)) continue
  const [,key,name,note,links]=row.split('|').map(s=>s.trim())
  const urls=[...links.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(m=>m[1])
  assert.ok(urls.length && urls.every(url=>/\.(?:gov|state\.(?:ar|mn)\.us)$/.test(new URL(url).hostname)),key)
  assert.ok(!records[key],key)
  records[key]=[name,note,...urls]
}
assert.equal(Object.keys(records).length,51)
const metadata=JSON.stringify(records,null,2).replaceAll('<','\\u003c')
const region=/\/\/ BEGIN ENGINE\n([^]+?)\n\/\/ END ENGINE\nconst jurisdictions = ([^]+?)\nconst get =/
const match=html.match(region)
assert.ok(match,'Missing generated region')
if (process.argv.includes('--check')) {
  assert.equal(compile(match[1]),engine,'Stale browser engine. Run npm run docs')
  assert.equal(match[2],metadata,'Stale sources. Run npm run docs')
} else {
  writeFileSync(page,html.replace(region,()=>[
    '// BEGIN ENGINE',engine,'// END ENGINE','const jurisdictions = '+metadata,'const get ='
  ].join('\n')))
}
