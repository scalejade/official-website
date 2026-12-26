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
| Company name, contact email, tagline | `src/lib/company.ts` |
| Service names, links and page copy, both languages | `src/data/services.ts` |
| All other page copy | `src/messages/en.json` and `src/messages/id.json` (same keys in both) |
| Privacy policy and terms | `src/data/legal.ts` |
| Client names and logos | `src/data/clients.json`: a client appears only when `cleared` is `true` |
| Homepage case study | `/admin`: "Featured on the home page". With none featured, the homepage shows a labelled fictional example |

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
