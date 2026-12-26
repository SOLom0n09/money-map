# Money Map

A small web app I made for planning savings and seeing what investing could look like.

![Money Map screenshot](docs/screenshot.png)

## What it does

- You put in how much money you have, what comes in each month and what goes out. It tells you roughly how many months until you can afford whatever you're saving for.
- You can try an investment: savings account, index fund, single stock or crypto. It shows a bad, middle and good case. The yearly percentages are made up examples I picked to show the range, they are not real predictions.
- The "What are the risks?" button gives a short plain English list of what could go right and wrong.
- At the bottom there are recent business headlines from BBC and CNBC.

The numbers you type stay in your browser with localStorage. Nothing is sent anywhere except the request for the news.

## How to run it

You need Node.js 18 or newer.

On Windows, double click `run.bat`. The first time it installs the packages, builds the app and opens http://localhost:3001 in your browser. After that it starts faster.

Or from a terminal:

```
npm install
npm run build
npm start
```

Then open http://localhost:3001.

If you want to edit the code and see changes right away, use `npm run dev` and open http://localhost:5173. It sends `/api` requests to the server on port 3001.

No API keys or `.env` file needed. The news part needs internet.

## Files

```
money-map/
├── server.js          Express server: news feed proxy, risk notes, serves the built app
├── run.bat            Double click launcher for Windows
├── index.html         Vite HTML entry
├── vite.config.js     Vite config with the /api proxy
├── src/
│   ├── main.jsx       React entry
│   ├── App.jsx        Savings goal part
│   ├── Invest.jsx     Investment calculator and risk notes
│   ├── News.jsx       News list
│   ├── format.js      Small money and number helpers
│   └── style.css      Styles
├── docs/screenshot.png
└── .gitignore
```

## Notes

- The news comes from public BBC and CNBC RSS feeds and is cached for 5 minutes, so it needs internet.
- The server runs on port 3001. I haven't added a way to change it in the UI, but `PORT` env variable works if you need another one.
- Some headlines are older than today, that is just what the feeds return.

It's a learning project, not financial advice.
