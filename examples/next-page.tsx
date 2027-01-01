import { compareFederal } from 'us-tax-engine'

export default function Page() {
  const result = compareFederal({
    status: 'single',
    ordinaryCents: 7_500_000
  })
  return <main>
    <h1>Federal estimate for a single filer</h1>
    <p>Ordinary income held at $75,000</p>
    {([2026, 2027] as const).map(year => (
      <p key={year}>
        {year}: ${(result.years[year].taxCents / 100).toFixed(2)}
      </p>
    ))}
  </main>
}
