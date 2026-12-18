# KRD HANDY PWA — UX prototype

**Status:** DEMO / TEST prototype. Not the production Telegram Mini App.  
**Source:** `src/`; generated publishable output: `docs/`.

## Purpose

This repository explores a mobile-first PWA / Telegram WebApp-style interface for KRD HANDY. It demonstrates order discovery, tabs, a response wizard and a read-only deal interaction using local test data.

It is deliberately isolated from the production bot and database. It does not create real orders, accept real applications, authorize users or execute financial operations.

## Product rules represented in the demo

- The initial product is a local-services marketplace.
- Demo records are test data and must be visibly labelled as DEMO / TEST.
- The intended business model is free request publication and a 10% commission after the executor accepts an order, according to the product decision record.
- No client-side payment authority is implemented.
- Telegram authentication in the prototype is not a production security boundary.

## Architecture

```
src/ ── scripts/build.py ──> docs/ ──> static hosting / browser
                              └──────> version.json
```

- `src/index.html`, `src/style.css`, `src/app.js` — PWA UI and local demo interactions.
- `src/manifest.webmanifest`, `src/sw.js`, `src/icon.svg` — installability and same-origin offline shell.
- `scripts/build.py` — generates the deployable `docs/` directory.
- `tests/test_pwa.py` — structural, accessibility and script checks.
- `qa/` — responsive QA captures.
- `docs/ARCHITECTURE.md` — detailed implementation and test record.

## Build and test

```bash
python3 scripts/build.py
python3 -m unittest discover -s tests -q
```

Edit `src/`, rebuild `docs/`, then run tests and browser interaction checks. Do not treat generated files as the canonical source.

## Production integration boundary

The production application lives in `glebulllek/krdhandy_bot`:

- Telegram bot: `bot.py`
- Mini App frontend: `miniapp/`
- Mini App API: `miniapp_api.py`

This PWA currently uses local demo data and has no live KRD API integration. Any future integration requires server-side Telegram `WebAppData` HMAC verification, authorization on the backend, real/test data separation, regression tests and an explicit deployment review. Never trust a client-side admin flag or payment state.

## Security

Do not add API tokens, bot credentials, personal data or payment credentials to this static frontend. Keep privileged actions and deal-state transitions on the trusted backend.
