const el = id => document.getElementById(id)
const formatter = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'})
const money = cents => formatter.format(cents / 100)
let scenario

function amount(id) {
  const field = el(id)
  const value = field.value.trim()
  const match = /^\$?((?:\d{1,3}(?:,\d{3})+|\d+))(?:\.(\d{1,2}))?$/.exec(value)
  const cents = match ? Number(match[1].replaceAll(',', '')) * 100 + Number((match[2] || '').padEnd(2, '0')) : NaN
  const valid = Number.isSafeInteger(cents) && cents <= 99999999999
  field.setAttribute('aria-invalid', String(!valid))
  return valid ? cents : null
}

function row(label, a, b) {
  const tr = document.createElement('tr')
  const header = document.createElement('th')
  header.scope = 'row'
  header.textContent = label
  tr.append(header)
  for (const value of [a,b]) {
    const cell = document.createElement('td')
    cell.textContent = money(value)
    tr.append(cell)
  }
  return tr
}

function refresh() {
  const ordinaryCents = amount('ordinary')
  const preferentialCents = amount('gains')
  const invalid = ordinaryCents === null || preferentialCents === null
  el('results').hidden = invalid
  el('empty').hidden = !invalid
  el('export').disabled = invalid
  scenario = undefined
  el('warning').textContent = invalid
    ? 'Enter each amount from $0 to $999,999,999.99. Use a decimal point and up to two cents digits.' : ''
  if (invalid) return

  const input = { status: el('status').value, ordinaryCents, preferentialCents }
  const comparison = compareFederal(input)
  scenario = { currency: 'USD', unit: 'cents', input, comparison }
  const { 2026: a, 2027: b } = comparison.years
  const diff = comparison.taxChangeCents
  const largest = Math.max(1, a.taxCents, b.taxCents)
  for (const [id, result] of [['old', a], ['new', b]]) {
    el(id + 'Tax').textContent = money(result.taxCents)
    el(id + 'Bar').style.width = 100 * result.taxCents / largest + '%'
  }
  el('delta').textContent = diff === 0 ? 'No change in estimated tax'
    : money(Math.abs(diff)) + (diff < 0 ? ' less' : ' more') + ' in 2027'
  const line = (label, key) => row(label, a[key], b[key])
  el('breakdown').replaceChildren(
    line('Deduction used','deductionUsedCents'),
    line('Taxable income','taxableCents'),
    line('Ordinary income tax','ordinaryTaxCents'),
    line('Tax on gains and dividends','gainsTaxCents'))
  el('totals').replaceChildren(line('Total tax','taxCents'))
  const ratesUsed = new Set([...a.bands,...b.bands].map(band => band.ratePercent))
  const taxAt = (r,rate) => r.bands.find(x => x.ratePercent === rate)?.taxCents ?? 0
  el('bands').replaceChildren(...[...ratesUsed].map(rate => row(rate + '%',taxAt(a,rate),taxAt(b,rate))))
  if (!ratesUsed.size) el('bands').replaceChildren(row('No taxable ordinary income',0,0))
  el('gainBands').replaceChildren(...[0,15,20].map(rate => {
    const key = 'at' + rate + 'Cents'
    return row(rate + '%',a.gains[key],b.gains[key])
  }))
}

for (const id of ['ordinary', 'gains', 'status']) el(id).addEventListener('input', refresh)
el('reset').addEventListener('click', () => {
  el('ordinary').value = '75,000'
  el('gains').value = '0'
  el('status').value = 'single'
  refresh()
})
el('export').addEventListener('click', () => {
  if (!scenario) return
  const link = document.createElement('a')
  link.download = 'federal-comparison.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(scenario, null, 2)], { type: 'application/json' }))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
})
refresh()
