'use client'

import { useState } from 'react'
import { stateTax } from 'us-tax-engine'

export default function VirginiaEstimate() {
  const [raw, setRaw] = useState('50000')
  const dollars = Number(raw)
  const valid = /^[0-9]{1,7}$/.test(raw)
  const tax = valid ? stateTax({
    state: 'VA', year: 2026,
    stateTaxableCents: dollars * 100
  }).taxCents : null

  return <section>
    <label>2026 Virginia taxable income (whole USD)
      <input value={raw} inputMode="numeric"
        onChange={e => setRaw(e.target.value)} />
    </label>
    <p aria-live="polite">{tax === null
      ? 'Enter 1 to 7 digits.'
      : 'Estimated tax: $' + (tax / 100).toFixed(2)}
    </p>
  </section>
}
