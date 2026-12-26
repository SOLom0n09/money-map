import { useState } from 'react'
import { money, num, clamp } from './format.js'

// Made up yearly rates just to show a bad, normal and good case. Not forecasts.
const TYPES = {
  'Savings account': { rates: [0.01, 0.03, 0.04], risk: 'Low', good: 'Very steady', bad: 'May grow slower than prices' },
  'Index fund': { rates: [-0.05, 0.07, 0.12], risk: 'Medium', good: 'Spread over many companies', bad: 'Can drop a lot in a bad year' },
  'Single stock': { rates: [-0.25, 0.08, 0.25], risk: 'High', good: 'Can grow fast', bad: 'One company can fail' },
  'Crypto': { rates: [-0.5, 0.05, 0.4], risk: 'Very high', good: 'Big possible gains', bad: 'You can lose almost everything' }
}

export default function Invest() {
  const [type, setType] = useState('Index fund')
  const [name, setName] = useState('')
  const [amount, setAmount] = useState(100)
  const [years, setYears] = useState(3)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)

  const info = TYPES[type]
  const amountValue = Math.max(0, num(amount))
  const yearsValue = clamp(Math.floor(num(years, 1)), 1, 40)

  async function showNotes() {
    setLoading(true)
    setNotes('')
    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type, name: name.trim(), amount: amountValue, years: yearsValue })
      })
      const body = await res.json().catch(() => ({}))
      if (!res.ok) setNotes(body.error || 'Something went wrong. Try again.')
      else setNotes(body.text || 'No notes for that one.')
    } catch {
      setNotes('Cannot reach the server. Is it running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h2>What if you invested?</h2>
      <div className="grid">
        <label>Type
          <select value={type} onChange={e => setType(e.target.value)}>
            {Object.keys(TYPES).map(t => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>Name (optional)
          <input value={name} placeholder="Apple, Bitcoin..." maxLength={80} onChange={e => setName(e.target.value)} />
        </label>
        <label>Amount ($)
          <input type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)} />
        </label>
        <label>Years
          <input type="number" min="1" max="40" value={years} onChange={e => setYears(e.target.value)} />
        </label>
      </div>

      <table>
        <tbody>
          {['Bad case', 'Middle case', 'Good case'].map((label, i) => {
            const rate = info.rates[i]
            return (
              <tr key={label}>
                <td>{label} ({rate > 0 ? '+' : ''}{Math.round(rate * 100)}%/yr)</td>
                <td className={rate < 0 ? 'down' : 'up'}>{money(amountValue * (1 + rate) ** yearsValue)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <p><b>Risk: {info.risk}.</b> Good: {info.good}. Bad: {info.bad}.</p>
      <p className="warn">Prices do not always go up. Only put in money you can afford to lose.</p>
      <button onClick={showNotes} disabled={loading}>{loading ? 'Loading...' : 'What are the risks?'}</button>
      {notes && <p className="notes">{notes}</p>}
    </section>
  )
}
