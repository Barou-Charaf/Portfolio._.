# Charaf Barou — Software Engineering Portfolio

A bilingual personal portfolio built with **Next.js, TypeScript, and Supabase**. It presents my projects, experience, education, and technical skills, with a private administration dashboard for managing content and media.

**[Explore the portfolio](https://www.charafbarou.dev)** · [English](https://www.charafbarou.dev/en) · [Français](https://www.charafbarou.dev/fr)

The public interface combines charcoal and cream themes, responsive navigation, project case studies, and interactive technical components. The CMS keeps publishing, screenshots, translations, and CV updates in one place.

## Features

### Public portfolio

- **English and French content**, with localized navigation, project pages, and CV downloads.
- **Dark and light themes**, responsive layouts, and persistent theme preferences.
- **Project exploration** with filtering, screenshots, technology tags, Markdown case studies, and architecture diagrams.
- **Profile and career sections** for experience, education, skills, certifications, availability, and contact details.
- **Interactive tools**, including a command palette and an on-demand developer terminal.
- **Contact form** with validation, spam deterrents, and server-side rate limiting.
- **Visitor counter** that tracks distinct browsers rather than concurrent users.
- **Search metadata** through the Next.js Metadata API: localized descriptions, canonical URLs, hreflang, social previews, JSON-LD, sitemap, and robots rules.
- **Accessibility features** including keyboard navigation, visible focus states, a skip link, image alternatives, and reduced-motion support.

### Private administration

- Create, edit, reorder, publish, and unpublish portfolio content.
- Manage project covers, screenshot galleries, architecture images, and profile photos.
- Upload and select separate English and French CVs.
- Organize a reusable media library with alternative text and publication controls.
- Read and manage contact messages in an inbox.
- Update bilingual content and site settings, with a database audit log of changes.

## Technology stack

| Area                     | Technologies                                                       |
| ------------------------ | ------------------------------------------------------------------ |
| Application              | Next.js 16 App Router, React 19, TypeScript                        |
| Styling and interactions | Tailwind CSS 4, Radix UI, Motion, Lucide icons                     |
| Backend                  | Supabase PostgreSQL, Auth, and Storage                             |
| Validation and forms     | Zod, React Hook Form                                               |
| Content                  | Bilingual database records, Markdown, bundled public JSON snapshot |
| Testing                  | Vitest, PGlite PostgreSQL fixtures, Playwright                     |
| Deployment and CI        | Vercel, GitHub Actions                                             |

Geist and JetBrains Mono fonts are served locally. Node.js **24** is required.

## Run locally

A Supabase account is **not required** to explore the public portfolio using its bundled content.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

If `.env.local` already exists, keep it rather than overwriting it. Open [localhost:3000/en](http://localhost:3000/en) or [localhost:3000/fr](http://localhost:3000/fr).

Without Supabase configuration, public pages use [`src/data/portfolio.json`](src/data/portfolio.json). Admin sign-in and contact-message persistence require a configured backend. The contact form reports when delivery is unavailable; remote media referenced by the snapshot may still require network access.

For a production preview:

```bash
npm run build
npm start
```

Stop the development server first if it is using port 3000. Development mode compiles routes on demand; use the production build when evaluating loading speed.

## Configure Supabase

Supabase provides the database, administrator authentication, private file storage, and contact/visitor persistence. It can be used while running the application locally as well as after deployment.

1. Create a Supabase project.
2. Run every SQL file in [`supabase/migrations`](supabase/migrations) in filename order through the SQL Editor. If using the Supabase CLI, link the project and run `supabase db push` instead.
3. Run [`supabase/seed.sql`](supabase/seed.sql) to load the portfolio's initial content. Stable record IDs make it repeatable without overwriting edited records.
4. Disable public sign-ups in Supabase Authentication. Enable email/password sign-in and configure the site URL and allowed redirects for your environment.
5. Create an administrator user in Supabase Authentication, copy its user ID, and enroll it through the SQL Editor:

```sql
insert into public.administrators (user_id)
values ('REPLACE_WITH_YOUR_AUTH_USER_UUID');
```

6. Fill in `.env.local` using the variables below, then restart the application.
7. Open `/admin/login` and sign in with the account you created.

**There are no default admin credentials.** Access requires both a valid Supabase session and membership in the `administrators` table. Removing that membership revokes admin access.

### Environment variables

Use [`.env.example`](.env.example) as the configuration template. Keep actual credentials in `.env.local` or your hosting provider's environment settings.

| Variable                               | Purpose                                                                                                           |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | Application origin, including the port locally; used for request-origin validation and visitor storage selection. |
| `NEXT_PUBLIC_SUPABASE_URL`             | Supabase project URL.                                                                                             |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase public publishable key; legacy anon keys are also supported.                                             |
| `SUPABASE_SERVICE_ROLE_KEY`            | **Server-only secret** used by contact, media, and visitor endpoints.                                             |
| `CONTACT_HASH_SECRET`                  | Server-only secret for contact rate-limit identifiers; generate with `openssl rand -hex 32`.                      |
| `GOOGLE_SITE_VERIFICATION`             | Optional public Google Search Console verification token.                                                         |
| `BING_SITE_VERIFICATION`               | Optional public Bing Webmaster Tools verification token.                                                          |
| `PORTFOLIO_DATA_SOURCE`                | Optional `snapshot` override for offline development and CI; leave unset for live CMS content.                    |
| `VISITOR_STORAGE`                      | Optional `supabase` or `local` override; hosting normally uses Supabase.                                          |
| `VISITOR_DB_PATH`                      | Optional persistent SQLite path for a single self-hosted Node server.                                             |

Never prefix server secrets with `NEXT_PUBLIC_`. The Supabase publishable key is intended for browser use; database access remains subject to Row Level Security.

Canonical URLs are intentionally fixed to `https://www.charafbarou.dev` in [`src/lib/site.ts`](src/lib/site.ts). When adapting the project for another identity, update that configuration and the associated branding, metadata, tests, and content. Changing `NEXT_PUBLIC_SITE_URL` alone does not change canonical URLs.

## Manage content and media

From `/admin`, select a content section and open its editor. English and French fields are editable separately; empty translated content fields fall back to English.

To add project images:

1. Open **Projects** and edit a project.
2. Open **Images & files** or **Add project screenshots & cover**.
3. Upload a cover and gallery images, add descriptions, and arrange their order.
4. Enable **Published on the public portfolio** and save when ready to publish.

The corresponding editors also support a profile portrait, experience images, education logos, certificates, and social preview images. **Resumes** provides independent English and French PDF upload controls.

Files are stored in a private Supabase bucket. New uploads start private; saving a published record publishes its selected files. Existing public files remain public when reused in a draft. Removing an image from a record does not delete it from the media library, and referenced files are protected from deletion.

Images support JPEG, PNG, and WebP. They are resized to a maximum of 2,000 pixels and compressed when appropriate. Original images must be at most 10 MB; the final uploaded file must be below 4 MB. PDFs are not altered. Media access is checked before a short-lived signed URL is issued.

Contact submissions appear in the admin inbox. Reply links open the administrator's email client; the app does not send replies automatically.

## Architecture

```text
src/
  app/[locale]/         Public English/French pages and project details
  app/admin/            Private CMS and login
  app/api/              Admin, contact, media, and visitor endpoints
  components/           Portfolio UI and shared components
  components/admin/     Dashboard and content editors
  lib/                  Data access, validation, SEO, translations, Supabase clients
  data/portfolio.json   Bundled published-content snapshot
supabase/
  migrations/           Schema, RLS, Storage policies, and database functions
  seed.sql              Initial portfolio content
scripts/                Snapshot export and asset utilities
tests/                  Unit, database, and browser tests
docs/                   Implementation audits and deployment notes
```

Public pages are prerendered and cached, with hourly revalidation and invalidation after CMS saves. Metadata and page data reads are deduplicated. A configured database failure does not silently replace live content with the bundled snapshot.

To refresh the snapshot from published Supabase content:

```bash
npm run snapshot
```

Review the exported JSON before committing it. The snapshot includes public text and asset references, not copies of remote Storage files.

### Access control and visitor counting

Admin pages and mutations check authentication and administrator membership on the server. Supabase RLS restricts public reads to published content and protects drafts, inbox messages, audit records, and private media. Mutations validate input and request origins; contact submissions use a database-enforced rate limit. Robots rules and `noindex` are separate from access control.

The visitor counter stores a hash of an anonymous browser ID. It does not store an IP address, email, or browsing history. Refreshing or changing language does not count the same stored browser ID again; clearing browser storage or using another browser can. This is a lightweight browser counter, not a measure of unique people or fraud-resistant analytics.

Local development uses SQLite under `.data/`, which is ignored by Git. Hosted deployments use Supabase; run all migrations before enabling the counter. Counts are separate between local and hosted storage. Unavailable counts appear as `—` rather than a fabricated value.

## Deployment

The application is designed for Vercel Hobby and Supabase Free without a required paid email or analytics service.

1. Import the repository into Vercel with the Next.js preset and Node.js 24.
2. Configure the environment variables for the target environment. Leave `PORTFOLIO_DATA_SOURCE` unset when using live CMS content.
3. Use `npm run build` and the default Next.js output settings.
4. Apply the Supabase migrations and configure Authentication URLs for the deployment origin.
5. Verify admin sign-in, a draft image upload, published content, both CV downloads, and a contact submission.

Vercel previews are excluded from indexing. Public pages use production canonical URLs. Search-console verification instructions and deployment details are in the [production readiness notes](docs/production-readiness.md); the [meta description audit](docs/meta-description-audit.md) records the English/French description checks.

### Troubleshooting

| Symptom                                          | Check                                                                                                                                                                                                                            |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin sign-in is unavailable or access is denied | Confirm Supabase environment variables, email/password authentication, and the user's `administrators` membership.                                                                                                               |
| Uploads or saves report `Invalid origin`         | Set `NEXT_PUBLIC_SITE_URL` to the exact browser origin, including the local port, then restart or redeploy.                                                                                                                      |
| Visitor API returns `VISITOR_SETUP_REQUIRED`     | Apply all migrations to the Supabase project used by the deployment, including the [visitor counter repair migration](supabase/migrations/202612210001_repair_visitor_counter.sql). It retains existing counts and can be rerun. |
| CMS changes do not appear publicly               | Confirm the record is published and `PORTFOLIO_DATA_SOURCE=snapshot` is not set on the deployment.                                                                                                                               |

Pushing application code does not automatically apply database migrations.

## Development and verification

```bash
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chrome
npm run test:e2e
```

Run these sequentially. Playwright starts a production preview, so build first and keep the configured test port available. To test without a live backend, use `PORTFOLIO_DATA_SOURCE=snapshot` for the build and test process.

- **Vitest** checks validation, metadata, content behavior, uploads, and API handling.
- **PGlite** executes database migrations against PostgreSQL fixtures to check policies and database behavior.
- **Playwright** covers public pages, translations, themes, responsive layouts, keyboard interactions, and protected-route behavior.
- **GitHub Actions** runs checks on pushes and pull requests to `dev` and `main`, using the public snapshot without production credentials.

Local fixtures and mocked endpoints do not replace a smoke test of real Supabase authentication, Storage, and the deployed CMS. See the dated audit documents for measured results and their limitations.

## Feedback and contributions

Bug reports and focused improvements are welcome through repository issues and pull requests. Include reproduction steps for bugs and screenshots for interface changes. Keep changes consistent with the bilingual content, accessibility, existing visual identity, and free-tier deployment approach.

This repository contains my personal portfolio content and branding. If adapting it for another portfolio, replace the identity, biography, projects, images, CVs, social links, and domain configuration with your own. Third-party font and icon notices remain alongside their assets.
