import test from 'node:test'
import assert from 'node:assert/strict'
import { ordinaryTax, federalTax, paycheck, selfEmploymentTax, additionalMedicareTax, illinoisTax } from 'us-tax-engine'

// IRS published base amounts in cents, independent of the code's bracket accumulation.
const vectors = [
  [2026,'single',16100,[12400,50400,105700,201775,256225,640600],[124000,580000,1796600,4102400,5844800,19297925],49450,545500],
  [2026,'separate',16100,[12400,50400,105700,201775,256225,384350],[124000,580000,1796600,4102400,5844800,10329175],49450,306850],
  [2026,'joint',32200,[24800,100800,211400,403550,512450,768700],[248000,1160000,3593200,8204800,11689600,20658350],98900,613700],
  [2026,'head',24150,[17700,67450,105700,201750,256200,640600],[177000,774000,1615500,3920700,5663100,19117100],66200,579600],
  [2027,'single',16600,[12800,52025,109125,208325,264550,661375],[128000,598700,1854900,4235700,6034900,19923775],51050,563200],
  [2027,'separate',16600,[12800,52025,109125,208325,264550,396825],[128000,598700,1854900,4235700,6034900,10664525],51050,316800],
  [2027,'joint',33200,[25600,104050,218250,416650,529100,793650],[256000,1197400,3709800,8471400,12069800,21329050],102100,633600],
  [2027,'head',24925,[18250,69650,109100,208300,264550,661350],[182500,799300,1667200,4048000,5848000,19736000],68350,598400]
]
const rates = [10,12,22,24,32,35,37]
for (const [year,status,deduction,edges,bases,low,high] of vectors) {
  const f = { year, status }
  const title = year + ' ' + status
  edges.forEach((edge,i) => test(title + ' around $' + edge, () => {
    for (const delta of [-100,-1,0,1,100]) {
      const taxableCents = edge*100 + delta
      const result = ordinaryTax({ ...f,taxableCents })
      const expected = bases[i] + Math.round(delta * rates[delta > 0 ? i+1 : i] / 100)
      assert.equal(result.taxCents,expected)
      assert.equal(result.bands.reduce((s,x) => s+x.taxableCents,0),taxableCents)
      assert.equal(result.bands.reduce((s,x) => s+x.taxCents,0),expected)
      assert.equal(federalTax({...f, ordinaryCents:taxableCents+deduction*100}).taxCents,expected)
    }
  }))
  test(title + ' deduction and income at zero', () => {
    assert.equal(federalTax({...f,ordinaryCents:0}).deductionUsedCents,0)
    assert.equal(federalTax({...f,ordinaryCents:deduction*100}).taxableCents,0)
    assert.equal(federalTax({...f,ordinaryCents:deduction*100+5}).taxCents,1)
  })
  test(title + ' gains span all three tiers after unused deduction', () => {
    const r = federalTax({...f,ordinaryCents:0,preferentialCents:(high+deduction+100)*100})
    assert.deepEqual(r.gains,{at0Cents:low*100,at15Cents:(high-low)*100,at20Cents:10000})
    assert.equal(r.taxCents,(high-low)*15+2000)
    const cross = federalTax({...f,ordinaryCents:(low-1)*100,preferentialCents:200,deductionCents:0})
    assert.equal(cross.gainsTaxCents,15)
  })
  test(title + ' annualized standard W-4', () => {
    const p = {...f, wagesCents:500000, previousWagesCents:0, periods:24}
    const statusForTax = status === 'separate' ? 'single' : status
    const annual = federalTax({year,status:statusForTax,ordinaryCents:12000000})
    assert.equal(paycheck(p).federalWithheldCents,Math.round(annual.taxCents/24))
  })
  if (status === 'joint') test(title + ' qualifying surviving spouse uses joint schedule', () => {
    const a = {...f,ordinaryCents:99000000,preferentialCents:998800}
    assert.deepEqual(federalTax({...a,status:'surviving'}),federalTax(a))
  })
}
const single = {year:2026,status:'single'}
const p = {...single,periods:24,wagesCents:312500,previousWagesCents:0}
test('README example and regular paycheck', () => {
  assert.equal(federalTax({...single,ordinaryCents:7500000}).taxCents,767000)
  assert.deepEqual(paycheck(p),{federalWithheldCents:31958,socialSecurityCents:19375,medicareCents:4531,
    additionalMedicareWithheldCents:0,totalWithheldCents:55864,afterFederalCents:256636})
})
test('W-4 steps 3 and 4 have different units', () => {
  const r = paycheck({...p, annualOtherIncomeCents:340000,annualDeductionsCents:100000,annualCreditsCents:240000,extraPerCheckCents:1500})
  assert.equal(r.federalWithheldCents,25658)
  assert.equal(paycheck({...p,annualCreditsCents:9999999,extraPerCheckCents:500}).federalWithheldCents,500)
})
// Each case lands inside a checked 15-T row with an exact $100 excess.
for (const [year,status,floor,base,rate] of [
  [2026,'single',108938,2051200,32],[2026,'joint',400450,10329175,37],[2026,'head',64925,807750,24],
  [2027,'single',34313,299350,22],[2027,'joint',68625,598700,22],[2027,'head',343138,9868000,37]
]) test(year + ' ' + status + ' W-4 Step 2', () => {
  const annual = (floor+100)*100
  const r = paycheck({...p,year,status,wagesCents:Math.floor(annual/12),periods:12,step2Checked:true,annualOtherIncomeCents:annual%12})
  assert.equal(r.federalWithheldCents,Math.round((base+rate*100)/12))
})
for (const [year,cap] of [[2026,18450000],[2027,19230000]]) {
  test(year + ' Social Security cap inside this paycheck', () => {
    assert.equal(paycheck({...p,year,previousWagesCents:cap-10000}).socialSecurityCents,620)
    assert.equal(paycheck({...p,year,previousWagesCents:cap}).socialSecurityCents,0)
    assert.equal(paycheck({...p,year,previousWagesCents:cap}).medicareCents,4531)
  })
  test(year + ' W-2 wages exhaust SE wage base', () => {
    const r = selfEmploymentTax({year,netProfitCents:10000000,socialSecurityWagesCents:cap})
    assert.deepEqual(r,{taxableEarningsCents:9235000,socialSecurityCents:0,medicareCents:267815,taxCents:267815,deductionCents:133908})
  })
}
test('SE threshold uses adjusted net earnings', () => {
  const se = netProfitCents => selfEmploymentTax({year:2026,netProfitCents,socialSecurityWagesCents:0})
  assert.equal(se(43312).taxCents,0)
  assert.equal(se(43314).taxCents,6120)
  assert.equal(se(10000000).taxCents,1412955)
})
test('SE shares one worker’s remaining wage base', () => {
  const r = selfEmploymentTax({year:2026,netProfitCents:4000000,socialSecurityWagesCents:18000000})
  assert.equal(r.socialSecurityCents,55800)
  assert.equal(r.medicareCents,107126)
})
test('employee withholding crosses $200k even for joint filers', () => {
  assert.equal(paycheck({...p,status:'joint',previousWagesCents:19987500}).additionalMedicareWithheldCents,2700)
})
for (const [status,limit] of [['joint',250000],['single',200000],['head',200000],['surviving',200000],['separate',125000]]) {
  test('Additional Medicare on combined earnings for '+status, () => {
    const a = {year:2027,status,medicareWagesCents:limit*100-10000,seTaxableCents:20000}
    assert.equal(additionalMedicareTax(a).taxCents,90)
    assert.equal(additionalMedicareTax({...a,medicareWagesCents:limit*100+10000}).taxCents,270)
  })
}
test('Illinois on state net income', () => {
  assert.equal(illinoisTax({year:2026,netIncomeCents:5000000}).taxCents,247500)
  assert.throws(()=>illinoisTax({year:2027,netIncomeCents:0}),RangeError)
})
test('invalid filing, period, flag, year, excess withholding and unsafe outputs fail', () => {
  for (const change of [{status:'surviving'},{status:'constructor'},{periods:13},{year:2025},{step2Checked:1},{extraPerCheckCents:999999}])
    assert.throws(()=>paycheck({...p,...change}))
  assert.throws(()=>ordinaryTax({...single,status:'__proto__',taxableCents:1}))
  assert.throws(()=>federalTax({...single,ordinaryCents:Number.MAX_SAFE_INTEGER,preferentialCents:100,deductionCents:0}))
})
test('reject invalid monetary input without coercion', () => {
  for (const bad of [NaN,Infinity,Number.MAX_SAFE_INTEGER+1,'2',null,-1,0.5,1n]) {
    assert.throws(()=>federalTax({...single,ordinaryCents:1,preferentialCents:bad}),RangeError)
    assert.throws(()=>paycheck({...p,previousWagesCents:bad}),RangeError)
  }
})
test('deterministic sweep of 8,000 scenarios reconciles cents and preserves monotonicity', () => {
  for (const [year,status] of vectors) {
    let previous = 0
    for (let i=0;i<1000;i++) {
      const r = federalTax({year,status,ordinaryCents:i*87123,preferentialCents:5712345})
      assert.ok(r.taxCents >= previous)
      assert.equal(r.gainsTaxCents+r.ordinaryTaxCents,r.taxCents)
      assert.equal(Object.values(r.gains).reduce((a,b)=>a+b,r.ordinaryTaxableCents),r.taxableCents)
      previous = r.taxCents
    }
  }
})

test('W-4 step 2 below the first positive band still collects FICA',()=>{
  const low = paycheck({...p,wagesCents:10000,step2Checked:true})
  assert.equal(low.federalWithheldCents,0)
  assert.equal(low.totalWithheldCents,765)
})
