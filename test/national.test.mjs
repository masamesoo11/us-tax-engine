import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stateTax, supportedStates} from 'us-tax-engine'

// Regression snapshots in cents on a $50,000 state base. Not official return
// examples. ID uses a fictional $5,000 zero band to test the caller contract.
const snapshot = {
  AK:0, AL:246000, AR:148280, AZ:125000, CA:148508, CO:220000, CT:200000,
  DC:285000, DE:238850, FL:0, GA:249500, HI:269120, IA:190000, ID:238500,
  IL:247500, IN:147500, KS:270260, KY:175000, LA:150000, MA:250000,
  MD:232250, ME:311470, MI:212500, MN:291701, MO:216937, MS:160000,
  MT:237375, NC:199500, ND:829, NE:197413, NH:0, NJ:127000, NM:194100,
  NV:0, NY:253500, OH:99063, OK:203525, OR:405600, PA:153500, RI:187500,
  SC:163900, SD:0, TN:0, TX:0, UT:222500, VA:261750, VT:167500,
  WA:0, WI:206401, WV:152850, WY:0
}

function estimate(state, amount, agi = amount) {
  const input = {state, stateTaxableCents:amount, year:2026, status:'single'}
  if (state === 'NY' || state === 'CT') input.stateAgiCents = agi
  if (state === 'ID') input.idahoZeroBandCents = 500000
  const result = stateTax(input)
  assert.equal(result.bands.reduce((sum,b)=>sum+b.taxableCents,0), amount)
  assert.equal(result.bands.reduce((sum,b)=>sum+b.taxCents,result.adjustmentCents),result.taxCents)
  return result
}
test('50 states plus DC, exact codes', () => {
  assert.equal(supportedStates.length,51)
  assert.deepEqual(supportedStates,Object.keys(snapshot))
})
for (const state of Object.keys(snapshot)) {
  test(state + ' reconciles at zero, $50k, and all occupied boundaries', () => {
    assert.equal(estimate(state,0).taxCents,0)
    assert.equal(estimate(state,5000000).taxCents,snapshot[state])
    const top = estimate(state,Number.MAX_SAFE_INTEGER)
    if (state === 'AR') {
      // The $4,700 split only exists when total net income exceeds $94,700.
      assert.deepEqual(top.bands.map(b=>b.rateBps),[200,370])
      assert.equal(top.bands[0].taxableCents,470000)
      assert.equal(top.bands[0].taxCents,9400)
      assert.equal(estimate('AR',9470000).bands.length,5)
      assert.equal(estimate('AR',9470001).bands.length,2)
      return
    }
    for (const {lowerCents:edge,rateBps:rate} of top.bands) {
      if (!edge) continue
      assert.equal(estimate(state,edge-1).bands.length,estimate(state,edge).bands.length)
      const next = estimate(state,edge+1).bands.at(-1)
      assert.equal(next.taxableCents,1)
      assert.equal(next.rateBps,rate)
    }
  })
}

test('independent schedule checkpoints and official worked examples', () => {
  // Ohio IT 1040 instructions, Mitchell. Connecticut TCS Table B example.
  assert.equal(estimate('OH',6805000).taxCents,148700)
  assert.equal(estimate('OH',2605000).taxCents,0)
  assert.equal(estimate('OH',2605001).taxCents,33200)
  assert.equal(estimate('CT',1300000).taxCents,33500)
  assert.equal(estimate('DC',100000000).taxCents,9152500)
  assert.equal(estimate('MD',100000000).taxCents,5838500)
  assert.equal(estimate('NJ',7500000).taxCents,265125)
  assert.equal(estimate('NJ',7500000).bands.at(-1).rateBps,552.5)
  assert.equal(estimate('NM',21000000).taxCents,974800)
  assert.equal(estimate('WI',33272000).taxCents,1703062)
  assert.equal(estimate('WV',6000000).taxCents,195050)
  assert.equal(estimate('NE',2476000).taxCents,82571)
  assert.equal(estimate('ND',25040000).taxCents,391609)
  assert.equal(estimate('SC',3000000).taxCents,59700)
  assert.equal(estimate('OK',720000).taxCents,10925)
  assert.equal(estimate('CA',7519700).taxCents,331088)
  assert.equal(estimate('CA',100010000).taxCents-estimate('CA',100000000).taxCents,1330)
})
test('AR Act 1 switches tables and uses each of 29 relief rows',()=>{
  assert.equal(estimate('AR',9470000).adjustmentCents,0)
  for (let i=0;i<29;i++) {
    const start = 9470000 + i*10000
    for (const offset of [1,100,10000]) assert.equal(estimate('AR',start+offset).adjustmentCents,-29000+1000*i)
  }
  assert.equal(estimate('AR',9760001).adjustmentCents,0)
  assert.equal(estimate('AR',10000000).taxCents,362010)
  for (const edge of [560000,1120000,1600000,2640000])
    assert.equal(estimate('AR',edge+1).bands.at(-1).taxableCents,1)
})
test('CT tables C and D step immediately after each AGI limit',()=>{
  for (const [start,count,increase,prior] of [[56500,10,25,0],[105000,10,25,250],[200000,30,90,500],[500000,9,50,3200]]) {
    for(let i=0;i<count;i++) {
      const a=(start+i*5000)*100
      for(const step of [-1,0,1]) assert.equal(estimate('CT',a+step).adjustmentCents,
        (prior+(i+Number(step>0))*increase)*100)
    }
  }
  assert.equal(estimate('CT',55000000).adjustmentCents,365000)
})
test('NY worksheets use AGI, taxable income and four-decimal phase-ins separately',()=>{
  const base=estimate('NY',10000000,10765000).taxCents
  assert.equal(estimate('NY',10000000,13265000).taxCents,base+Math.round((590000-base)/2))
  assert.equal(estimate('NY',10000000,15765000).taxCents,590000)
  assert.equal(estimate('NY',22000000,24040000).adjustmentCents,159050)
  assert.equal(estimate('NY',110000000,110255000).adjustmentCents,1770000)
  assert.equal(estimate('NY',502500000).adjustmentCents,4903600)
  assert.equal(estimate('NY',2500000000,2500000001).taxCents,272500000)
  assert.equal(estimate('NY',10000000,10765249).adjustmentCents,0)
  assert.equal(estimate('NY',10000000,10765250).adjustmentCents,6)
})
test('reject missing, cross-state and malformed extra fields',()=>{
  const check = (state, extra={})=>assert.throws(()=>stateTax({state,year:2026,stateTaxableCents:100,...extra}),RangeError)
  for (const state of ['CT','NY']) {
    check(state)
    check(state,{stateAgiCents:99})
    check(state,{stateAgiCents:NaN})
  }
  check('ID')
  for(const value of [0,-100,10.5,99])check('ID',{idahoZeroBandCents:value})
  check('FL',{stateAgiCents:100})
  check('AZ',{idahoZeroBandCents:500000})
  check('CA',{status:'joint'})
})
