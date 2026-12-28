# RFC 001 — ScaleJade website positioning and redesign

**Status** Proposed for implementation by Claude  
**Owner** Bisma Khomeini  
**Scope** Public website in English and Bahasa Indonesia

## 1. Decision

Use the same promise on the website and LinkedIn.

> Engineering the systems behind critical business operations.

Position ScaleJade as an independent engineering firm operating from Jakarta and Singapore. Lead with enterprise systems, applied AI and integration. Give financial services the strongest examples. Make it equally clear that an overseas engineering partner can commission a single, well-defined piece of work.

The website should help someone who has just received a personal introduction or LinkedIn message answer three questions quickly. Does this team understand my problem? What exactly could I hire them to deliver? What evidence can I see before I contact them?

### Implementation brief

Read the [shared integration contract](../INTEGRATION-RFC.md) first. Sections 2 and 5 define the service identifiers and website receipt protocol. Preserve bilingual content, UI, tests and form work already in progress. This repository owns the website client. CRM owns the restricted receiver. Keep the client isolated behind the existing fallback until the receiver is verified.

Read [CLAUDE.md](CLAUDE.md) and [AGENTS.md](AGENTS.md) first. Follow the installed Next.js guidance in `node_modules/next/dist/docs/` before writing code. Inspect the current working tree and preserve unrelated changes. Implement this RFC in the website repository. Leave deployment, production data changes, live outreach, CRM changes and LinkedIn edits outside this task.

The approved brand references in the shared workspace are [LinkedIn copy](../output/ScaleJade-LinkedIn-Premium/LinkedIn-copy.md) and [launch posts](../output/ScaleJade-LinkedIn-Premium/Launch-posts.md). The wording and examples below are self-contained if that folder is unavailable. Keep runtime assets and content in this repository. Do not import from a sibling project at runtime.

### What changes

| Current experience | Intended experience |
|---|---|
| The homepage opens by asking whether a firm works in regulated industries. | State what ScaleJade engineers, why the work matters and how to start. |
| Banking infrastructure, regulatory arguments and model evaluation dominate the first scroll. | Show where ScaleJade operates and the four offers immediately after the hero. |
| Five technical disciplines, including standalone blockchain and cloud offers. | Four commercial services. Keep cloud and ledger capabilities available where relevant. |
| Buyers must infer whether a single integration or subcontract is welcome. | Give technology partners a dedicated page, example scope and direct enquiry path. |
| Headquarters, client names and performance claims appear across multiple surfaces. | Publish verified facts consistently in both languages, including metadata. |
| The form opens the visitor’s mail client. | Give visitors a dependable contact route and a truthful submission result. |

## 2. Brand and copy

### Visual direction

Keep the existing mark, wordmark and typography. Use the warm paper, ink and jade tokens in [globals.css](src/app/globals.css). The LinkedIn covers pair deep jade with warm white, fine curved lines and restrained mint accents. Adapt that visual language to the web. Use live text, generous margins, clear hierarchy and thin rules. A small decorative line motif may echo the covers if it helps the composition. Do not embed a raster banner as the hero or repeat the motif behind every section.

Keep the homepage legible on first paint, including when JavaScript is unavailable. Respect reduced motion. Rely on typography, spacing and thin rules. Avoid stock photography, decorative dashboards, comparison panels, animated counters, animated logo strips and repetitive card grids. Keep the visual identity consistent from the navigation through the footer.

### Voice

Write as the engineer responsible for delivery. Explain what the user sees, what the system does and what remains a human decision. Use concrete language such as “trace a finding to the original clause” and “flag a duplicate before it enters the system.” Avoid superlatives, scare tactics, invented metrics, broad compliance promises and claims of continuous coverage.

Keep “software” and “applications” out of the primary positioning, hero and service labels. They may appear in precise technical explanations and established URLs. Use natural Indonesian throughout the Indonesian experience. Keep the company identity consistent with the LinkedIn kit without copying a social profile onto every page.

### Approved homepage copy

| Element | English | Bahasa Indonesia |
|---|---|---|
| Eyebrow | Independent engineering firm · Southeast Asia | Firma rekayasa teknologi independen · Asia Tenggara |
| H1 | Engineering the systems behind critical business operations. | Merancang dan membangun sistem untuk proses bisnis yang paling menentukan. |
| Introduction | We build enterprise systems, apply AI to document review and connect data across platforms. | Kami membangun sistem perusahaan, menerapkan AI untuk menelaah dokumen, dan menghubungkan data antarplatform. |
| Primary action | Discuss a project | Diskusikan proyek |
| Secondary action | Explore capabilities | Jelajahi kapabilitas |
| Partner action | Discuss a partnership | Bahas kemitraan |
| Closing heading | What do you need to build? | Apa yang ingin Anda bangun? |
| Closing copy | Tell us where the work stands and what needs to happen next. A short description is enough to start. | Ceritakan posisi pekerjaan saat ini dan langkah yang diperlukan berikutnya. Penjelasan singkat sudah cukup untuk memulai. |

Keep the H1 and service taxonomy stable. Adapt line wrapping and supporting text for readability. No forced desktop line breaks on small screens.

## 3. Navigation and homepage

Update [Navigation](src/components/Navigation.tsx), [Footer](src/components/Footer.tsx), the [homepage](src/app/[locale]/page.tsx) and both message catalogs. Keep the existing English root and Indonesian `/id` prefix, locale switcher, mobile menu, focus handling and current-page indication.

| Navigation | Indonesian | Destination |
|---|---|---|
| Services | Layanan | `/services` |
| Work | Portofolio | `/portfolio` |
| Industries | Industri | `/sectors` |
| Partners | Mitra | `/partners` (new) |
| About | Tentang kami | `/about` |
| Discuss a project | Diskusikan proyek | `/contact` |

Keep Insights, Research, Blog, LinkedIn, privacy and terms accessible from the footer. Retain existing editorial pages and URLs. Make contact email easy to find. Link the Jakarta and Singapore footer labels to the localized Contact office section.

### Homepage sequence

Use this exact order. It replaces every earlier sequence.

1. **Hero.** Use the approved copy beside the layers artwork ([LayersArt](src/components/LayersArt.tsx)): a reviewed document, the system that processes it and the data underneath. It is static, and sits below the actions on phones. The eyebrow names the region, visible on every screen size. The office cities stay on Contact and in the footer. The primary action goes to contact with project intent. The secondary action always goes to the services index, whatever the state of the portfolio.
2. **Company at a glance.** Implement Design A, the deep jade band with four figures specified below.
3. **Our capabilities.** The four offers from section 4, one deliverable each, linked to their pages. Cloud and distributed ledger stay as supporting links.
4. **Industries.** Lead with financial services, followed by public institutions, technology partners and enterprise operations. Keep a route to education and research. Name one operational need per audience, without implying prior engagements. Link only to implemented destinations.
5. **Selected work, conditional.** Show one published, cleared and deliberately featured project. When none qualifies or the data is unavailable, omit the whole section, including its spacing and anchors. No placeholder, demo or message takes its place.
6. **Engineering partnerships.** Address Indonesian integrators and overseas agencies. The main action opens contact with `intent=partner` and no preselected service. A second link opens the partner page.
7. **Contact.** Close with one direct action, the email address and the scheduling option.

How an engagement starts is explained on the services index. How we work is explained on About and Partners. The homepage has no separate process or before-and-after section.

### Company at a glance — Design A selected

**Approved design A · Deep jade.** Place one full-width band immediately below the warm paper hero and above Our capabilities. Use a semantic list with an accessible name and no visible heading, introduction or city subline.

| Display | English | Bahasa Indonesia |
|---|---|---|
| 10+ | Projects delivered | Proyek diselesaikan |
| 5+ | Clients served | Klien dilayani |
| 04 | Core capabilities | Kapabilitas utama |
| 02 | Regional offices | Kantor regional |

- **Desktop.** Align the content with the hero grid. Use three columns in roughly 29/29/42 proportions. Lead with 10+ and 5+ in separate columns, labels underneath. Add a fine vertical rule before a two-row list on the right. Each row has a mint number on the left and a right-aligned label, with a hairline between rows. At a 1,200 px band width use roughly 88 px primary numbers, 35 px secondary numbers, 18 px labels and 40 px vertical padding. Scale fluidly.
- **Visual treatment.** Use DM Sans with tabular numerals, a deep jade background (#17332a), warm white primary numbers (#faf9f5), raised mint plus signs (#8ce1b8), secondary numbers (#a9e5c6) and pale labels (#e2efe5). Use a subtle, static, aria-hidden SVG curve behind the left half. No cards, icons, shadows, counters, animation or comparison controls.
- **Mobile.** At a content width around 760 px or less, switch to a two-by-two grid in reading order. Place every number over its left-aligned label. Separate the two rows with a thin rule. Retain the larger top-row figures. Let labels wrap without clipping in both languages.
- **Data.** Update `src/data/company-facts.ts` in the website repository. Store 10 and 5 as founder-confirmed numeric lower bounds with an explicit plus suffix. Keep offices and capabilities derived from their existing lists. Pad only the last two numbers. Replace the founding engineers item in this strip. Never derive delivery totals from the public portfolio or reveal individual clients based on aggregate permission.
- **Checks.** Update the homepage component, both `Home.facts` catalogs, the README and the old three-fact assertions in `tests/pages.test.ts`. Check the values [10, 5, 4, 2], exact displayed suffixes, localized labels and the region in the hero. Verify the band with and without featured work at 320, 390, 768 and 1440 px. Provide desktop and mobile screenshots. Preserve the rest of the homepage and the existing enquiry flow.

Match the [approved desktop reference](../output/ScaleJade-Deep-Jade.png) and use [Design A in the interactive mockup](../output/ScaleJade-Stats-Designs.html) for responsive behavior. Do not import preview files at runtime.

## 4. Services and partnerships

Add a stable commercial key to each primary entry in the [bilingual catalog](src/data/services.ts). Use `enterprise_systems` for software-engineering, `applied_ai` for artificial-intelligence, `data_integration` for data-analytics and `engineering_partnerships` for the partner offer. Keep slugs and translated labels separate from submitted keys. Supporting cloud and ledger pages can link to an enquiry without selecting an unsupported primary service.

Use these four labels on the homepage, [services index](src/app/[locale]/services/page.tsx), navigation where applicable and structured service catalog. Page titles in search results may use the words buyers search for (`searchTitle`). Keep the current technical slugs to protect existing links.

| Service | Indonesian | Canonical route | What a client receives |
|---|---|---|---|
| Enterprise Systems | Sistem Perusahaan | `/services/software-engineering` | An internal platform connecting records, approvals and reporting. Show who acts next and how to trace a change. |
| Applied AI & Automation | AI Terapan dan Otomasi | `/services/artificial-intelligence` | Document extraction and review with source references, uncertainty flags and human decisions. |
| Data & Systems Integration | Integrasi Data dan Sistem | `/services/data-analytics` | APIs, data pipelines and reconciliation with exception handling, repeatable tests and export. |
| Engineering Partnerships | Kemitraan Teknologi | `/partners` | A defined deliverable within a larger project, coordinated with the partner’s lead and handed over with tests and documentation. |

Keep `/services/cloud-infrastructure` and `/services/blockchain` working. Link them as supporting capabilities where relevant. Avoid implying that a dedicated annotation workforce, an on-call operations team or a permanent staffing bench is available.

The [service detail template](src/app/[locale]/services/[slug]/page.tsx) contains hardcoded English data. The services index also has literal English headings. Move public copy into the existing localization structure or an equivalent typed bilingual source. Check [en.json](src/messages/en.json) and [id.json](src/messages/id.json) for old duplicate content before adding new keys. Use one source for shared service names and links.

Each service page should identify the buyer’s problem, show one example, state what gets delivered and end with a relevant contact action. Remove unsupported performance stories. Keep the distinction between a capability and a delivered engagement explicit.

### New page at `/partners` and `/id/partners`

**English H1** — An engineering partner for your next delivery.

> If a release depends on an integration, a migration or a review workflow, we can take responsibility for that part of the project. We work alongside your delivery lead, agree on acceptance tests and hand over the code and documentation your team needs.

**Indonesian H1** — Mitra teknis untuk proyek Anda berikutnya.

> Bila peluncuran proyek bergantung pada integrasi, migrasi data, atau alur pemeriksaan, kami dapat menangani bagian tersebut bersama tim Anda. Kami menyepakati kriteria penerimaan sejak awal dan menyerahkan kode serta dokumentasi yang diperlukan tim Anda.

Address both overseas agencies and Indonesian integrators. Explain remote collaboration from Jakarta and Singapore, agreed meeting hours, the lead’s responsibilities, end-client permission, access boundaries, confidentiality, code ownership by agreement and post-handover support. Offer a focused first assignment as well as larger delivery partnerships. Never guarantee unrestricted subcontracting or continuous availability.

Show a sample data import. A valid record is created once, a duplicate is flagged without overwriting the original and a missing field returns its row number and field name. Label this as an illustration. Close with “Discuss a partnership” linking to the localized `/contact?intent=partner`. Preserve intent through language switching and let the visitor change it.

## 5. Evidence, identity and trust

**Resolve these inconsistencies before launch.**

- Check [company constants](src/lib/company.ts), [About](src/app/[locale]/about/page.tsx), the footer and [legal copy](src/data/legal.ts) for remaining claims of Singapore incorporation. The founder reports incorporation is pending. Use the verified Indonesian identity, PT Skala Kecerdasan Nusantara, where applicable. Omit unconfirmed offices, registration details and legal roles. Flag questions about legal responsibility for owner review. Do not invent replacement legal obligations or remove relevant jurisdictional references indiscriminately.
- Lead About with “ScaleJade is an independent engineering firm operating from Southeast Asia.” Explain direct engineer access, how teams agree on scope and how work is handed over. Add founder bios only when approved. Never turn personal employment or a friend’s work into a company case study.
- Review the [homepage](src/app/[locale]/page.tsx), [clients.json](src/data/clients.json) and all references in [sectors.ts](src/data/sectors.ts). Keep the automatic logo marquee removed. Render only cleared identities in any remaining logo display. With no confirmed rights, omit the block. Verify each regulatory claim independently.
- BI is the only potential reference identified by the founder. Obtain clearance for the specific name, logo, quotation, outcome and project description before publishing each. Internal accounts of the project scope differ. Do not infer attribution. Remove unverified transaction volumes, latency figures, zero-downtime claims, superlatives and claims of global delivery.
- Preserve the Supabase project workflow in [projects.ts](src/data/projects.ts), including publication filtering, `toPublic()` and admin access. The current featured selector falls back to the first project. The homepage shows a project only when it is published, cleared and deliberately featured. Otherwise the Selected work section is omitted entirely. Never bypass redaction or expose private fields in HTML, metadata, links, image descriptions or public APIs. Review the public work list and detail routes too. Document any editorial approval work that needs the owner. Do not edit production rows.
- A project is public only when it is published, recorded as ScaleJade’s own delivery and cleared for scope, results, images and permission ([publication.ts](src/data/publication.ts)). The client’s name needs its own permission.

### Withdrawn homepage example

The fictional campaign comparison that once stood in for missing work is permanently withdrawn, along with its component, copy, anchor and fallback logic. Do not restore it or replace it with another demo.

### Case studies

For a real case study show the original problem, previous process, delivered scope, a meaningful technical decision, evidence the customer approved and a “Discuss a similar project” link. If results are qualitative, describe verified functionality. Avoid invented efficiency figures.

## 6. Contact and sales handoff

### Our offices / Kantor kami

Display both founder-confirmed addresses on the English and Indonesian Contact pages. Keep them in one structured list in `src/lib/company.ts`. Use aligned columns on desktop and a stacked layout on mobile. Preserve the original street and building names.

| Office | Display lines on Contact |
|---|---|
| Jakarta, Indonesia | Thamrin City Building, Lantai 7 – OS No. 19<br>Jalan Thamrin Boulevard<br>Jakarta Pusat, Jakarta, Indonesia |
| Singapore | Republic Plaza<br>9 Raffles Place<br>Singapore 048619 |

Store the Singapore postal code as text. Leave the Jakarta postal code and Singapore unit unspecified. These are operating locations. Singapore incorporation is pending. Keep the legal entity separate and avoid headquarters or registered-office claims. Test the complete addresses in both locales, including the Jakarta unit, Singapore leading zero and footer links.

### Enquiries

Keep `teams@scalejade.com` as a visible email link on the [contact page](src/app/[locale]/contact/page.tsx) and retain a working scheduling option. Use the same server-side form for institutional projects and partner enquiries when the receiver is configured.

- Require a reply email and a short description. Allow a name, organization, project or partnership intent, approximate budget with currency and timeline. Accept personal email addresses and an unknown budget. Avoid attachments during initial contact. Ask for no sensitive documents.
- Use visible labels, localized validation, keyboard focus, a pending state, duplicate-submit protection and accessible success and failure messages. Preserve input on failure. Show success only after a durable, confirmed receipt. If no working receiver is available, show direct contact and scheduling instead of a form that silently fails.
- Validate and bound inputs server-side. Apply appropriate abuse protection. Use a stable submission identifier across retries. Do not put enquiry contents, addresses, tokens or secrets into analytics, browser URLs or application logs. Keep the privacy notice aligned with actual processing.
- Follow [shared section 5](../INTEGRATION-RFC.md#5-website--crm--adrian) and verify the receiver against CRM's published fixtures. Replace the [current server adapter](src/lib/enquiry/receiver.ts) that calls general lead capture with `X-Actor`. Use only `POST /api/v1/intake/website/` with a dedicated intake bearer token. Remove `CRM_INTAKE_ACTOR` from configuration, examples and tests. Keep a server-only HTTPS CRM origin and dedicated secret. Never reuse the agent service token, Lark token or admin credentials. Require an explicit intake enable setting, off by default, to prevent accidental activation with legacy configuration.
- If credentials, permission or an appropriate inbound API are missing, isolate the adapter, verify against a fake receiver, document the dependency and leave a working email and scheduling path. Finish the branding work independently. Do not create live test leads or change the CRM or agent repositories.

### Form and adapter contract

1. Carry `project` or `partner` intent and the optional primary service from the localized CTA through language changes. Let the buyer change them independently. Pass the validated locale and allowlisted originating path without query parameters. Leave unsupported inputs unset. Never infer a verified partner, country or confirmed commercial agreement.
2. Map `submissionId` to `submission_id` and `budget` to `budget_text`. Retain the selected currency with any amount or range. Keep name, organization, email, timeline and description separate. Match the shared JSON fixture. CRM assigns source, ownership, evidence and internal IDs. Never accept caller-supplied privileged fields.
3. Use `Idempotency-Key: website:<submission_id>` across identical retries. A changed payload under a previously accepted ID must return a conflict. Preserve the user's input and reconcile the original attempt after an uncertain response before submitting any edits. A fresh ID is reserved for an explicitly new submission. Never claim an edited request was stored based on the original receipt.
4. Only a valid receipt from the authorized receiver constitutes success. Verify the expected HTTP status and receipt shape. Keep handling for timeouts, conflicts, invalid input, unavailable configuration and rate limits localized and accessible. The website sends no email automatically and has no access to the buyer's CRM record.

If analytics already exist, track CTA origin, partner interest, form success and booking clicks without personal data. Otherwise document the event names and leave vendor selection for later. Track qualified conversations and paid work in the CRM. A booking click alone is not a meeting.

## 7. Search, sharing and technical consistency

Update [locale layout](src/app/[locale]/layout.tsx), per-page metadata, Organization JSON-LD, [social preview](src/app/opengraph-image.tsx), [llms.txt](src/app/llms.txt/route.ts) and [sitemap](src/app/sitemap.ts). Search all public surfaces for stale location, capability, title, image-alt and performance claims. Keep the social card consistent with the jade identity and approved tagline. Use the existing mark and live typography where the renderer allows.

Use [locale URL helpers](src/lib/locale-url.ts) consistently, including service details. Use the canonical `https://www.scalejade.com` host. Include the partner route in both locales and check that published sector detail pages are discoverable. Keep valid English, Indonesian and default alternates. Canonicalize contact intent variants to the normal contact route. Keep existing editorial language and canonical behavior intact. Avoid duplicate entity declarations or duplicate partner pages.

## 8. Delivery order and acceptance

1. **Truth and messaging.** Audit claims, establish the bilingual service map, update seller identity, navigation, homepage, About and footer.
2. **Buyer journeys.** Update services, industry presentation and work evidence. Add the partner page and contact intent. Implement the enquiry path and fallback.
3. **Consistency and review.** Align search and sharing surfaces, verify the release criteria and report remaining editorial or integration dependencies.

### Verification checklist

- [ ] Run website checks for [I1, I2 and I8](../INTEGRATION-RFC.md#6-compatibility-tests-and-handoff-to-claude) plus `pnpm test`. Test both languages, primary service keys, partner intent with a data integration, unknown budgets, optional organization, denied credentials, edited retries, invalid receipts and fallback. Verify no general CRM route, credential or actor is used. Distinguish fake receiver coverage from a disposable end-to-end test.

- [ ] Run `pnpm lint`, `pnpm exec tsc --noEmit` and `pnpm build`. Note baseline issues and any missing environment configuration. Use the existing package manager and lockfile. No dependency upgrades solely for this redesign.
- [ ] Inspect both locales at mobile, tablet and desktop widths. Capture representative screenshots of home, services, partners, work and contact. Verify no clipped headings, overflow, untranslated interface text, broken navigation, invisible first paint or motion-dependent content.
- [ ] Walk through an Indonesian institution’s journey from financial services to a project enquiry and an overseas agency’s journey from Partners to a partnership enquiry. Check switching languages, browser back navigation and empty or unavailable portfolio data.
- [ ] Test the three proof states with fixtures. A cleared featured project displays correctly, an unfeatured project is never silently promoted, and with no eligible project or unavailable data the homepage omits Selected work and flows from Industries to Engineering partnerships. Confirm the withdrawn campaign example appears nowhere. Confirm no confidential details leak.
- [ ] Test form validation, success, malformed inputs, repeated submission, downstream failure, missing configuration and retry against a fake receiver. Confirm one submission creates at most one intended record. The public fallback works without CRM credentials.
- [ ] Check keyboard navigation, visible focus, heading hierarchy, readable contrast, form error announcements, reduced motion and meaningful image alternatives.
- [ ] Inspect rendered metadata, JSON-LD, social preview, sitemap, footer, legal pages and `/llms.txt` for consistent positioning and verified company details. Check old service URLs and all new internal links.
- [ ] Keep editorial publishing, authenticated admin pages and project redaction intact. Verify the diff excludes secrets, unrelated edits, database mutations and generated build output.

Return a concise implementation summary, changed files, screenshots, checks actually run and any remaining launch risks. Separate technical blockers from items needing business confirmation. Leave deployment to Bisma.
