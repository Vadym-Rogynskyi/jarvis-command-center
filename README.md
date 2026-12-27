# J.A.R.V.I.S. Command Center

[Open the interactive dashboard](https://vadym-rogynskyi.github.io/jarvis-command-center/)

Drag the particle sphere to rotate it or choose one of the six orbiting controls. The command bar accepts ticker symbols and shortcuts. Press `/` to focus it or `?` on the toolbar to see the commands.

| Try | Result |
| --- | --- |
| `NVDA` | Inspect a price chart over 1, 5, 20, 60, or 100 sessions |
| `heatmap` | Compare equal-weight returns by sector within the 11-stock watchlist |
| `radar` | Compare volatility, drawdown and absolute daily price changes |
| `brief` | Hear a summary using browser speech synthesis |
| `note` or `event` | Add a local note or calendar entry |
| `pause` or `resume` | Control motion |

## Data and interpretation

- **Markets** uses [Yahoo Finance](https://finance.yahoo.com/) closing prices in USD. The bundled history contains 110 sessions through December 24, 2026. A refresh replaces prices only when every symbol returns a complete, matching set of dates. Browser restrictions can block automatic updates. Check the displayed price date and System tab before using the figures.
- **Risk radar** annualizes the sample standard deviation of 20 daily log returns using the square root of 252. Drawdown is the percentage below the highest of 21 closing prices. The colored bands are visual thresholds for historical measurements. No orders are placed.
- **Schedule** uses [NYSE hours](https://www.nyse.com/trade/hours-calendars) through 2027, selected [BLS releases](https://www.bls.gov/schedule/2027/01_sched_list.htm) and a [Federal Reserve meeting](https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm). Dates are Eastern time.
- **Signals and Research** link to dated US economic releases and original papers. [Hacker News via Algolia](https://hn.algolia.com/api) supplies community headlines. Weather for New York City comes from [Open-Meteo](https://open-meteo.com/).
- The app requests feed updates every 15 minutes while visible. Voice input is optional, depends on browser support and may use an online speech service. Notes and manual events stay in browser storage. Use System to export them and avoid entering sensitive information.

## Run locally

Serve this directory with `python3 -m http.server 8000` and open [localhost](http://localhost:8000/). No build step or API key is required. Run `node test.mjs` with Node.js 20 or newer to verify the static data, views and calculations.
