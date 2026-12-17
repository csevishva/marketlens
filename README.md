# MarketLens

An interactive stock analytics dashboard by [Vishva S](https://github.com/csevishva). Explore how daily price movements compare with longer trends across eight Indian equities.

[Watch the recorded design reference](assets/MarketLens_HD.mp4)

![MarketLens recording showing the stock selector and moving averages](assets/preview.webp)

The video and image show the reference dashboard. This implementation recreates its interactions with deterministic synthetic data. All values are illustrative. There is no live market feed.

## Run locally

Open **index.html** in Chrome or Edge. No API key, npm installation or server required. Keep the CSS and JavaScript files alongside the HTML.

## Explore

- Select RELIANCE, TCS, INFY, HDFCBANK, ICICIBANK, SBIN, ITC or WIPRO.
- Switch between one, three and six months. Each month represents 21 simulated trading days.
- Hover, tap or use left and right arrow keys on either chart to inspect observations.
- Select a leaderboard entry to open the corresponding stock. Export the visible period as CSV for Excel or Power BI.

## Analytical method

The generator creates 190 weekday observations per ticker ending on 11 December 2026. Exchange holidays are not modeled. Daily returns are calculated from consecutive closes. Rolling arithmetic means include the current day and use the history preceding the visible window.

The trend label is bullish above both moving averages, bearish below both and sideways otherwise. The volume bars compare each close to its previous close. High and low are closing prices only. The leaderboard and current trend use the latest date across all windows. Sector mix is based on company counts.

The risk meter is a toy visualization of population standard deviation of daily percentage returns over the selected period. Sample thresholds are low below 1%, medium from 1% to under 2%, and high from 2%. These labels are descriptive, not predictions or trading recommendations.

## Project files

| File | Purpose |
|---|---|
| index.html | Dashboard structure |
| style.css | Responsive layout and styling |
| analytics.js | Synthetic data generator, metrics and CSV serialization |
| dashboard.js | SVG charts, stock selection, tooltips and download handling |
| tests/dashboard.test.js | Node unit and simulated DOM tests |
| assets/ | Reference recording and poster |

## Tests

With Node.js 20 or newer, run `node --test` in this folder. The tests cover indicators, all 24 combinations of ticker and period, CSV row counts and simulated dashboard interactions. They do not exercise a real browser.
