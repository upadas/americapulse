# AmericaPulse

[**Explore the U.S. economy dashboard**](https://americapulse.vercel.app/?utm_source=github&utm_medium=referral&utm_campaign=readme)

How does online spending compare with mall traffic? What do jobless claims tell us that planned layoffs cannot? AmericaPulse brings economic indicators, dated charts and original sources together in one free dashboard. No account is needed to explore it.

- [Retail and malls](https://americapulse.vercel.app/?utm_source=github&utm_medium=referral&utm_campaign=readme#retail) compares online sales, visit estimates and individual property disclosures.
- [Jobs and layoffs](https://americapulse.vercel.app/?utm_source=github&utm_medium=referral&utm_campaign=readme#labor) separates national labor data from employer notices.
- [Household finances](https://americapulse.vercel.app/?utm_source=github&utm_medium=referral&utm_campaign=readme#household) covers spending, income and debt.

Check the date and source on each chart. Coverage varies, and a published visit estimate is not a live count.

[Request a feature or critique a chart](https://americapulse.vercel.app/#contact) · [Browse public feedback](https://github.com/upadas/americapulse/issues)

## Run locally

Node.js 22+:
```sh
npm test
npm run check
npm run build
```

The static site is in `dist/`. Use `vercel dev` once the CLI is installed/authenticated to exercise the API. The pre-existing snapshot stays visibly dated December 26, 2026.

## Production setup (owner-controlled)

1. Create a private source repository and import it into a Vercel project (or use `npx vercel` from this folder). Never commit secrets.
2. Commercial/ad-supported use requires a suitable commercial Vercel plan; review the current plan terms and obtain owner approval before purchasing.
3. Provision Upstash Redis from Vercel Marketplace. Set production variables from `.env.example` in Vercel:
   - CRON_SECRET: at least 24 random characters; generate locally (32+ recommended).
   - FRED_API_KEY: application-specific key from https://fred.stlouisfed.org/docs/api/api_key.html
   - UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN: server-only credentials from the storage integration.
   - INGESTION_ENABLED=true only after source rights and integration review; false is the kill switch.
4. Deploy a preview and exercise GET /api/snapshot and authenticated GET /api/refresh. Confirm the snapshot was persisted and reloaded. Test missing credentials, invalid authorization, concurrent invocations, partial source failure and browser chart display before promoting. Do not return secrets in logs or save them to files.
5. Deploy to production with `npx vercel --prod`. The preconfigured legacy Cron Job calls /api/refresh daily at 15:00 UTC (9am CST / 10am CDT). Vercel automatically supplies CRON_SECRET as a Bearer credential to Cron invocations when configured. Consider migrating to the newer Schedules feature after verification. No persistent worker or model is required for these bounded jobs.
6. Verify project Cron status, production function logs and a manual refresh/readback. Add owner-only alerting for failed invocations or stale feeds. Verify fresh ingestion daily; this package does not claim remote jobs have run.

## Implemented

- Responsive editorial dashboard; historical charts, CSV export of initial observations and original source links.
- 15 explicitly allowlisted official-source FRED series (2005 onward where available). Current dates and units remain distinct. Missing data is not fabricated.
- BLS and Federal Reserve RSS headline/link collector; only trusted domains, text length caps, no article rewriting, no agent instructions accepted from feeds.
- Daily authenticated collector, validation and bounded series fetch concurrency, 120-second lock, atomic snapshot publication, revisions (last 500), failure preservation, no raw credentials in public endpoint, same-origin read-only data API.
- Daily change briefing uses verified source values, not a model's guesses.
- Draft privacy page and strict response headers. No active advertising or analytics.

## Remaining before monetized release

- Integration test actual FRED and Upstash credentials and deployed security headers; use provider terms/series-level rights review before publication. A public RSS feed is not blanket commercial republication permission. Mall index sample and property disclosures remain manually sourced; no individual mall feed has been obtained.
- Durable revision archive (current Redis stores current snapshot plus bounded revision records); migrate to Postgres/object storage for a complete permanent audit trail.
- Add licensed or explicitly authorized broader economic news providers, additional primary sources and editorial approval/guardrails for LLM-generated analysis. Currently source ingestion and briefing are deterministic; no LLM is called. No unsupervised model writes, browsing or external transactions.
- Generate crawlable public article/indicator routes, canonical URLs, sitemap, and keyword/SEO plan; currently dashboard and metadata only. Configure Search Console once domain verified. No auto-posting to social media, spam, traffic manipulation or fake clicks.
- Final privacy/contact policy, ad consent as required, publisher approval and ads.txt after receiving the correct publisher ID. Never create fake engagement. Confirm commercial rights and privacy before enabling an ad script or consent manager (update CSP allowlist intentionally).
- Add domain and commercial account. No Vercel account or paid subscription is created by this source package.
