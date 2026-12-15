> App can be found here [gold.tarekragab.com](https://gold.tarekragab.com)

# Gold Calculator — حاسبة الذهب

A mobile-first gold calculator in Arabic and English. Egypt uses live prices from BTC's board; 23 other countries use the world gold price converted to their currency.

## Pages

Arabic lives at the root and English under `/en/`.

| Address          | What it does                                                        |
| ---------------- | ------------------------------------------------------------------- |
| `/`              | Homepage: today's price and what the app can do                     |
| `/calculator/`   | Value of a piece or weight, to buy and to sell                      |
| `/budget/`       | The ingots or pounds that give the most gold for an amount          |
| `/shop-price/`   | How far a shop's price is above the gold value                      |
| `/zakat/`        | Whether gold reaches the nisab, and the zakat due                   |
| `/guide/`, `/about/` | Help, and who made it                                           |
| `/calculator/sa/`, `ae`, `kw`, `qa` | The calculator for Saudi Arabia, UAE, Kuwait and Qatar |

## Tech stack

Next.js 15 (App Router, static export), TypeScript 5, React 18 and plain CSS. No UI library, CSS framework or state library.

## Project structure

```
src/
  app/
    (ar)/, (en)/en/        # The pages. Two root layouts, so each has its own <html lang dir>
    global-not-found.tsx   # The 404 page, in both languages
    globals.css            # All styles
    sitemap.ts
  components/
    RootShell.tsx          # <html>, and the script that runs before the first paint
    AppProvider.tsx        # Shared state: prices, country, theme, inputs, saved calculations
    Shell.tsx              # Header, footer and the phone's bottom bar
    RegionMenu.tsx         # Language, country and currency
    Home.tsx, ToolPage.tsx, ValueTool.tsx, BudgetTool.tsx, ShopTool.tsx, ZakatTool.tsx
    content.tsx            # Tool names and common questions
  lib/
    routes.ts              # Every address. Links, canonicals, hreflang and the sitemap come from here
    markets.ts             # Countries, currencies and time zones
    goldApi.ts             # Prices and the fallback between sources
    calculator.ts          # All the maths
    seo.ts, storage.ts, numbers.ts, localization.ts, seed.ts, types.ts
  data/prices.json         # The prices built into the pages (npm run prices)
public/
  sw.js                    # Offline support
  manifest.json, manifest-en.json, icons/, flags/
scripts/fetch-prices.mjs
```

To add a page, add it to `routes.ts`, `seo.ts`, both route folders and the list in `public/sw.js`.

## Getting started

Node.js 20 or later.

```bash
npm install
npm run dev         # http://localhost:3000
npm run type-check
npm test
npm run build       # static site in out/
npm run prices      # refresh src/data/prices.json
```

A push to `master` deploys to GitHub Pages. The same workflow also runs every 6 hours, so the prices in the HTML that search engines read stay recent.

## Where prices come from

| Country    | Source                                                                  |
| ---------- | ----------------------------------------------------------------------- |
| Egypt      | Bullion Trading Center (BTC). If it can't be reached, its last board for an hour, then the world price, labelled as an estimate |
| Elsewhere  | gold-api.com in USD, converted with open.er-api.com                     |

The browser fetches prices on arrival and every 5 minutes. If nothing answers, the last saved prices are shown with a notice.

Workmanship per gram falls as a piece gets heavier. From 5 g up it is worked out from BTC's ingots (the piece price, less its weight at the gram price) and slides between their weights. BTC lists nothing under 5 g, so 1 g and 2.5 g keep their usual ratio to the 5 g rate (`USUAL_24K` in `calculator.ts`). 21K starts from the gold pound and falls the same way; 18K is 2% of the gram price. People can type their own figure.

### BTC API endpoint

```
POST https://bulliontradingcenter.com/wp-admin/admin-ajax.php
Content-Type: application/x-www-form-urlencoded

action=btc_get_stock_ajax
```

**Response shape:**

```json
{
  "success": true,
  "data": {
    "obj": {
      "table": [
        { "id": 153, "formatted_name": "21K Gold", "ask": 5200, "bid": 5100 }
      ],
      "updated_date": "1 March 2026",
      "updated_time": "10:00 AM"
    }
  }
}
```

## Privacy

All data stays on the device. Calculation history and user preferences are stored in `localStorage` only. No analytics, no tracking.

## License

MIT. See [package.json](package.json) for details.

> This is developed and maintained by [Tarek Ragab](TarekRagab.com "Portfolio")

## Disclaimer

Prices shown are for reference only. Always verify with an official source before making any financial decisions.
