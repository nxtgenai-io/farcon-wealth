# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Marketing + planning-tools site for Farcon Wealth, an AMFI-registered mutual fund distributor (ARN 329006). Vite + React 19 + Tailwind v4 SPA, served in production by a Cloudflare Worker. Nothing in this repo deploys automatically — production stays on the existing Worker until the user explicitly publishes.

## Commands

```bash
npm install --legacy-peer-deps   # peer-dep flag is required
npm run dev        # tsx server.ts — Express + Vite middleware on :3000
npm run lint       # tsc --noEmit (the only lint/typecheck step)
npm test           # financial.test.ts + embedUrl.test.ts + scripts/test-routes-and-forms.ts
npm run build      # vite build, then scripts/prerender.ts
npm run og         # regenerate public/og/*.jpg (shells out to python3 scripts/og.py)
```

Tests are plain `tsx` scripts with hand-rolled `assert` (no test runner). Run one directly, e.g. `npx tsx src/lib/calculations/financial.test.ts`. `.github/workflows/ci.yml` runs lint, test and build on every PR. `scripts/verify-*.js` / `run-*-review.js` are manual screenshot audits (set `BROWSER_PATH` to a Chromium binary; defaults to Windows Edge) and aren't part of CI.

## Architecture

**Three runtimes share the same API modules.** `src/lib/api/` (`sheetLead.ts`, `liveNav.ts`, `market.ts`) is imported by:
- `server.ts` — Express dev/prod server (Vite middleware in dev, `dist/` static in prod),
- `worker/index.ts` — the Cloudflare Worker (production), which handles `/api/leads`, `/api/ai`, `/api/nav`, `/api/market` and otherwise falls through to `env.ASSETS`,
- `vite.config.ts` — a small plugin that serves `/api/nav` and `/api/market` via `ssrLoadModule`.

Change API behavior in `src/lib/api/`, not in a single host, and keep these modules free of Node- or Worker-only APIs.

**The AI assistant shares one set of guardrails.** `src/content/ai/assistant.ts` holds the system prompt, canned refusals (fund picks, guarantees, prompt injection), input limits, history cleanup and `withRiskLine`. Both hosts use it: the Worker calls Workers AI (`AI_MODEL`), and `server.ts` calls Gemini when `GEMINI_API_KEY` is set and otherwise returns the standard fallback. Change prompt or compliance behavior in `assistant.ts`, never in one host.

**Routing is hand-rolled, not react-router.** `src/App.tsx` keeps `currentPath` in state, uses `history.pushState` via a `navigate` prop passed down, and picks views with `if (currentPath === ...)` / `startsWith` branches. Most pages are `lazy()` imports. `RoutePath` lives in `src/types/index.ts`.

**SEO is centralized in `src/content/seo/meta.ts`.** `metaFor(path)` sets title/meta client-side; `seoEntries()` is the list of indexable routes that `scripts/prerender.ts` uses to write per-route `dist/<path>/index.html` (title, OG/Twitter tags, canonical, JSON-LD, an `<h1>`) and to regenerate `sitemap.xml` (both `dist/` and `public/`). `scripts/og.ts` uses the same list for OG images. A new route needs a branch in App.tsx **and** an entry in meta.ts. `NOINDEX=1` adds robots noindex (used for Worker previews).

**Content and business details are data, not markup.** Canonical business facts (ARN, phones, address, WhatsApp, emails, placeholder URLs left blank on purpose) live in `src/content/site/config.ts` (`FARCON_CONFIG`). Statutory and disclaimer text lives in `src/lib/compliance.ts` (`COMPLIANCE_REGISTRY`). Services, goals, blogs, FAQ and fund schemes are under `src/content/`. Use these sources; don't hardcode the strings in components. Blank config fields (`investorLoginUrl`, `founderVideoUrl`, `social.*`, `turnstileSiteKey`) hide their UI until filled in. Don't invent values for them.

**Leads pipeline.** Forms (Contact, Portfolio Review, Consultation modal) POST to `/api/leads` → `sanitiseLead` (validation, sheet-formula escaping) → rate limit (`allowLead`, KV if `LEADS_KV` is bound, else in-memory) → optional Turnstile → `forwardLead` to a Google Apps Script web app (`apps-script/leads-webhook.gs`) that appends to the "Farcon Leads" sheet. With `LEADS_WEBHOOK_URL` unset the API still accepts and returns `forwarded: false`. Sheet column order is documented in README.md. Changing the lead shape means updating `sheetLead.ts`, the Apps Script, and the README together.

**Styling**: Tailwind v4 via `@tailwindcss/vite` plus large hand-written stylesheets (`src/farcon.css`, `src/index.css`). App.tsx adds scroll-reveal classes (`rise`/`is-in`) to selectors inside `#main` through Intersection/Mutation observers.

**PWA**: `public/sw.js` is network-first for pages with an offline app-shell fallback. `public/manifest.webmanifest` makes the site installable.

## Constraints

- Secrets (`LEADS_WEBHOOK_URL`, `LEADS_SECRET`, `TURNSTILE_SECRET`) go in `.env` locally or `wrangler secret put`, never in `wrangler.toml`. The webhook URL is effectively a write credential.
- Market levels and NAVs shown on marketing pages are illustrative and must stay labelled that way. Never date-stamp sample data as live.
- Investor Login does not authenticate and must not collect or store passwords.
- `DISABLE_HMR=true` (AI Studio) turns off HMR and file watching. Leave that logic in `vite.config.ts` as it is.
