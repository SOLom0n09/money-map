import { useState, useEffect } from 'react'
import Invest from './Invest.jsx'
import News from './News.jsx'
import { money, num } from './format.js'

const start = { savings: 500, income: 1000, needs: 600, fun: 200, goal: 'New laptop', price: 1200 }

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem('moneymap'))
    if (saved && typeof saved === 'object') return { ...start, ...saved }
  } catch {
    // ignore broken or unavailable storage
  }
  return start
}

export default function App() {
  const [data, setData] = useState(load)

  useEffect(() => {
    try { localStorage.setItem('moneymap', JSON.stringify(data)) } catch {}
  }, [data])

  const field = (key, label, type = 'number') => (
    <label>
      {label}
      <input
        type={type}
        min={type === 'number' ? '0' : undefined}
        inputMode={type === 'number' ? 'decimal' : undefined}
        value={data[key] ?? ''}
        onChange={e => setData({ ...data, [key]: e.target.value })}
      />
    </label>
  )

  const savings = Math.max(0, num(data.savings))
  const income = Math.max(0, num(data.income))
  const needs = Math.max(0, num(data.needs))
  const fun = Math.max(0, num(data.fun))
  const price = Math.max(0, num(data.price))
  const goal = String(data.goal || '').trim() || 'Your goal'

  const left = income - needs - fun
  const missing = Math.max(price - savings, 0)
  const months = left > 0 ? Math.ceil(missing / left) : null
  const funShare = income > 0 ? Math.round(fun / income * 100) : 0
  const halvedSaving = left + fun / 2
  const halvedMonths = halvedSaving > 0 ? Math.ceil(missing / halvedSaving) : null

  let answer
  if (missing === 0) answer = 'You can afford it now.'
  else if (months) answer = `${months} month${months > 1 ? 's' : ''} to go, saving ${money(left)} a month.`
  else answer = 'You have nothing left to save. Cut some spending first.'

  return (
    <main>
      <h1>Money Map</h1>

      <section>
        <h2>Your money and your goal</h2>
        <div className="grid">
          {field('savings', 'Money you have now')}
          {field('income', 'Money you get each month')}
          {field('needs', 'Needs each month (food, rent, bus)')}
          {field('fun', 'Fun stuff each month (games, snacks)')}
          {field('goal', 'What are you saving for?', 'text')}
          {field('price', 'How much does it cost?')}
        </div>
        <p className="answer"><b>{goal}:</b> {answer}</p>
        <progress value={Math.min(savings, price)} max={price || 1} />
        <p>Fun spending is {funShare}% of your monthly money.
          {funShare > 30 && ' That is over 30%, so it is slowing your goal down.'}</p>
        {missing > 0 && fun > 0 && halvedMonths && (
          <p>If you halve it, you get there in {halvedMonths} month{halvedMonths > 1 ? 's' : ''}.</p>
        )}
      </section>

      <Invest />
      <News />
    </main>
  )
}
