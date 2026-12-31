import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {execFileSync} from 'node:child_process'
import {supportedStates,stateTax} from 'us-tax-engine'
import assert from 'node:assert/strict'

const fixture = Object.fromEntries(supportedStates.map(state=>{
  const input={year:2026,state,stateTaxableCents:5000000}
  if (state==='NY'||state==='CT') input.stateAgiCents=12000000
  if (state==='ID') input.idahoZeroBandCents=500000
  return [state,stateTax(input).taxCents]
}))

function verify(cases) {
  const el=id=>document.getElementById(id)
  const check=(test,msg)=>{if(!test)throw Error(msg)}
  const set=(id,v)=>{
    el(id).value=v
    el(id).dispatchEvent(new Event(id==='state'?'change':'input'))
  }
  try {
    check(el('tax').textContent==='$1,487.00','OH example')
    check(el('state').options.length===51,'Options')
    set('income','50000')
    for (const [state,expected] of Object.entries(cases)) {
      set('state',state)
      if (['ID','CT','NY'].includes(state)) {
        check(el('result').hidden,state+' missing extra')
        set('other',state==='ID'?'5000':'120000')
      }
      check(!el('result').hidden && el('sample').textContent.endsWith('// '+expected),state+' mismatch')
      check(el('sources').firstElementChild.href.startsWith('https://'),state+' source')
      check(document.documentElement.scrollWidth <= innerWidth,state+' overflow')
    }
    set('state','NJ')
    check(el('bands').textContent.includes('5.525%'),'fractional basis point')
    for (const bad of ['','-1','1.111','1e2','NaN','∞','10,000']){
      set('income',bad)
      check(el('result').hidden && !el('error').hidden && !el('sample').textContent.includes('taxCents'),'Invalid '+bad)
    }
    el('reset').click()
    check(!el('result').hidden && el('tax').textContent==='$1,487.00','Reset')
    document.title='PASS'
  } catch(e) { document.title='FAIL '+e.message }
}
const html=readFileSync('docs/index.html','utf8').replace('</html>',()=>
  '<script>('+verify.toString()+')('+JSON.stringify(fixture)+')</script></html>')
const dir=mkdtempSync(join(tmpdir(),'state-guide-'))
try {
  const file=join(dir,'index.html')
  writeFileSync(file,html)
  for (const width of [375,1280]) {
    const page=execFileSync('google-chrome',['--headless','--disable-gpu','--disable-background-networking',
      '--user-data-dir='+dir,'--window-size='+width+',900','--dump-dom',pathToFileURL(file).href],
      {encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']})
    assert.equal(page.match(/<title>(.*?)<\/title>/)?.[1],'PASS')
    console.log('Chrome width '+width+': all 51 jurisdictions, invalid inputs, reset and layout passed')
  }
} finally { rmSync(dir,{recursive:true,force:true}) }
