# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The site wins two kinds of buyer, with **AI services as the priority line**:

- **Startup founders (mainly US/UK)** who need an MVP team or offshore developers and decide quickly, weighing cost against whether they can trust a team they have never met.
- **Mid-market CTOs and engineering leads** who need dedicated developers or an outsourced project to add capacity without hiring locally.

Both arrive asking the same thing: can this team build real AI into my product, and can I trust them with it? Staff augmentation, custom software, MVP and the other service lines still matter. AI services is the growth bet the site should lead with.

Secondary audiences, confirmed by existing routes:

- **Job candidates** browsing `/careers/` (about 64 live postings with JobPosting schema) and applying with a CV.
- **Indian private hospitals (30–100 beds)** evaluating Hospital Management Software at `/products/hospital-management-software`.
- **Answer engines and crawlers** (Google, AI Overviews, Perplexity, ChatGPT). This audience is deliberate: see `docs/SEO-AEO-GEO-PLAN.md`, `public/llm.txt`, `public/llm-full.txt`.

## Product Purpose

Nextloop Technologies is an IT outsourcing and custom software company founded in 2020. It is headquartered in Indore, India, has an office in the UK and delivery teams in India and the USA. The website exists to turn a qualified visitor into an enquiry: a contact form, popup form, offer application or call. A secondary job is recruiting.

Success means a founder or engineering lead leaves convinced that Nextloop has already shipped AI into production for clients like them, and gets in touch.

## Positioning

"AI-Native" is backed by **shipped AI products: client AI systems running in production** (chatbots, automation, predictive/ML systems) that can be shown. That is the difference from a typical offshore shop that lists AI as a capability. Future work should prove the claim with those real deliveries, not with adjectives.

Open: which specific portfolio entries are the AI-in-production cases has not been recorded here. Identify them from the portfolio collection or ask before featuring them.

## Operating Context

- Buyers compare several outsourcing vendors side by side. They check certifications, client logos, reviews and case studies, then make contact through a form, email or phone.
- Lead capture runs through `src/pages/api/forms/[kind].ts`, the popup form, `/get-offer/` and `/contact-us/`, all behind reCAPTCHA. Phone numbers are validated with libphonenumber.
- Careers: listing, detail, and CV upload via `src/pages/api/careers/apply.ts`.
- Content is edited by non-developers in the Payload admin (`/admin`). Blogs, jobs, portfolio, testimonials, offers and enquiries are collections in `src/collections/`.

## Capabilities and Constraints

- **Stack (existing):** Next.js 15 (Pages Router) + React 19, Tailwind, Framer Motion, lucide-react; Payload CMS 3 on Postgres, embedded at `src/app/(payload)`; Resend email; ImageKit and Cloudinary for media. The README describes an older Next 13 / Supabase-only setup and is out of date.
- **Content seam:** the front end reads through `src/lib/content`, which serves from Supabase (the default and what production uses) or from Payload when `CONTENT_SOURCE=payload`. Pages must render identically under both sources (`docs/CONTENT-SOURCE.md`).
- **Static page copy:** the service and industry pages take their text, titles and descriptions from `src/utils/staticTextImgData.tsx`. Changing that copy means a code change and a deploy.
- **SEO rules already met and to keep:** exactly one H1 per page; real content rendered on the server (not `ssr: false`) so crawlers see it; a canonical without query strings; JSON-LD per page type (`src/utils/seoSchemas`); a generated sitemap index. A design change must not undo any of these.
- **Detail routes** accept a numeric id or a slug (`/careers/4/`, `/portfolio/4/`). Live URLs must not break.
- **Regression suite:** `npm run regression` (smoke, content parity, preview, access, email). See `docs/REGRESSION-SUITE.md`.
- **Service lines (routes under `/services/`):** AI automation, AI business consultancy, AI-enabled custom software, AI/ML, cloud, custom software, digital marketing, e-commerce, IT staff augmentation, mobile apps, MVP, QA/testing, web development.
- **Industries (routes under `/domain/`):** e-commerce, events, fintech, food & beverages, healthcare, hotel, oil & gas, travel & hospitality.
- **Product:** Hospital Management Software, built for Indian private hospitals of 30–100 beds. It handles TPA, PM-JAY, MP-ABN and CGHS claims, has Hindi and English screens, and keeps NABH-ready records.

## Brand Commitments

- Name: **Nextloop Technologies** ("Nextloop" in short form and in titles).
- Logo: `public/images/logo.png`.
- Leadership as named publicly: Piyush Shrivastava (CEO) and Rahul Nayak (COO). Founder photos are in `public/founders/`.
- The public address, email (info@nextlooptechnologies.com) and phone numbers listed in `public/llm.txt` are the canonical contact details.

## Evidence on Hand

Confirmed by the user as real and current:

- **Certifications:** ISO 9001:2015, ISO 27001:2013, CMMI Level 3 (`src/components/Certificate`).
- **Recognition:** DesignRush Verified Agency 2024.
- **Client logos** (`src/components/OurClinet`), shown with permission.
- **Testimonials** from genuine clients: Brijesh Panchal, Ayush Shrivastav, Shushil Kumar (`src/components/ClientSays`, the `Testimonials` collection).
- **Portfolio case studies** (the `Portfolio` collection; images in `public/images/case-studies/`).
- **Careers data:** live job postings and the benefits listed in `public/llm-full.txt`.

Do not fabricate client names, metrics, review scores, team sizes or AI case studies beyond these sources.

## Product Principles

1. **Prove AI with shipped work.** Every AI claim points to a real production delivery. A capability list on its own is not evidence.
2. **Earn trust before asking.** The buyer is hiring a remote team they haven't met. Real certifications, clients and testimonials come before the request to get in touch.
3. **Readable by machines as well as people.** Server-rendered content, clean structure and accurate schema are product requirements, because answer engines are a buyer channel.
4. **One clear next step.** Each page moves a qualified visitor to an enquiry without making them hunt for it.
5. **Editors own the words.** New content should live where non-developers can change it (Payload), not in hardcoded files.
