# ScaleJade website

The public site at https://www.scalejade.com, in English (`/`) and Indonesian (`/id`), with a password-protected editor at `/admin`.

## Run it

```bash
pnpm install
cp .env.example .env.local   # fill in what you need
pnpm dev
```

Checks: `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm test`, `pnpm build`.

## Where things live

| To change | Edit |
|---|---|
| Company name, office addresses, contact email, tagline, short description | `src/lib/company.ts` |
| The four figures under the homepage hero | `src/data/company-facts.ts`, with labels under `Home.facts` in the message catalogs. Projects and clients are founder-confirmed minimums, shown with a plus sign; capabilities and offices are counted from their lists |
| Service names, links and page copy, both languages | `src/data/services.ts` |
| All other page copy | `src/messages/en.json` and `src/messages/id.json` (same keys in both) |
| Privacy policy and terms | `src/data/legal.ts` |
| Client names and logos | `src/data/clients.json`: a client appears only when `cleared` is `true`. Only logos of cleared clients belong in `public/logos/` |
| Page titles in search results | `searchTitle` in `src/data/services.ts`; `meta_title` in the message catalogs |
| Homepage case study | `/admin`: "Featured on the home page". With none featured, the homepage leaves the section out |

## Projects: review before publication

"Published" is not enough. A project is public only when its review in `/admin/work` says that ScaleJade delivered it and that its scope, results, images and permission were checked (`src/data/publication.ts`). The client's name, logo and quote need a separate permission. Work from an earlier job and independent research are recorded as such and stay off the site. The same rule covers pages, the sitemap, `/llms.txt`, structured data and the public API. A content change through the API withdraws the review.

Run `supabase/upgrades/001-project-review.sql` before deploying a version that has this rule. Until a project is reviewed, its page returns 404. Nothing is deleted.

Uploaded images live in a public storage bucket. Hiding a project does not switch off the address of an image: delete the image to do that.

## Languages and search

Pages exist in both languages, except posts and papers (English only) and projects without a complete Indonesian text (`projects.translations`). An English-only page opened under `/id` shows the English text with a notice and names the English address as the original. The sitemap lists only the languages that exist, and only real content dates. Empty lists are `noindex` until they have something in them. `tests/seo.test.ts` checks these rules.

## Enquiry form

`/contact` shows the form only when `CRM_INTAKE_ENABLED` is `true` and `CRM_INTAKE_URL` and `CRM_INTAKE_TOKEN` are set on the server. Otherwise visitors see the email address and the Calendly scheduler. To switch the form off, set `CRM_INTAKE_ENABLED` to anything else and redeploy.

An enquiry goes to the CRM's restricted intake, `POST /api/v1/intake/website/` (`src/lib/enquiry/receiver.ts`), with a token that opens nothing else. The CRM decides the source, the owner and the records it creates. Visitors see the success message only after a valid receipt. Contents are never logged.

Links to `/contact` carry the intent, the service and the page they came from (`src/lib/contact-link.ts`). The visitor can change the first two.

Retries (`src/lib/enquiry/submit.ts`):

- Every retry of one form reuses one submission id, so the CRM records it once.
- When the result of an attempt is unknown, the next send replays that exact attempt first. If it had arrived, the visitor is told that later edits were not sent and can send them as a new enquiry.
- Reloading the page starts a new enquiry.

`tests/fixtures/crm-intake.json` holds the CRM's published examples. Copy them again when the CRM's `docs/contract-fixtures.json` changes.

`node tests/fake-services.mjs` starts a stand-in for the CRM and for the content database, for checking the site without real credentials or data. The header of that file lists the settings.

## Analytics

None is installed. If a tool is chosen, use these event names, with no personal data or enquiry text: `cta_click` (`origin`, `intent`), `partner_interest` (`origin`), `enquiry_submitted` (`intent`), `booking_open` (`origin`). A booking click is not a meeting; count qualified conversations and paid work in the CRM. Update the privacy policy before switching anything on.
