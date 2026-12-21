# Charaf Barou · Engineering portfolio

A bilingual Next.js App Router portfolio and private Supabase CMS. The public experience follows the supplied dark and light references: charcoal `#0D0F10` with cream `#FFECC7` accents, and warm off-white `#F7F4EE` with near-black `#161615` accents. The private admin retains its existing purple identity. Geist and JetBrains Mono are served locally.

## Start locally

Requires Node.js 24 and npm. No Supabase account is needed to preview the public portfolio.

```bash
npm ci
cp -n .env.example .env.local
npm run dev
```

Open `http://localhost:3000/en` or `/fr`. `/admin` redirects to the private login. Without Supabase credentials, sign-in is disabled and the contact form explicitly reports that email should be used instead. It never claims an unsaved message was delivered.

The supplied content is in `src/data/portfolio.json`. It is the bundled public fallback, not an administration mock database. No CV, portrait, screenshot, certification, repository link, deployment URL, completion status, or performance metric has been invented. Project cards show your uploaded screenshots; the project detail fallback is labeled concept art.

## Supabase setup

1. Create a free Supabase project.
2. Run all SQL files in `supabase/migrations` in filename order using the SQL Editor. Alternatively, link the project with the Supabase CLI and run `supabase db push`.
3. Run `supabase/seed.sql` once. It is idempotent by stable record IDs and will not overwrite edited records.
4. In Authentication settings, **disable new user sign-ups**. Use email/password authentication. Set the site URL to your local or deployed site.
5. In Authentication → Users, create your administrator account with a strong password. Copy its user UUID. Enroll it from the SQL Editor:

```sql
insert into public.administrators (user_id)
values ('REPLACE_WITH_YOUR_AUTH_USER_UUID');
```

There is no public registration or role-management endpoint. Do not put the UUID placeholder or a password into committed source. To revoke access, delete the corresponding administrator row. Authorization is checked against this table on every protected page and API operation.

6. Fill `.env.local`:

| Variable                               | Purpose                                                                     |
| -------------------------------------- | --------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Request origin: localhost in development, `https://www.charafbarou.dev` in production                |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project URL                                                        |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public publishable key (legacy anon keys also work)                         |
| `SUPABASE_SERVICE_ROLE_KEY`            | Server-only secret for contact persistence and authorized signed media URLs |
| `CONTACT_HASH_SECRET`                  | Random 32-byte secret; generate with `openssl rand -hex 32`                 |

Restart the app after changing variables. The service-role key is only imported from server-only modules and must never use a `NEXT_PUBLIC_` prefix.

## Content management

Visit `/admin/login`. The administration workspace includes:

- Real database counts for projects, publication states, featured projects, skills, and unread messages; Recharts displays project inventory, not fabricated visitor analytics.
- Projects: create/edit/delete, duplicate to a draft, publish/unpublish, feature/unfeature, reorder, manage categories and technology tags, private previews, bilingual Markdown case studies, covers, architecture diagrams, and reorderable galleries.
- Profile: identity, biography, contact links, portrait, career goals, availability, and internship dates.
- Skills, categories, technologies, experience, education, certifications, and social links: editable records with ordering and publication state.
- Media: drag-and-drop or multiple uploads, client-side image compression, previews, editable names and alternative text, search, copy URL, and deletion protection for referenced assets.
- Resumes: separate English/French PDF records, preview/download, replacement via the media picker, and one selected CV per language enforced transactionally.
- Inbox: search, read/unread, archive, delete, and reply through the administrator's email client. Reply links do not send email automatically.
- Settings: metadata, accent, default language, social image, and visible sections in the desired order.
- Database audit log of content mutations.

Forms support English and French fields. Empty translated fields fall back to English. Markdown is rendered using `react-markdown` without raw HTML support. Upload images and PDFs directly in each editor’s **Images & files** tab, or reuse an existing media-library file. Public content and administration share visual tokens; the dashboard controls are in English.

### Add your project screenshots or personal photo

1. Sign in at `/admin/login` with the account you created in Supabase Authentication.
2. Open **Projects**, then click the pencil beside your project.
3. Click **Add project screenshots & cover** or the **Images & files** tab.
4. Upload a **Cover image** for the project card. Upload multiple images into **Screenshot gallery** for its detail page. Add image descriptions; use the up/down buttons to reorder screenshots.
5. In **General**, enable **Published on the public portfolio**, then **Save changes**. The record and selected files become public. Leave Published off to keep new uploads private.

The same tab is available in **Profile** (your photo), **Experience** (company logo and photo/screenshot gallery), **Education** (institution logo), **Certifications** (certificate), **Website settings** (social preview), and **Resumes** (PDF). You can preview, replace, remove, or reuse images without leaving the editor. Removing an image from a record does not delete it from the library.

### Images and CVs

The migration creates a **private** `portfolio` Storage bucket. Browser uploads require both a valid administrator session and database authorization. JPEG, PNG, WebP and PDF signatures are checked on the server; SVG and HTML uploads are not accepted.

Uploads default to private metadata. Saving a published record (or your public profile/settings) publishes its selected files too. Saving a draft keeps newly uploaded files private. Existing public files stay public when reused in a draft. You can also publish files individually in Media library. File metadata/publication is saved before the content record; if that final save fails, uploaded files remain in Media library and files already published remain public. Public visitors can access only published media metadata. `/api/media/:id` verifies metadata visibility with the requesting session before generating a short-lived, 120-second signed storage URL. Signed URLs already issued remain valid until their expiration.

Images are resized to at most 2,000 pixels and compressed to WebP where this reduces size. Original uploads must be at most 10 MB and the final upload must be below 4 MB, keeping each request below Vercel's request body limit. Multi-file selections upload one file at a time. PDFs are not altered. Deletion is refused if a content record references the asset.

To replace a CV, edit its resume record, open **Images & files**, upload the new PDF, and save the published record. The old file can be removed after it is no longer referenced. Resume links appear only after a published active CV exists for the current language.

## Architecture and security

```text
src/app/[locale]          Public server-rendered English/French routes
src/app/admin             Server-authorized CMS and authentication
src/app/api/admin         Authenticated, same-origin mutations and uploads
src/app/api/contact       Validated public contact endpoint
src/app/api/media          Metadata-authorized signed storage URLs
src/components            Public interactions and shared shadcn-style primitives
src/components/admin      CMS screens and record editor
src/lib                   Validation, data access, translations, Supabase clients
src/data/portfolio.json   Persistent bundled public snapshot
supabase/migrations       Tables, RLS, storage, contact quota, audit and relation triggers
supabase/seed.sql          Owner-supplied professional content
```

- Supabase server-side cookies are refreshed in `src/proxy.ts`. Protected pages and API handlers independently verify the current user and allowlist membership. Frontend redirects are not the authorization boundary.
- RLS restricts public reads to published content. Drafts, inbox messages and audit entries are private. Authenticated users who are not administrators cannot edit content or grant themselves access.
- Project/technology relations, category references, and screenshot records are synchronized in the same database transaction as a project save.
- Contact validation runs on the server. A hidden honeypot and minimum form interaction time deter simple bots. A PostgreSQL function atomically permits at most five messages per hashed IP per hour. Public roles cannot invoke that function or directly insert messages.
- Vercel's trusted `x-vercel-forwarded-for` header supplies the address. Non-Vercel hosting uses one conservative shared quota unless you adapt the trusted proxy logic. Raw IP addresses are not stored. Old quota buckets are deleted during real submissions; no keepalive traffic or background jobs are used.
- Admin mutations verify the request Origin. React escaping, safe-link checks, non-HTML Markdown, upload restrictions, and security response headers provide additional boundaries.
- Authentication throttling is handled by Supabase Auth. Enable its available CAPTCHA protections if your deployment receives abuse. The app has no mandatory paid API or email provider.

The schema combines relational IDs, joins and constraints with typed JSONB content for optional, bilingual editorial fields. All content writes are schema validated at the API boundary. Do not use the service role as the browser key.

## Public snapshot and availability

Successful public reads are retained in the Next.js Data Cache (`published-portfolio-v1`). Saving content expires the `portfolio` tag so the next public visit regenerates with the saved content. Public English/French pages and existing project details are pre-rendered and cached; normal visits do not repeat database reads or server rendering. They refresh at most hourly unless a CMS save invalidates them sooner. Metadata and page reads are deduplicated per render. Failed database refreshes throw rather than overwrite the cached data.

The committed `src/data/portfolio.json` is used when Supabase is unconfigured or `PORTFOLIO_DATA_SOURCE=snapshot` is explicitly selected for offline development/CI. A configured live database failure does not switch to old snapshot content. To update the offline snapshot:

```bash
npm run snapshot
# Review and commit src/data/portfolio.json, then redeploy.
```

The export uses the public key and published rows only, and replaces the file atomically after every query succeeds. Live published content refreshes automatically after CMS saves; updating the bundled fallback requires this export and deployment. The fallback contains text and asset references, not copies of remote Storage files. Previously unseen remote assets need Supabase to be available. A database outage during a cold cache/build now fails visibly; warm ISR deployments can retain the most recent successful cached public version.

## Local speed and rendering

`npm run dev` compiles routes as you first open them and is intended for editing. On this machine, compilation is noticeably slower than serving the completed application. For normal local use or a realistic speed check:

```bash
npm run build
npm start
```

Stop the dev server first if it occupies port 3000. Rebuild after code changes. CMS content changes do not require a rebuild.

Public sections render visibly in the initial HTML, even with JavaScript disabled. Scroll effects animate only a small movement; they never hide entire sections while waiting for hydration. The terminal loads when opened, its typing timer stops on completion or closing, and reduced-motion preferences disable decorative movement. Locale-specific root layouts preserve the correct HTML language without forcing every public route into request-time rendering. Every section has its own full-width space and follows the configured order; Projects and Skills are never combined. Project cards show clearly labeled concept illustrations until you upload real screenshots. The hero presents your portrait, software developer identity, education, availability and contact links.

## Deploy on Vercel Hobby

1. Push this repository to GitHub.
2. Import it into Vercel using the Next.js framework preset. Select Node.js 24.
3. Set all environment variables above for the intended environment. Set production `NEXT_PUBLIC_SITE_URL` to `https://www.charafbarou.dev`; redeploy after correcting it. Canonical URLs always use this production domain.
4. Use the standard `npm run build` command and the default Next.js output. No dedicated backend is needed.
5. Update Supabase Authentication's site URL and allowed redirects to the deployment origin. Keep public sign-ups disabled.
6. Sign in at `/admin/login`, verify the seeded content, and send a real test message before sharing the portfolio.

No domain purchase is necessary. Avoid committing `.env.local`, service-role keys, generated test credentials, or private messages. The repository includes `.env.example` only.

## Verification

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

Unit tests cover contact validation, unsafe URLs, content integrity and file signatures. Integration tests execute the actual migrations and seed in PGlite (real PostgreSQL) with a small fixture representing Supabase's `auth` and `storage` schemas, then test anonymous access, non-admin denial, administrator edits, audit logging, Storage RLS and contact throttling. The optional pgcrypto extension is omitted in that fixture because core PostgreSQL already supplies `gen_random_uuid`.

Playwright tests cover desktop/mobile layout, French navigation, project filtering and details, the command palette, terminal, architecture interaction, form validation and protected-route behavior. They use an installed Google Chrome by default; run `npx playwright install chrome` if needed. The test web server uses the production build. GitHub Actions runs these checks on pushes and pull requests.

Live Supabase credentials are still required to validate provider-specific authentication, real Storage uploads, and the complete deployed CMS flow. Passing the local PostgreSQL fixture does not substitute for a smoke test against your configured Supabase project.

## Accessibility and performance

Semantic sections, form labels, visible focus states, a skip link, keyboard-operable Radix dialogs, native expandable details, responsive layouts, image dimensions, and reduced-motion support are included. Fonts are self-hosted. Metadata, canonical URLs, alternate-language links, JSON-LD, a generated social card, sitemap and robots rules are provided; admin routes are marked noindex. Dynamic asset authorization means managed images use their real browser URLs without a shared Next image cache that could accidentally retain private images.

No Lighthouse score is claimed without a measured deployment audit. The public design follows the supplied charcoal and cream screenshots; the admin retains its previous visual identity.

## Local uploads and the request address

Uploads and saves validate the browser Origin against the actual request Host (including its port), the request URL, or the explicitly configured `NEXT_PUBLIC_SITE_URL`. This handles Next.js listening on `0.0.0.0` while you browse `localhost` or `127.0.0.1`. Unknown origins and cross-site requests remain blocked; forwarded-host headers are not trusted. Behind a reverse proxy that rewrites Host, set `NEXT_PUBLIC_SITE_URL` to your public HTTPS origin. Rebuild/restart after code or environment changes. No database migration is needed for this fix.

Project screenshots replace the corresponding illustrative cover; gallery images remain available on the project detail page. The hero uses the supplied portrait, with future dashboard portrait uploads taking precedence.

### Public portfolio design (December 2026)

The public English/French portfolio and project detail pages use the supplied charcoal/cream references: fixed side navigation, a compact section dock, a personal portrait, and consistent cards. Public-only styles live in `src/app/public-portfolio.css`; admin styles and forms are unchanged. Theme selection persists between visits. The mobile menu includes all sections, theme controls, and keyboard-search navigation (`Ctrl/Cmd K`). If no published CV exists, the CV section offers an email request rather than a broken download.

The supplied portrait is at `public/images/charaf-barou-portrait.png`. A published profile portrait from the dashboard takes precedence, so future photo updates remain possible. Existing project covers, galleries, content, and ordering are preserved.

### Real visitor counts

The top bar counts distinct browsers since tracking starts, not concurrent users or a guaranteed count of individual people. An anonymous random browser ID is kept in localStorage; the server stores only its SHA-256 hash. Refreshing, switching languages, and opening project pages do not increment the same browser again. Clearing browser storage or using another browser counts again. No IP address, email, or browsing history is saved. If browser storage is blocked, the total is read without adding a new visitor. Known crawler user agents are not counted. This lightweight counter is not fraud-resistant analytics.

- **Local use:** starts automatically with SQLite in `.data/visitors.sqlite`, which is excluded from Git. Counts survive restarts. No Supabase setup is needed for local visitor counts.
- **Hosted use with Supabase:** run `supabase/migrations/202612140001_visitors.sql` once in your Supabase SQL Editor. Set `VISITOR_STORAGE=supabase` and your real `NEXT_PUBLIC_SITE_URL`. Existing server-side Supabase credentials are used; no browser database write permissions are added. Vercel/Netlify automatically select Supabase.
- **Single self-hosted Node server:** optionally use `VISITOR_STORAGE=local` and `VISITOR_DB_PATH` pointing to persistent disk. Do not use this mode on ephemeral or multiple-instance hosting.
- Local and hosted counts are separate. If the database is unavailable or its migration is missing, the top bar shows `—` rather than an invented count. Counter requests run after hydration and do not block the portfolio.

The migration adds a separate statistics table and restricted server-only function. It does not change portfolio content, admin access, or existing tables.

### English and French CV downloads

The public CV section displays separate English and French downloads. **Admin → Resumes** has two independent PDF upload cards. Choose a file in the matching language card, enable its public download checkbox, and click **Save English CV** or **Save French CV**. Each card keeps its own file, visibility, and save status; replacing one version leaves the other unchanged. Missing published versions show “Coming soon”. Uploaded PDFs download through the existing protected media route.

## Production SEO, CI and search-console setup

See [production-readiness.md](docs/production-readiness.md) for the audit, implemented changes, verification results and exact Google/Bing, Vercel and Supabase account steps. The CI workflow covers both `dev` and `main`; preview deployments are excluded from indexing.

### Fixing a visitor API 503

If `/api/visitors` reports `VISITOR_SETUP_REQUIRED`, check that the visitor table and RPC exist. The December 21 diagnosis found both absent in the hosted project (`PGRST205` / `PGRST202`).

1. Open your Supabase project → **SQL Editor** → **New query**.
2. Paste the complete contents of `supabase/migrations/202612210001_repair_visitor_counter.sql` and run it. This creates missing objects, retains any existing counts, preserves private access and reloads the API schema cache. It is safe to run again.
3. Confirm Vercel has `NEXT_PUBLIC_SUPABASE_URL` and the server-only `SUPABASE_SERVICE_ROLE_KEY`; use `VISITOR_STORAGE=supabase` on hosting. Redeploy only if environment variables or application code changed.
4. Refresh the portfolio. `/api/visitors` should return a numeric count; refreshing the same browser must not add another visitor. An empty counter correctly starts at zero until the first browser visit. Earlier failed visits cannot be reconstructed.

Apply the SQL to the same Supabase project configured in Vercel. Pushing code alone does not run database migrations. Do not create a public insert/read policy for this table or expose the service-role key.
