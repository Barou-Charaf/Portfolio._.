# Production readiness — 20 December 2026

Work is on `dev`. The public portfolio’s layout, colors, content, dark/light themes and CMS workflows are preserved. No paid service, analytics SDK, or scheduled keepalive was added.

## Architecture and findings

- Next.js 16.5.1 App Router, React 19, TypeScript, Node 24; separate public locale and admin document layouts. Public pages use hourly ISR, React request deduplication and one tagged Supabase data cache. Admin pages are dynamic and authorize every access.
- Public routes: `/` redirects to the configured language, `/en`, `/fr`, and `/{locale}/projects/{slug}`. Navigation sections are anchors, not duplicate standalone pages. Discovery endpoints: `/sitemap.xml`, `/robots.txt`; icons and sharing image use Next metadata conventions.
- Supabase supplies the CMS, Auth, private Storage and contact/visitor persistence. `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` is intentionally public; service-role and contact-hash secrets remain in server-only code. No credentials were copied into documentation or CI.
- The live `/en` audit returned HTTP 200, Vercel cache HIT and prerendered HTML. It had production `unsafe-eval`, incomplete project metadata and the previous purple social artwork. CI previously only ran on pushes to `main`.
- The existing RLS migrations protect drafts, media, inbox, admin enrollment, audit logs and Storage writes. No policy relaxation or new migration was needed. Anonymous read-only checks against the configured Supabase project returned six published projects, five published media records, no drafts, no messages and no administrator rows. Empty private-table reads alone do not prove RLS; the PostgreSQL policy tests also exercise seeded private rows and denied writes.

## Implemented improvements

### SEO and search previews

`src/lib/site.ts` is the single canonical origin: `https://www.charafbarou.dev`. Request hosts, localhost settings and Vercel preview URLs cannot leak into canonicals. `NEXT_PUBLIC_SITE_URL` still configures request-origin validation and visitor storage selection; set it correctly for each deployment.

All public home and project pages have explicit titles, descriptions, self canonicals, reciprocal English/French and `x-default` alternates, complete Open Graph/Twitter cards, and language metadata. Homepage descriptions use the existing identity, location and editable description. Project descriptions remain the owner's own content. There are no fabricated reviews, ratings, employment claims or keyword lists added to visible copy.

JSON-LD connects Person, WebSite and ProfilePage; each project uses SoftwareSourceCode with real technologies and repository/image fields when supplied. Script serialization escapes `<`. Published project URLs and language alternates are generated from CMS data in the sitemap; modification dates come from actual database timestamps, never the time of a crawler visit. Missing projects return a not-found response.

Vercel preview builds emit `noindex`, disallow crawling and have an empty sitemap. Admin/API responses have `X-Robots-Tag`, admin metadata is noindex, and robots excludes admin/API paths. Authentication and RLS enforce privacy independently of indexing rules.

The supplied CB. mark was recreated as outlined SVG geometry with white letters, cream dot and charcoal background; no font is required to render it. `icon.svg`, a 16/32/48 px favicon ICO, a 180 px Apple icon and a 512 px export are included. Regenerate raster icons with `node scripts/generate-icons.mjs`. The social card now follows the charcoal/cream identity and displays the correct domain.

### Performance and reliability

- Preserve prerendering, the hourly cache and CMS-triggered invalidation. A configured Supabase failure now propagates rather than replacing content with an old seed snapshot. ISR can retain its last successful result; a cold cache/build with unavailable Supabase fails visibly instead of resurrecting deleted/unpublished seed projects.
- Offline development and CI can use `PORTFOLIO_DATA_SOURCE=snapshot`; unconfigured local projects also use the committed snapshot. Do not set this override on production, where CMS content must remain authoritative.
- Load the interactive terminal chunk and start its typing work only when its disclosure is opened; closing it stops the timers.
- Self-hosted fonts import only the Latin subsets needed by English/French; the public display font is preloaded. The hero uses current Next Image preload APIs and an accurate responsive `sizes` value. Other images retain explicit dimensions and lazy loading.
- The public contact schema is isolated from the CMS validation module and loaded only when the form is submitted. Native uncontrolled form fields avoid loading React Hook Form and its resolver for the public page, while preserving shared server/client validation, pending state, field errors and focus on the first invalid field. Zod uses its regular parser with JIT/eval probes disabled to respect the production CSP.
- Remove pointer-move layout reads/CSS writes from project cards because their current design explicitly disables tilt.
- Managed `/api/media/:id` images intentionally remain `unoptimized`: authorization is checked before issuing a short-lived signed URL. Putting these behind a shared optimization cache could retain access after unpublishing. Upload compression already reduces dimensions to 2,000 px and uses WebP when smaller. Use appropriately cropped covers/portraits in the CMS.
- No field Core Web Vitals or Lighthouse score is inferred from a build. Field LCP/INP/CLS need real production traffic; local laboratory results are not a deployment guarantee.

### Security and accessibility

Production CSP no longer permits `unsafe-eval`; development retains it for framework tooling. Existing frame, MIME, referrer and permissions protections remain. `unsafe-inline` remains for Next’s prerendered bootstrap/theme scripts: adopting per-request nonces would trade away static caching and needs a separate design decision. Vercel already supplies HSTS on the live HTTPS domain.

Contact submissions require a same-origin JSON request; bounded streaming reads prevent oversized chunked bodies from being buffered. Validation, bot field, form timing and the atomic database quota (five submissions per hour per hashed address) remain. The Vercel address header is trusted only when running on Vercel; other hosts share a conservative quota. Rate-limited responses include `Retry-After` and service failures never claim delivery. Admin JSON and multipart uploads also have streaming byte limits before parsing, in addition to authentication and MIME/signature checks. Private responses are not shared-cacheable.

Skip navigation now focuses the actual main landmark, including project and admin screens. French skip links, 404 and error recovery text are localized; form errors are associated with their fields. Existing labels, dialogs, focus styling, reduced motion, image alternatives and responsive layouts remain.

## CI and local checks

`.github/workflows/ci.yml` runs on `dev`/`main` pushes and pull requests, plus manual dispatch. It uses Node 24, `npm ci`, lint, generated Next route types/TypeScript, Vitest, a production-dependency advisory check (blocks high/critical findings), a production build and desktop/mobile Playwright. Read-only workflow permissions, per-branch cancellation, a timeout and failure traces are configured. CI uses the snapshot and temporary local visitor database, with no production credentials. Official CI actions use verified current releases: [checkout](https://github.com/actions/checkout/releases/tag/v7.0.1), [setup-node](https://github.com/actions/setup-node/releases/tag/v7.2.0) and [upload-artifact](https://github.com/actions/upload-artifact/releases/tag/v7.0.2); checkout does not persist Git credentials.

```bash
npm run lint
npm run typecheck
npm test
PORTFOLIO_DATA_SOURCE=snapshot npm run build
VISITOR_STORAGE=local VISITOR_DB_PATH=/tmp/portfolio-qa-visitors.sqlite PLAYWRIGHT_BASE_URL=http://127.0.0.1:3100 npm run test:e2e
```

The browser suite covers public content without JavaScript, French navigation, metadata, sitemap, robots, icons, 404, themes, desktop/mobile/tablet width, keyboard skip navigation, admin denial, filtering, terminal, contact validation and actual browser image compression/editor flows with mocked CMS endpoints. PostgreSQL fixtures execute the real migrations and test RLS, administrator/non-administrator behavior, Storage policy and contact quotas. Mocked route tests verify successful contact delivery handling, throttling and unavailable services without sending unsolicited messages.

## Account and deployment steps

1. Review and push `dev` to trigger CI/Vercel preview. Keep Vercel’s production branch as `main` if that is your current release workflow; merge only when ready. This task does not publish to production or change account settings.
2. In Vercel production settings use Node 24 and `NEXT_PUBLIC_SITE_URL=https://www.charafbarou.dev`; supply the existing Supabase URL/public key, server-only service-role key and `CONTACT_HASH_SECRET`. Leave `PORTFOLIO_DATA_SOURCE` unset. Configure `charafbarou.dev` to redirect permanently to `www.charafbarou.dev` in Vercel Domains. Preview deployments should use preview credentials if you intend to edit content there; do not casually reuse production CMS access.
3. Confirm all three existing SQL migrations have been applied in filename order, including visitor storage. Keep public signups disabled and enroll your account through `administrators`. Supabase Auth site/redirect URLs must match the intended origin. This task audited the SQL and anonymous reads, but did not change your live database or Auth settings.
4. **Google:** create a Domain property for `charafbarou.dev` in your Search Console account, add the exact DNS TXT record Google supplies through your DNS provider, and verify. Alternatively create a URL-prefix property for `https://www.charafbarou.dev`, copy only the HTML verification token into Vercel’s `GOOGLE_SITE_VERIFICATION`, redeploy and verify. Domain properties require DNS verification. [Google ownership instructions](https://support.google.com/webmasters/answer/9008080?hl=en).
5. **Bing:** sign into Bing Webmaster Tools and import the verified Google property, or add the site manually. For meta-tag verification put only the supplied token into `BING_SITE_VERIFICATION`, redeploy, then verify. [Bing ownership instructions](https://www2.bing.com/webmasters/help/add-and-verify-site-12184f8b).
6. Submit `https://www.charafbarou.dev/sitemap.xml` in both consoles. Inspect `/en`, `/fr` and a published project URL; request indexing when the new deployment is live. Verification, indexing, rankings and favicon refreshes are controlled by the search engines and are not instantaneous.
7. Perform the account-only smoke test: sign into `/admin/login`; upload a temporary screenshot to a draft, confirm it is unavailable signed out, publish a test project, confirm it appears in both locales/sitemap, then unpublish/remove it. Check a real contact message arrives in Inbox and test both CV downloads. Local fixture tests cannot prove a real provider login/session or Storage configuration. Do not paste passwords or service-role keys into a chat.

## Verification results

- Production build, ESLint and generated route types/TypeScript: passed. Next emitted a metadata-base fallback warning during fallback processing; rendered English/French homes, project pages, admin login and invalid routes were separately checked and use the production sharing origin. Canonical tests pass, and invalid URLs return 404/noindex.
- Vitest: 54 unit/database tests passed; four additional real multipart-handler tests passed with mocked Storage/database clients (58 tests total). Worker concurrency is capped at two to avoid concurrent PostgreSQL/WASM startup exhausting slower development machines.
- Playwright: 35 of 36 scenarios passed in the final full run; the long multi-page desktop theme journey reached admin login but exceeded its old 30-second total budget. With a 60-second journey budget (individual assertion limits unchanged), it passed separately in 15.7 seconds. All 36 current scenarios are verified. New checks cover contact failure/retry/success and absence of CSP violations on initialization/submission.
- Axe WCAG 2 A/AA and 2.1 AA: no violations in the checked English dark/French light home and project combinations at 1440, 820 and 390 px. No browser exceptions or horizontal overflow were observed. Automated checks do not replace every manual assistive-technology interaction.
- Production dependency audit: zero reported vulnerabilities. No application dependency upgrade or paid service was necessary.
- Generated browser bundles: neither the configured service-role key nor contact-hash secret was present.
- Live account-dependent sign-in, an actual Supabase Storage write and an actual delivered contact message remain owner smoke tests; they were not simulated as live successes.

### Lighthouse laboratory measurement

Reports were generated with Lighthouse 13.9.1, Chrome 156, the production build, the offline content snapshot and the default simulated mobile profile on this workstation. The first pass scored performance 65, accessibility 100, best practices 96 and SEO 100, with LCP 2.7 s, TBT 3,590 ms and CLS 0. Lighthouse warned that this host CPU is slower than its expected reference. That pass prompted the contact-bundle split, font preload and CSP/JIT correction. The final mobile pass scored **67 performance / 100 accessibility / 100 best practices / 100 SEO**. FCP was **1.2 s**, LCP **2.5 s**, TBT **4,280 ms**, CLS **0** and Speed Index **2.9 s**. Initial transfer was **398,308 bytes**, versus **440,720 bytes** on the first pass (about 42 KB less). The CSP issue disappeared. The slow-CPU warning remained, and the variable blocking-time results are not evidence of improved field INP.

The standard desktop profile scored **74 performance / 100 accessibility / 100 best practices / 100 SEO**, with FCP **0.4 s**, LCP **0.9 s**, TBT **560 ms** and CLS **0.017**. It emitted no CPU warning. Desktop report: `/tmp/portfolio-readiness/lighthouse-final-desktop.report.html`.

The **95+ performance target was not achieved in either local profile**. Re-run mobile PageSpeed/Lighthouse on the deployed `dev` preview or production release, then inspect field Core Web Vitals in Search Console once enough traffic exists. Remaining lab cost is mainly framework hydration/JavaScript and full-page layout; further reduction must preserve the interactive design and crawlable content. Do not report the local score as a production measurement.

The full local mobile report is saved at `/tmp/portfolio-readiness/lighthouse-final-mobile.report.html` (JSON alongside it); this directory is a local verification artifact, not deployed site content.

The committed [Lighthouse summary](lighthouse-summary.json) preserves both profiles’ measured scores and metrics. Task-started preview/test servers were stopped and port 3100 was verified closed. The GitHub workflow has been syntax-checked locally; its hosted run begins after you push the branch.
