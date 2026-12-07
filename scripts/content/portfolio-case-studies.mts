#!/usr/bin/env node
/* eslint-disable no-console -- command-line script; output is the point. */
/**
 * Loads the six anonymized portfolio case studies into either content store.
 *
 * Client names are confidential. Nothing in this file may name a client, a
 * client's product, logo, domain, founder or city. Clients are described by
 * industry (and size, where the source gives it). Every number below comes
 * from the case-study PDFs or the existing portfolio entries; a missing number
 * is the literal string "TODO..." and renders as a marked placeholder.
 *
 * Usage
 *   Supabase (what production reads): prints SQL to review and run by hand
 *     npx tsx scripts/content/portfolio-case-studies.mts --sql > portfolio.sql
 *
 *   Payload: dry run (default), then apply
 *     npx tsx --env-file=.env.local scripts/content/portfolio-case-studies.mts --payload
 *     npx tsx --env-file=.env.local scripts/content/portfolio-case-studies.mts --payload --apply
 *
 *   --apply refuses any database that is not on localhost unless
 *   --remote-database is also passed: .env.local points at the live Payload
 *   database, and this rewrites four existing entries.
 *   --create-missing creates the four legacy entries when they are not found
 *   (only useful on an empty local database).
 *
 * Existing entries are matched by id in Supabase (5-8) and by their old title
 * in Payload. Their images are cleared because every old thumbnail shows the
 * client's name; the page renders a neutral placeholder until anonymized
 * screenshots are uploaded.
 *
 * An entry with `screenshot` gets that file from ./portfolio-screenshots/ as its
 * image, and its optional `phone` file as the second image, which the page shows
 * in the phone frame. --apply uploads each file to the media collection
 * (ImageKit, using the IK_* keys in the environment) once, and reuses the upload
 * on later runs.
 */

import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCREENSHOTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'portfolio-screenshots');

type Service = 'custom-software' | 'staffing' | 'ai-enablement';

type Entry = {
  slug: string;
  title: string;
  industry: string;
  services: Service[];
  clientDescriptor: string;
  clientSize: string;
  summary: string;
  problem: string;
  built: { title: string; body: string }[];
  stack: string[];
  results: { value: string; label: string }[];
  engagement: string;
  timeline: string | null;
  team: string | null;
  featured: boolean;
  sortOrder: number;
  /** HTML; converted to Lexical for Payload. */
  approach: string;
  /** Present on the four entries that already exist. */
  legacy?: { supabaseId: number; payloadTitleLike: string };
  /**
   * An anonymized screenshot in ./portfolio-screenshots/, checked by hand for
   * client names, logos, domains and faces before it was added.
   */
  screenshot?: {
    file: string;
    alt: string;
    /** A mobile screen for the phone frame, when the build shipped apps. */
    phone?: { file: string; alt: string };
  };
};

const ul = (items: string[]) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

export const ENTRIES: Entry[] = [
  {
    slug: 'ai-school-management-platform',
    title: 'AI-enabled management platform for schools and colleges',
    industry: 'Education technology',
    services: ['custom-software', 'ai-enablement'],
    clientDescriptor: 'An Indian education-software company',
    clientSize: 'Startup, under 50 people',
    summary:
      'A multi-tenant SaaS platform that replaces paper records and legacy ERP systems in schools and colleges, with an in-house language model that lets staff and parents work in Indian languages.',
    problem:
      "Most schools and colleges in India still run on paper or on ERP systems installed a decade ago. Attendance, fees, admissions and academic records sit in separate places, so routine questions need manual reconciliation and a small admin team carries the load. Parents see little of a student's progress between report cards. The first release had to ship before the academic session started, so the delivery date was a commercial constraint.",
    built: [
      {
        title: 'Integrated platform',
        body: 'Admissions, attendance, fees, scheduling, exams, payroll and communication on a single student record, with modules switched on per institution. It serves institutions from 200-student coaching centers to 4,000-student colleges.',
      },
      {
        title: 'Role-based web and mobile apps',
        body: 'Web, Android and iOS apps for teachers, students, parents and administrators from one shared codebase. Teachers can also publish recorded lectures.',
      },
      {
        title: 'Proprietary language model',
        body: 'A small language model of about 900 million parameters that classifies intent in Indian languages, built on MuRIL and IndicBERT encoders with a decoder fine-tuned in house.',
      },
      {
        title: 'Integrations',
        body: 'WhatsApp Business API for parent communication, Tally ERP, payment gateways, and biometric and camera-based attendance devices.',
      },
    ],
    stack: ['React', 'React Native', '.NET', 'MySQL', 'pgvector', 'AWS', 'Python'],
    results: [
      { value: '22 weeks', label: 'Delivered against a 26-week commitment' },
      { value: '40%', label: 'Reduction in administrative overhead' },
      { value: '30%', label: 'Increase in parent engagement after the WhatsApp rollout' },
      { value: '25%', label: 'Reduction in operating cost' },
    ],
    engagement: 'End-to-end product development',
    timeline: '22 weeks against a 26-week plan; first release in week 10 against a committed week 12',
    team: 'Nine-person dedicated pod with a named delivery manager',
    featured: true,
    sortOrder: 1,
    approach: [
      '<h2>Constraints that shaped the design</h2>',
      ul([
        '<strong>Fragmented records.</strong> Each student existed as separate attendance, fee, admission and academic records with no common view.',
        '<strong>Language.</strong> Many parents and staff prefer an Indian language to English and often mix both in one sentence.',
        "<strong>Unit economics.</strong> The per-query cost of a hosted frontier model wasn't viable at school price points.",
        '<strong>Data sensitivity.</strong> The platform holds the academic and contact records of minors.',
        '<strong>Seasonal load.</strong> Admissions and result days bring traffic an order of magnitude above a normal day.',
      ]),
      '<h2>Technical approach</h2>',
      ul([
        '<strong>Model development.</strong> The team evaluated twelve open-source models before consolidating on a purpose-built one. The decoder was fine-tuned with LoRA adapters, starting from Qwen 2.5 7B. The platform now runs on the in-house model, with Qwen kept only as a fallback.',
        "<strong>Three-layer architecture.</strong> A communication layer classifies the user's intent and emits a grammar-constrained JSON instruction, module-specific layers execute it, and the interface layer presents the result.",
        "<strong>Cost and privacy.</strong> GPTQ quantization and KV caching keep inference affordable for each institution. The model is self-hosted, so student data stays within the institution's environment.",
        '<strong>Scalability.</strong> The platform runs on AWS with autoscaling sized for admission and result peaks. Model services deploy separately from the core application, so each can be released independently.',
      ]),
      '<h2>Delivery against plan</h2>',
      ul([
        'Discovery and solution design: 3 weeks against 4 committed',
        'Core release: 10 weeks against 12 committed',
        'Academics, exams and AI services: 5 weeks against 6 committed',
        'Mobile apps: 3 weeks, as committed',
        'QA, UAT and deployment: 4 weeks against 5 committed',
      ]),
      '<h2>What else changed</h2>',
      ul([
        'The first release shipped two weeks early, which secured a full admission season for the client.',
        'Statutory reports, including GST and Form 16A, are generated on demand.',
        'The engagement is in its third year, with the model under continuous development.',
      ]),
    ].join(''),
    screenshot: {
      file: 'school-management-platform.webp',
      alt: 'Attendance overview in the school management platform, anonymized',
      phone: {
        file: 'school-management-platform-mobile.webp',
        alt: 'Taking attendance in the school mobile app, anonymized',
      },
    },
  },
  {
    slug: 'ai-legal-research-platform',
    title: 'AI legal research, drafting and automated court filing',
    industry: 'Legal technology',
    services: ['ai-enablement', 'staffing'],
    clientDescriptor: 'An Indian legal-AI company',
    clientSize: 'Startup, under 50 people',
    summary:
      'Retrieval pipelines over about 20 million legal documents for an AI legal assistant, plus a system that extracts case metadata from scanned court filings in minutes.',
    problem:
      'Every filing before an Indian court must cite the statutory provisions currently in force and precedent from a court senior to the one hearing the matter. Pulling both together takes a lawyer several hours per draft, and an outdated provision or a non-binding judgment weakens the filing. Court registries had a related problem: filings were scanned, then staff keyed in the case metadata by hand before a record could be published, and a single matter can run to thousands of pages. The client needed engineering capacity for both products on a schedule fixed by its own commitments.',
    built: [
      {
        title: 'Continuous corpus acquisition',
        body: 'A scraper and ingestion pipeline that maintains about 20 million legal documents, normalizes them across sources and scores them for accuracy and relevance.',
      },
      {
        title: 'Retrieval and drafting',
        body: "RAG pipelines that return provisions and precedent filtered by court hierarchy, generate a draft from a lawyer's description of the matter, and analyze contracts for risk.",
      },
      {
        title: 'Model abstraction layer',
        body: 'A wrapper across OpenAI and Anthropic models that routes each task to the best-performing model and avoids dependence on a single provider.',
      },
      {
        title: 'Automated court filing',
        body: 'Extraction of case metadata from scanned, multilingual filings, with model selection by document type, replacing manual entry by registry staff.',
      },
    ],
    stack: ['Python', 'LangChain', 'OpenAI models', 'Anthropic models', 'Vector retrieval'],
    results: [
      { value: '20M', label: 'Legal documents under continuous acquisition' },
      { value: '80%+', label: "Output accuracy against the client's evaluation criteria" },
      { value: '10,000 pages', label: 'Per filing, processed in minutes' },
      { value: '4 months', label: 'Fixed schedule, delivered on the committed date' },
    ],
    engagement: 'AI application engineering',
    timeline: 'Four months, fixed, delivered on the committed date',
    team: 'Eight people: two frontend developers, two backend developers, an AI engineer, a designer, a QA specialist and a business analyst who also managed the project',
    featured: true,
    sortOrder: 2,
    approach: [
      '<h2>Constraints that shaped the design</h2>',
      ul([
        '<strong>Citation reliability.</strong> A fluent answer with an incorrect citation creates professional risk for the lawyer who relies on it.',
        '<strong>Court hierarchy.</strong> Precedent only helps when it binds the forum, so retrieval had to account for court seniority and jurisdiction.',
        '<strong>Corpus scale.</strong> Statutes and judgments are spread across court and government sources with inconsistent structure and formats.',
        '<strong>Filing volume.</strong> Registry filings run to thousands of pages and arrive in more than one language.',
        "<strong>Fixed schedule.</strong> Four months, set by the client's external commitments, with no contingency.",
      ]),
      '<h2>Technical approach</h2>',
      ul([
        '<strong>Retrieval before generation.</strong> The language model is never treated as a source of legal fact. Each answer is assembled from retrieved passages and stays traceable to them.',
        '<strong>Authority as metadata.</strong> Court, date and jurisdiction travel with every document, so retrieval ranks on legal authority, not on textual similarity alone.',
        '<strong>Measured accuracy.</strong> Accuracy and relevance scoring are part of the pipeline. The reported accuracy figure comes from an evaluation harness, not an estimate.',
        '<strong>Throughput.</strong> Large filings are processed asynchronously in parallel stages that scale independently.',
      ]),
      '<h2>What else changed</h2>',
      ul([
        'Research that took a lawyer several hours per filing is replaced by a generated draft with provisions and precedent attached.',
        'Manual metadata entry at the court registry is gone.',
        'Both products shipped within four months, with no extension requested and no reduction in scope.',
        "The client's founding team reviewed the code and the retrieval quality directly.",
      ]),
    ].join(''),
    screenshot: {
      file: 'ai-legal-research-platform.webp',
      alt: 'Research workspace in the AI legal research platform, an anonymized reconstruction',
    },
  },
  {
    slug: 'stock-market-education-website',
    title: 'Website for a stock-market education academy',
    industry: 'Financial education',
    services: ['custom-software'],
    clientDescriptor: 'An Indian stock-market education academy',
    clientSize: 'Startup, under 50 people',
    summary:
      'A fast, SEO-focused website that takes prospective students from first visit to enrollment, with course offers, a support chatbot and a guided trading-account opening flow.',
    problem:
      'The academy teaches people how the stock market actually works. It needed a clear, fast website for prospective students that serves complete beginners and experienced traders without overwhelming either, and moves visitors toward enrolling and opening a trading account.',
    built: [
      {
        title: 'Content website',
        body: 'Home, about, gallery, resources, courses and contact pages, built for fast loads and strong search performance.',
      },
      {
        title: 'Enrollment features',
        body: 'A course-discount pop-up, upcoming-event announcements and student onboarding forms.',
      },
      {
        title: 'Support chatbot',
        body: 'Answers common questions from prospective students without waiting for staff.',
      },
      {
        title: 'Account opening flow',
        body: 'A guided path to opening a demat (trading) account, so students can move from classes to practice.',
      },
    ],
    stack: ['Astro'],
    results: [
      { value: '60%', label: 'Higher retention' },
      { value: '4x', label: 'More leads' },
    ],
    engagement: 'End-to-end product development',
    timeline: '2 months',
    team: 'Six people: two frontend developers, a backend developer, a UI/UX designer, a QA specialist and a project manager',
    featured: false,
    sortOrder: 3,
    approach: [
      '<h2>Why Astro</h2>',
      '<p>Astro is built for content-heavy sites. It was chosen for fast load times and strong SEO, which suit a site whose job is to deliver educational content and bring in students.</p>',
      '<h2>Challenges we solved</h2>',
      ul([
        'Balancing simplicity and depth, so first-time learners and experienced traders both find what they need.',
        'A fully responsive experience across screen sizes and devices.',
        'Absorbing changing requirements without losing momentum or quality.',
        'Explaining technical decisions clearly to non-technical stakeholders so everyone stayed aligned.',
      ]),
    ].join(''),
    legacy: { supabaseId: 8, payloadTitleLike: 'Shower Wealth' },
    screenshot: {
      file: 'stock-market-education-website.webp',
      alt: 'Homepage of the stock-market education academy website, anonymized',
    },
  },
  {
    slug: 'brewing-app-connected-devices',
    title: 'Brewing app with connected-device integration',
    industry: 'Food and beverage',
    services: ['custom-software'],
    clientDescriptor: 'A brewing-software company',
    clientSize: 'Mid-size company, 50–500 people',
    summary:
      'Android and iOS apps that guide home and professional brewers from recipe to fermentation, with inventory and cost tracking and readings from connected brewing devices.',
    problem:
      'Home brewers and professional brewers needed one tool for the whole process, from developing a recipe to monitoring fermentation. It had to handle the calculations, track ingredients and costs, connect to brewing devices, and support the paperwork professional brewers must file.',
    built: [
      {
        title: 'Guided brewing',
        body: 'Saved recipes, step-by-step guidance from mashing to conditioning, automatic calculations and recipe scaling.',
      },
      {
        title: 'Inventory and costs',
        body: 'Ingredient tracking with restock reminders, brew scheduling and spend tracking.',
      },
      {
        title: 'Connected devices',
        body: 'Integration with brewing devices that track temperature and other readings during fermentation.',
      },
      {
        title: 'Community and compliance',
        body: 'Recipe sharing and Q&A between brewers, plus support for the regulatory paperwork professional brewers file.',
      },
    ],
    stack: ['TypeScript', 'React Native', 'Tailwind CSS', 'Node.js', 'MongoDB', 'RabbitMQ', 'AWS', 'GitHub Actions'],
    results: [{ value: '30–40%', label: 'Increase in sales once brewing was app-controlled from anywhere' }],
    engagement: 'End-to-end product development',
    timeline: '6 months',
    team: 'Six people: two frontend developers, a backend developer, a project architect, a QA specialist and a project manager',
    featured: false,
    sortOrder: 4,
    approach: [
      '<h2>Challenges we solved</h2>',
      ul([
        'A dependable connection to the brewing device, which could drop out and was hard to read data from.',
        'Stability across many phone models and Android versions.',
        'A data model for recipes, batches, ingredients and device readings.',
        'Continuous integration with GitHub Actions to keep every build tested.',
      ]),
    ].join(''),
    legacy: { supabaseId: 7, payloadTitleLike: 'BrewPod' },
    // Shows the product name; the owner chose to use it as supplied.
    screenshot: {
      file: 'brewing-app-connected-devices.webp',
      alt: 'Recipe detail in the brewing web app',
      phone: {
        file: 'brewing-app-connected-devices-mobile.webp',
        alt: 'Recipe detail in the brewing mobile app',
      },
    },
  },
  {
    slug: 'all-in-one-consumer-web-app',
    title: 'All-in-one consumer web app for shopping, media and community',
    industry: 'Consumer internet',
    services: ['custom-software'],
    clientDescriptor: 'A consumer-internet company',
    clientSize: 'Mid-size company, 50–500 people',
    summary:
      'One web app that brings together shopping, food delivery, news, video, music, podcasts and social groups, with live video streaming and several revenue streams built in.',
    problem:
      "People's digital lives are spread across a dozen apps. The client wanted a single platform where users could shop, order food, follow the news, watch video, listen to music and podcasts, read e-books and join interest groups. It had to pay for itself through advertising, premium subscriptions and e-commerce partnerships, with privacy and security built in from the start.",
    built: [
      {
        title: 'Unified platform',
        body: 'Shopping, food delivery, news, video, music, podcasts, e-books and social groups in one responsive app for desktop and mobile.',
      },
      {
        title: 'Live video streaming',
        body: 'WebRTC handled on the backend through a Puppeteer bridge, with full player controls.',
      },
      {
        title: 'Third-party content',
        body: 'Integrations with platforms including YouTube and Spotify, kept reliable and fast.',
      },
      {
        title: 'Revenue and blockchain features',
        body: 'Advertising, premium subscriptions and e-commerce partnerships, plus smart-contract features on Ethereum-compatible chains.',
      },
    ],
    stack: ['TypeScript', 'React', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'WhatsApp Cloud API', 'AWS', 'Solidity'],
    results: [],
    engagement: 'End-to-end product development',
    timeline: '8 months',
    team: 'Eight-person team, including a solutions architect',
    featured: false,
    sortOrder: 5,
    approach: [
      '<h2>Challenges we solved</h2>',
      ul([
        'Keeping a very large codebase, including blockchain and backend-heavy modules, organized across several repositories and deployment pipelines.',
        'Integrating third-party APIs from platforms such as YouTube and Spotify without hurting reliability or speed.',
        'Live video streaming, the hardest piece: WebRTC handled on the backend, bridged with Puppeteer, with multiple player controls.',
        'An event-driven Node.js backend built for high-concurrency workloads.',
      ]),
    ].join(''),
    legacy: { supabaseId: 6, payloadTitleLike: 'Millennial' },
    screenshot: {
      file: 'all-in-one-consumer-web-app.webp',
      alt: 'Discover feed in the all-in-one consumer web app, anonymized',
    },
  },
  {
    slug: 'event-operations-platform',
    title: 'Event operations platform with coordinator and client dashboards',
    industry: 'Events',
    services: ['custom-software'],
    clientDescriptor: 'An event-management company',
    clientSize: 'Startup, under 50 people',
    summary:
      'A public website with online booking and payments, plus dashboards that let coordinators run every event detail and give clients a live view of their event.',
    problem:
      'The company plans everything from intimate gatherings to large productions and wanted to run events more cost-effectively and at greater scale. It needed a website that takes inquiries, bookings and payments, and one place for coordinators to manage checklists, rooms, guests, vendors, food and logistics while keeping clients informed throughout.',
    built: [
      {
        title: 'Public website',
        body: 'Home, gallery, about, contact and freelancer-registration pages, an offer banner, an inquiry form, and online booking and payment through an integrated payment gateway.',
      },
      {
        title: 'Coordinator dashboard',
        body: 'Checklists, room allotment, guest data, vendor coordination, food and beverage, and logistics for every event in one place.',
      },
      {
        title: 'Client portal',
        body: 'Real-time visibility into event details, with clients able to add and update guest information.',
      },
      {
        title: 'WhatsApp notifications',
        body: 'Event updates pushed to clients and guests through the WhatsApp Cloud API.',
      },
      {
        title: 'AI-assisted planning',
        body: 'Automated event processes, with AI that helps customers plan, design and execute their event.',
      },
    ],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'WhatsApp Cloud API', 'AWS'],
    results: [],
    engagement: 'End-to-end product development',
    timeline: '4 months',
    team: 'Seven people: project manager, architect, UI/UX designer, two frontend developers, a backend developer and a QA specialist',
    featured: false,
    sortOrder: 6,
    approach: [
      '<h2>Challenges we solved</h2>',
      ul([
        'A flexible event schema that handles events of different types and complexity.',
        'A guest room-allotment interface that keeps individual guest records clean and linked.',
        'Secure access to files on AWS S3 through pre-signed URLs, without loosening permissions or slowing the app.',
        'Automatic cleanup of related MongoDB records when a primary document is deleted, so no orphaned data is left behind.',
        'Automated SSL certificate renewal on AWS with a scheduled job.',
        'WhatsApp Cloud API message templates wired into the notification workflows.',
      ]),
    ].join(''),
    legacy: { supabaseId: 5, payloadTitleLike: 'Blue Bird' },
    // Shows the product name; the owner chose to use it as supplied.
    screenshot: {
      file: 'event-operations-platform.webp',
      alt: 'Client overview in the event operations platform',
    },
  },
];

// ---------------------------------------------------------------------------
// SQL for Supabase
// ---------------------------------------------------------------------------

const q = (v: string | null | undefined) => (v == null ? 'null' : `'${v.replace(/'/g, "''")}'`);
const textArray = (vs: string[]) => `array[${vs.map(q).join(', ')}]::text[]`;
const jsonb = (v: unknown) => `${q(JSON.stringify(v))}::jsonb`;

const columns = (e: Entry): [string, string][] => [
  ['title', q(e.title)],
  ['slug', q(e.slug)],
  ['industry', q(e.industry)],
  ['services', textArray(e.services)],
  ['client_descriptor', q(e.clientDescriptor)],
  ['client_size', q(e.clientSize)],
  ['summary', q(e.summary)],
  ['problem', q(e.problem)],
  ['built', jsonb(e.built)],
  ['stack', textArray(e.stack)],
  ['results', jsonb(e.results)],
  ['engagement', q(e.engagement)],
  ['timeline', q(e.timeline)],
  ['team', q(e.team)],
  ['featured', String(e.featured)],
  ['sort_order', String(e.sortOrder)],
  ['descp', q(e.approach)],
  ['active', 'true'],
];

const toSql = () => {
  const out = [
    '-- Generated by scripts/content/portfolio-case-studies.mts --sql',
    '-- Requires scripts/supabase/2026-12-05-portfolio-case-study-fields.sql first.',
    '-- Rewrites portfolio rows 5-8 (anonymized; images cleared because every old',
    '-- thumbnail shows the client name) and upserts the two new case studies.',
    'begin;',
  ];
  for (const e of ENTRIES) {
    const cols = columns(e);
    if (e.screenshot) {
      out.push(
        `-- ${e.slug}: upload scripts/content/portfolio-screenshots/${e.screenshot.file}${
          e.screenshot.phone ? ` and ${e.screenshot.phone.file} (phone, second)` : ''
        } and set its images by hand.`
      );
    }
    if (e.legacy) {
      out.push(
        `update public.portfolio set\n  ${cols.map(([c, v]) => `${c} = ${v}`).join(',\n  ')},\n  image = null\nwhere id = ${e.legacy.supabaseId};`
      );
    } else {
      out.push(
        `insert into public.portfolio (${cols.map(([c]) => c).join(', ')})\nvalues (${cols.map(([, v]) => v).join(', ')})\non conflict (slug) where slug is not null do update set\n  ${cols
          .filter(([c]) => c !== 'slug')
          .map(([c]) => `${c} = excluded.${c}`)
          .join(',\n  ')};`
      );
    }
  }
  out.push('commit;');
  return out.join('\n\n');
};

// ---------------------------------------------------------------------------
// Payload
// ---------------------------------------------------------------------------

const runPayload = async (apply: boolean, createMissing: boolean, remoteOk: boolean) => {
  const host = (() => {
    try {
      return new URL(process.env.DATABASE_URI ?? '').hostname;
    } catch {
      return '';
    }
  })();
  const local = host === 'localhost' || host === '127.0.0.1';
  if (apply && !local && !remoteOk) {
    console.error(
      `Refusing to write: DATABASE_URI points at ${host || '(unset)'}, not localhost.\n` +
        'This rewrites four live portfolio entries. Re-run with --remote-database once you mean it.'
    );
    process.exit(1);
  }

  const [{ getPayload }, { convertHTMLToLexical, editorConfigFactory }, { JSDOM }, config] =
    await Promise.all([
      import('payload'),
      import('@payloadcms/richtext-lexical'),
      import('jsdom'),
      import('../../payload.config').then((m) => m.default),
    ]);
  const payload = await getPayload({ config });
  const editorConfig = await editorConfigFactory.default({ config: payload.config });

  console.log(`${apply ? 'APPLY' : 'DRY RUN'} against ${host}`);

  for (const e of ENTRIES) {
    const where = e.legacy
      ? { or: [{ slug: { equals: e.slug } }, { title: { like: e.legacy.payloadTitleLike } }] }
      : { slug: { equals: e.slug } };
    const { docs } = await payload.find({
      collection: 'portfolio',
      where: where as never,
      limit: 2,
      depth: 0,
      overrideAccess: true,
    });
    if (docs.length > 1) {
      console.error(`  ${e.slug}: matched ${docs.length} entries, skipping. Resolve by hand.`);
      continue;
    }

    const data = {
      title: e.title,
      slug: e.slug,
      industry: e.industry,
      services: e.services,
      clientDescriptor: e.clientDescriptor,
      clientSize: e.clientSize,
      summary: e.summary,
      problem: e.problem,
      built: e.built,
      stack: e.stack,
      results: e.results,
      engagement: e.engagement,
      timeline: e.timeline,
      team: e.team,
      featured: e.featured,
      sortOrder: e.sortOrder,
      active: true,
      descp: convertHTMLToLexical({ editorConfig, html: e.approach, JSDOM }),
      // Old thumbnails show client names; only anonymized screenshots go back.
      images: [] as (number | string)[],
    };

    // The browser screenshot first, then the phone's, which the page shows in
    // its phone frame.
    const shots = e.screenshot ? [e.screenshot, ...(e.screenshot.phone ? [e.screenshot.phone] : [])] : [];
    const notes: string[] = [];
    for (const { file: filename, alt } of shots) {
      const found = await payload.find({
        collection: 'media',
        where: { filename: { equals: filename } } as never,
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      if (found.docs[0]) {
        data.images.push(found.docs[0].id);
        notes.push(`reuse media #${found.docs[0].id}`);
      } else if (apply) {
        const media = await payload.create({
          collection: 'media',
          data: { alt } as never,
          filePath: path.join(SCREENSHOTS, filename),
          overrideAccess: true,
        });
        data.images.push(media.id);
        notes.push(`uploaded ${filename} as media #${media.id}`);
      } else {
        notes.push(`would upload ${filename}`);
      }
    }
    const shot = notes.length ? `, screenshots: ${notes.join(', ')}` : '';

    const existing = docs[0];
    const action = existing
      ? `update #${existing.id} ("${String(existing.title).trim()}")`
      : e.legacy && !createMissing
        ? 'NOT FOUND (pass --create-missing on a local database)'
        : 'create';
    console.log(`  ${e.slug}: ${action}${shot}`);
    if (!apply || (!existing && e.legacy && !createMissing)) continue;

    if (existing) {
      await payload.update({ collection: 'portfolio', id: existing.id, data: data as never, overrideAccess: true });
    } else {
      await payload.create({ collection: 'portfolio', data: data as never, overrideAccess: true });
    }
  }
  process.exit(0);
};

// ---------------------------------------------------------------------------

const args = new Set(process.argv.slice(2));
if (args.has('--sql')) {
  process.stdout.write(`${toSql()}\n`);
} else if (args.has('--payload')) {
  await runPayload(args.has('--apply'), args.has('--create-missing'), args.has('--remote-database'));
} else {
  console.error('Pass --sql (Supabase) or --payload [--apply] (Payload). See the header.');
  process.exit(1);
}
