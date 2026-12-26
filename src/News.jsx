import { useState, useEffect } from 'react'

export default function News() {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('Getting the news...')

  useEffect(() => {
    let alive = true

    fetch('/api/news')
      .then(async res => {
        const body = await res.json().catch(() => null)
        if (!res.ok) throw new Error(body?.error || 'News request failed')
        return Array.isArray(body) ? body : []
      })
      .then(list => {
        if (!alive) return
        setItems(list)
        setStatus(list.length ? '' : 'No news right now. Try again in a minute.')
      })
      .catch(() => {
        if (!alive) return
        setItems([])
        setStatus("Couldn't load the news. Check your internet and that the server is running.")
      })

    return () => { alive = false }
  }, [])

  return (
    <section>
      <h2>Money in the news</h2>
      {status && <p>{status}</p>}
      <ul>
        {items.map((n, i) => (
          <li key={n.link || i}>
            <a href={n.link} target="_blank" rel="noreferrer">{n.title}</a>
            <small>
              {n.source}
              {n.date && !Number.isNaN(new Date(n.date).getTime()) &&
                `, ${new Date(n.date).toLocaleDateString()}`}
            </small>
          </li>
        ))}
      </ul>
    </section>
  )
}
