import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { compareFederal, federalTax } from 'us-tax-engine'
import { renderExplorer } from '../scripts/build-explorer.mjs'

const example = { status: 'single', ordinaryCents: 7500000 }
const html = readFileSync(new URL('../examples/federal-explorer.html',import.meta.url),'utf8').replaceAll('\r\n','\n')

test('IRS rate schedules at $75,000 of adjusted ordinary income', () => {
  const result = compareFederal(example)
  // 2026 base $5,800 + 22% of $8,500. 2027 base $5,987 + 22% of $6,375.
  assert.equal(result.years[2026].taxCents,767000)
  assert.equal(result.years[2027].taxCents,738950)
  assert.equal(result.taxChangeCents,-28050)
  assert.equal(result.deductionChangeCents,50000)
  assert.equal(result.taxableChangeCents,-50000)
})

test('deduction used is limited by income, including eligible gains', () => {
  const r = compareFederal({ ...example, ordinaryCents: 1600000, preferentialCents: 20000 })
  assert.equal(r.deductionChangeCents,10000)
  assert.equal(r.years[2026].gains.at0Cents,10000)
  assert.equal(r.years[2027].gains.at0Cents,0)
  assert.equal(r.taxChangeCents,0)
})

test('an override or year cannot silently change the two-year contract', () => {
  for (const override of [{year:2027},{deductionCents:0},{ordinaryCents:0.5},{status:'unknown'},{preferentialCents:-5}]) {
    assert.throws(() => compareFederal({...example,...override}),RangeError)
  }
})

for (const status of ['single','joint','head','separate','surviving']) {
  test('comparison matches individual estimates for ' + status, () => {
    for (const ordinaryCents of [0,1,1610000,5202500,25000000,90000000]) {
      for (const preferentialCents of [0,250000,55000001]) {
        const input = Object.freeze({ status,ordinaryCents,preferentialCents })
        const result = compareFederal(input)
        for (const year of [2026,2027]) {
          assert.deepEqual(result.years[year],federalTax({...input,year}))
        }
        assert.equal(result.taxChangeCents,result.years[2027].taxCents-result.years[2026].taxCents)
      }
    }
  })
}

test('offline file is built from the checked-in source and has no remote assets', () => {
  assert.equal(html,renderExplorer())
  assert.doesNotMatch(html, /<(script|img|link|iframe)\b[^>]*(src|href)=|\b(fetch|XMLHttpRequest|localStorage|sessionStorage)\b/i)
})

// Lightweight DOM doubles run the actual inline program, including event handlers.
function openExample() {
  const nodes = new Map()
  let exportBlob
  function element() {
    return { style:{}, handlers:{}, children:[],
      addEventListener(type,cb) { this.handlers[type] = cb },
      setAttribute(name,value) { this[name] = value },
      append(x) { this.children.push(x) },
      replaceChildren(...items) { this.children = items },
      click() { this.handlers.click?.() }
    }
  }
  for (const [,id,value] of html.matchAll(/\bid="([^"]+)"(?: value="([^"]+)")?/g)) {
    nodes.set(id,{...element(),value})
  }
  const get = id => nodes.get(id)
  get('status').value = 'single'
  const document = { getElementById:get, createElement:element }
  const URL = { createObjectURL(blob) { exportBlob = blob; return 'blob:example' }, revokeObjectURL() {} }
  runInNewContext(html.split('<script>')[1].split('</script>')[0],{document,URL,Blob,setTimeout:cb=>cb()},{timeout:3000})
  const set = (id,value) => { get(id).value = value; get(id).handlers.input() }
  return {get,set,download:async () => { get('export').click(); return JSON.parse(await exportBlob.text()) }}
}

test('offline controls show the worked example and correctly reset zero income', () => {
  const {get,set} = openExample()
  assert.equal(get('oldTax').textContent,'$7,670.00')
  assert.equal(get('newTax').textContent,'$7,389.50')
  assert.equal(get('delta').textContent,'$280.50 less in 2027')
  assert.equal(get('bands').children.length,3)
  set('ordinary','0')
  assert.equal(get('oldBar').style.width,'0%')
  assert.equal(get('delta').textContent,'No change in estimated tax')
  get('reset').click()
  assert.equal(get('newTax').textContent,'$7,389.50')
})

test('invalid money never leaves stale results or an enabled export', () => {
  const {get,set} = openExample()
  for (const bad of ['', '1.001','1,00','9999999999','-3','abc','1e5','2.3.4']) {
    set('gains',bad)
    assert.equal(get('results').hidden,true)
    assert.equal(get('export').disabled,true)
    assert.equal(get('gains')['aria-invalid'],'true')
    set('gains','10.25')
    assert.equal(get('results').hidden,false)
    assert.equal(get('export').disabled,false)
  }
})

test('exported JSON reproduces cents and all five filing statuses', async () => {
  const {get,set,download} = openExample()
  for (const status of ['single','joint','head','separate','surviving']) {
    set('status',status)
    set('ordinary','$99,999.99')
    set('gains','12,345.6')
    const saved = await download()
    assert.deepEqual(saved.input,{status,ordinaryCents:9999999,preferentialCents:1234560})
    assert.deepEqual(saved.comparison,compareFederal(saved.input))
    assert.equal(get('gainBands').children.length,3)
  }
})
