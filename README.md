# 🛍️ FridayFinds — Real Black Friday & Cyber Monday Deals 2026

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/jmjuve/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/jmjuve/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

An original Black Friday deal finder for the [make.fun black-friday-deal-finder-01 bounty](https://make.fun/bounty/black-friday-deal-finder-01).

**26 real deals, checked on Friday 27 November 2026.** Every deal was read from a store or a deals source that names the store — Amazon, Best Buy, Walmart and Target — with its sale price, usual price, store link, check time and source. Nothing was invented.

## The site

- **All deals** — 26 deals across Audio, Laptops, TVs, Gaming, Kitchen, Home, Toys, Fashion, Beauty, Wearables and Tech, with a board summary (deal count, real-deal count, average discount, biggest saving).
- **Search + filters that work** — full-text search, category, store and minimum-discount filters, a "Real deals only" toggle, and five sorts (biggest % off, biggest $ saving, lowest/highest price, name).
- **"Is it really a deal?" signal** — every card carries an honest verdict computed from its two prices: REAL DEAL (40%+ off), STRONG (25–39%), GOOD (15–24%) or ROUTINE (under 15%), with an evidence note saying what backs it.
- **Deal pages** — each deal has its own page with the full facts, the verdict's reasoning, the source it was read in, and more deals in the same category.
- **Best of the board** — the eight deepest cuts, ranked by discount.
- **How we check** — the method: read the price, show both prices, score honestly, stamp the check time, flag the traps.

## The headline deals

- Beats Studio Pro — Walmart, $99 (was $299, 67% off)
- Dyson V9 Motorbar — Amazon, $269.95 (was $599.99, 55% off)
- TCL 65-inch 4K Fire TV — Best Buy, $229.99 (was $469.99, 51% off)
- HP OmniBook 5 OLED laptop — Best Buy, $449.99 (was $799.99, 44% off)
- AirPods Pro 3 — Target, $149.99 (was $249.99, 40% off)
- Nintendo Switch 2 bundle — Walmart, $499.99 (was $549.99, 9% off) — honestly flagged ROUTINE, not a bargain.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

The site is static files under `app/` with no build step and no network request: it runs in a desktop browser and on a phone from its own files. `main.ts` (Node 22) copies `app/` and `screenshots/` to `/output` and writes `dossier.json`.
