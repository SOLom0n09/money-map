import express from 'express'
import Parser from 'rss-parser'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const rss = new Parser({ timeout: 10000 })

app.disable('x-powered-by')
app.use(express.json({ limit: '20kb' }))

const FEEDS = {
  BBC: 'https://feeds.bbci.co.uk/news/business/rss.xml',
  CNBC: 'https://www.cnbc.com/id/10000664/device/rss/rss.html'
}

let newsCache = { at: 0, items: [] }
const NEWS_TTL = 5 * 60 * 1000

async function getNews(force = false) {
  if (!force && newsCache.at && Date.now() - newsCache.at < NEWS_TTL) return newsCache.items

  const results = await Promise.allSettled(
    Object.entries(FEEDS).map(async ([source, url]) => {
      const feed = await rss.parseURL(url)
      return (feed.items || []).slice(0, 6).flatMap(item => {
        if (!item.title || !item.link) return []
        const parsed = new Date(item.isoDate || item.pubDate || Date.now())
        return [{
          source,
          title: String(item.title),
          link: item.link,
          date: (Number.isNaN(parsed.getTime()) ? new Date() : parsed).toISOString()
        }]
      })
    })
  )

  const items = results.flatMap(r => (r.status === 'fulfilled' ? r.value : []))
  items.sort((a, b) => new Date(b.date) - new Date(a.date))

  if (items.length) newsCache = { at: Date.now(), items }
  return items
}

app.get('/api/news', async (req, res) => {
  try {
    res.json(await getNews())
  } catch (err) {
    console.error('News failed:', err.message)
    res.status(502).json({ error: 'Could not load news right now.' })
  }
})

// Short notes for each type. Not predictions, just the usual stuff to know.
const NOTES = {
  'Savings account': {
    up: 'The bank pays you a bit of interest, and in most countries your money is protected if the bank goes under.',
    down: 'Prices go up over time. If they rise faster than your interest, your money buys less later even though the number stays the same.',
    danger: 'You are not likely to lose money, but it can slowly lose value over the years.',
    good: 'Simple and safe.',
    bad: 'Grows slowly.'
  },
  'Index fund': {
    up: 'You own a tiny slice of lots of companies at once, so when the whole market does well, your slice goes up too.',
    down: 'When the economy gets rough, the whole market can drop 20% or more in a year.',
    danger: 'It can fall and stay low for a few years. You only lock in a loss if you sell while it is down.',
    good: 'One buy spreads your money across many companies, and fees are usually low.',
    bad: 'Still drops a lot in a bad year.'
  },
  'Single stock': {
    up: 'If the company sells more and earns more than people expected, the price can jump.',
    down: 'Bad results, lawsuits, new competition... that kind of stuff can hit one company hard.',
    danger: 'Everything rides on one company, and some companies go to zero.',
    good: 'Can grow fast if you picked a winner.',
    bad: 'Much riskier than a fund because it is all in one place.'
  },
  'Crypto': {
    up: 'The price can shoot up fast when a lot of people are excited and buying.',
    down: 'It can crash just as fast, especially if an exchange fails, a country bans it, or the hype dies down.',
    danger: 'You could lose almost all of it. No bank or government is going to refund you.',
    good: 'Can make big gains quickly.',
    bad: 'Super unpredictable, and there are lots of scams.'
  }
}

function riskNotes({ name, type, amount, years }) {
  const info = NOTES[type] || NOTES['Index fund']
  const label = name || type.toLowerCase()
  const yearWord = years === 1 ? 'year' : 'years'
  return [
    `${label}, $${Math.round(amount).toLocaleString('en-US')} for ${years} ${yearWord}:`,
    `What could push it up: ${info.up}`,
    `What could drag it down: ${info.down}`,
    `Things to watch out for: ${info.danger}`,
    `Good stuff: ${info.good}`,
    `Not so good: ${info.bad}`,
    'That is just general info though, not advice. Investments can go down as well as up, and you might get back less than you put in.'
  ].join('\n')
}

app.post('/api/notes', (req, res) => {
  const body = req.body || {}
  const name = String(body.name || '').trim().slice(0, 80)
  const type = typeof body.type === 'string' && NOTES[body.type] ? body.type : 'Index fund'
  const amountNum = Number(body.amount)
  const amount = Number.isFinite(amountNum) ? Math.min(Math.max(amountNum, 0), 1e12) : 0
  const yearsNum = Math.round(Number(body.years))
  const years = Number.isFinite(yearsNum) ? Math.min(Math.max(yearsNum, 1), 40) : 1

  res.json({ text: riskNotes({ name, type, amount, years }) })
})

const dist = path.join(ROOT, 'dist')
app.use(express.static(dist))

app.get('/', (req, res) => {
  const index = path.join(dist, 'index.html')
  if (!existsSync(index)) {
    return res
      .status(503)
      .type('text/plain')
      .send('The app has not been built yet. Run "npm run build" first, then start the server again.')
  }
  res.sendFile(index)
})

app.use((err, req, res, next) => {
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request body.' })
  }
  console.error(err)
  res.status(500).json({ error: 'Something went wrong.' })
})

const port = Number(process.env.PORT) || 3001
app.listen(port, () => console.log(`Money Map is running at http://localhost:${port}`))
