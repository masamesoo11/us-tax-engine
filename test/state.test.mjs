import { test } from 'node:test'
import assert from 'node:assert/strict'
import { stateTax, supportedStates, illinoisTax } from 'us-tax-engine'

const estimate = (state, stateTaxableCents) => stateTax({year:2026, state, stateTaxableCents})

// Dollar results on a $50,000 state base. VA: $720 + 5.75% of $33,000.
const expected = { IL:2475, IN:1475, KY:1750, MA:2500, MS:1600, NC:1995, PA:1535, VA:2617.50 }
for (const [state, dollars] of Object.entries(expected)) {
  test(state + ' on $50,000 and on zero', () => {
    assert.equal(estimate(state,5000000).taxCents, dollars * 100)
    assert.deepEqual(estimate(state,0).bands,[])
    assert.equal(estimate(state,0).taxCents,0)
  })
  test(state + ' exact cent reconciliation and monotonicity', () => {
    let previous = 0
    for (let i=0; i<1000; i++) {
      const income = i * 157249
      const r = estimate(state,income)
      assert.equal(r.bands.reduce((n,b) => n+b.taxableCents,0),income)
      assert.equal(r.bands.reduce((n,b) => n+b.taxCents,0),r.taxCents)
      assert.ok(r.taxCents >= previous && r.taxCents <= income)
      if (state === 'IL') assert.equal(r.taxCents,illinoisTax({year:2026,netIncomeCents:income}).taxCents)
      previous = r.taxCents
    }
  })
}

for (const [state, edge, base, below, above] of [
  ['VA',3000,6000,200,300], ['VA',5000,12000,300,500], ['VA',17000,72000,500,575],
  ['MS',10000,0,0,400], ['MA',1107750,5538750,500,900]
]) {
  test(state + ' boundary at $' + edge, () => {
    const at = edge*100
    assert.equal(estimate(state,at).taxCents,base)
    assert.equal(estimate(state,at-10000).taxCents,base-below)
    assert.equal(estimate(state,at+10000).taxCents,base+above)
    assert.equal(estimate(state,at-1).bands.at(-1).rateBps,below)
    assert.equal(estimate(state,at).bands.at(-1).rateBps,below)
    assert.deepEqual(estimate(state,at+1).bands.at(-1),{lowerCents:at,rateBps:above,taxableCents:1,taxCents:0})
  })
}

test('half a cent rounds up and large safe inputs retain accuracy', () => {
  assert.equal(estimate('KY',100).taxCents,4)
  const max = Number.MAX_SAFE_INTEGER
  assert.equal(estimate('PA',max).taxCents, Number((BigInt(max)*307n+5000n)/10000n))
})
test('reject unknown jurisdictions, years, and invalid amounts', () => {
  for (const state of ['XX','va','__proto__','constructor',null,['VA']]) assert.throws(()=>estimate(state,100),RangeError)
  for (const value of [undefined,-1,1.2,NaN,Infinity,'42',Number.MAX_SAFE_INTEGER+1]) assert.throws(()=>estimate('IL',value),RangeError)
  assert.throws(()=>stateTax({year:2027,state:'MS',stateTaxableCents:1}),RangeError)
  for (const state of Object.keys(expected)) assert.ok(supportedStates.includes(state))
  assert.ok(Object.isFrozen(supportedStates))
})
