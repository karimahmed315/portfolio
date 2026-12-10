import type { Exhibit, Lens, LensId, Plate, Room, RoomId, SkillGroup, Story } from '../types/portfolio';

export const EMAIL = 'karim.abdou.531@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/karimabdou-';
export const GITHUB = 'https://github.com/karimahmed315';

/** Both editions are built by cv/build.sh, which publishes only after every parser check passes */
export const CV = {
  light: { file: '/cv/Karim_Abdou_CV.pdf', pages: ['/cv/cv-light-1.webp', '/cv/cv-light-2.webp'] },
  dark: { file: '/cv/Karim_Abdou_CV_Dark.pdf', pages: ['/cv/cv-dark-1.webp', '/cv/cv-dark-2.webp'] },
} as const;

export const ROOMS: Readonly<Record<RoomId, Room>> = {
  work: { id: 'work', title: 'In production' },
  method: { id: 'method', title: 'How I work' },
  growth: { id: 'growth', title: 'Growth and operations' },
  foundations: { id: 'foundations', title: 'Foundations' },
};

export const ROOM_IDS: readonly RoomId[] = ['work', 'method', 'growth', 'foundations'];

export const LENSES: readonly Lens[] = [
  {
    id: 'engineering',
    name: 'Engineering',
    blurb: 'Systems, security, shipping',
    statement: 'I take products from prototype to production, and keep them running.',
    lede: 'Sole or lead engineer on five live products at a UK fintech group in under a year: a data room platform, an iOS and Android app with its website, a startup marketplace and an investor demo.',
    plateOrder: ['data-rooms', 'app', 'launch500', 'demo'],
    storyOrder: ['measure', 'proof', 'review', 'pace'],
    growthOrder: ['search', 'social', 'documents', 'tacobell'],
    skillOrder: ['frontend', 'backend', 'cloud', 'ai', 'security', 'product'],
    roomNotes: {
      work: 'Four live products. Every plate links to the real thing, so you can check the work before you read about it.',
      method:
        'The habits behind the pace: measure first, prove it before it ships, and treat review as part of the build.',
      growth:
        'Engineering only matters if people find it and can run it. Search, launches and the documents around them.',
      foundations:
        'Where it started: a degree in electronics, a wearable tested by real users, and AI that runs on your own machine.',
    },
  },
  {
    id: 'product',
    name: 'Product & growth',
    blurb: 'Launches, audiences, search',
    statement: 'I build products people can find, trust and pay for.',
    lede: 'Relaunched 99 App’s social presence and grew Instagram from under 100 to 6,000+ followers, doubled search impressions for 99 Data Rooms, and took a startup marketplace to live payments in 15 days.',
    plateOrder: ['app', 'launch500', 'data-rooms', 'demo'],
    storyOrder: ['pace', 'review', 'measure', 'proof'],
    growthOrder: ['social', 'search', 'documents', 'tacobell'],
    skillOrder: ['product', 'frontend', 'ai', 'backend', 'security', 'cloud'],
    roomNotes: {
      work: 'Each product went from idea to something people can use, find and pay for. Every plate links to the live product.',
      method: 'How launches stay fast without breaking: a date, a plan, and proof at every step.',
      growth: 'Audiences, search rankings and the launch that turned a waitlist into users.',
      foundations:
        'Product instincts started with real users: a wearable rated Excellent and a tool built for music producers.',
    },
  },
  {
    id: 'operations',
    name: 'Operations & delivery',
    blurb: 'Process, compliance, people',
    statement: 'I turn messy work into systems that run, from a restaurant floor to a fintech launch.',
    lede: 'Promoted to Shift Manager at Taco Bell, then Marketing Lead, now owning releases, UK GDPR compliance, and board and investor materials across a fintech group.',
    plateOrder: ['launch500', 'data-rooms', 'app', 'demo'],
    storyOrder: ['proof', 'pace', 'review', 'measure'],
    growthOrder: ['documents', 'tacobell', 'social', 'search'],
    skillOrder: ['security', 'product', 'cloud', 'backend', 'frontend', 'ai'],
    roomNotes: {
      work: 'Delivery with real users, store reviewers and security questions involved. Every plate links to the live product.',
      method: 'Process that makes speed safe: release windows, tests that prove access rules, and restore drills.',
      growth: 'Writing things down so other people can act on them, and the shift floor where I learned to run a team.',
      foundations: 'A systems degree and two projects that joined hardware, software and real users.',
    },
  },
];

export const LENS_IDS: readonly LensId[] = LENSES.map((l) => l.id);

const desk = (base: string, alt: string) => ({ base, widths: [800, 1600] as const, ratio: 1.6, alt });
const phone = (base: string, alt: string) => ({ base, widths: [360, 600] as const, ratio: 0.4614, alt });

export const PLATES: readonly Plate[] = [
  {
    id: 'data-rooms',
    title: '99 Data Rooms',
    where: '99datarooms.com',
    kind: 'web',
    year: '2026',
    outcome: 'A UK virtual data room platform, taken from a founder prototype to a live product.',
    figure: { value: '4 months', label: 'from founder prototype to production' },
    stack: 'Next.js, TypeScript, PostgreSQL, Cloudflare, AWS, Model Context Protocol',
    role: 'Sole engineer',
    status: 'Live. LaunchBuff Tournament #7 Champion (community vote of 32). Listed in the Official MCP Registry.',
    credit: 'The CEO built the first prototype.',
    story: {
      problem: 'A founder prototype with no security model, for documents that are confidential by definition.',
      did: 'Made the database itself enforce who can see each file, with automated tests proving it on every change and a tamper-evident trail of every access. Added e-signatures, LLM-powered legal drafting, billing, and a secure MCP server so AI assistants can work inside a data room with the owner’s consent.',
      result:
        'A live UK product, named LaunchBuff Tournament #7 Champion by community vote and listed in the Official MCP Registry. Search impressions roughly doubled in six weeks.',
    },
    shots: [desk('dr-desk', '99 Data Rooms home page: Send it. And watch it being read.')],
    proof: [
      { label: '99datarooms.com', url: 'https://99datarooms.com' },
      { label: 'LaunchBuff Tournament #7', url: 'https://launchbuff.com/tournaments/7' },
      { label: 'Official MCP Registry', url: 'https://registry.modelcontextprotocol.io' },
    ],
  },
  {
    id: 'app',
    title: '99 App',
    where: 'App Store and Google Play',
    kind: 'phones',
    year: '2026',
    outcome:
      'A Sharia-aligned fintech app, launched on the App Store and Google Play, with its website rebuilt alongside.',
    figure: { value: '1,550+', label: 'people on the waitlist, public count' },
    stack: 'React, TypeScript, cross-platform iOS and Android, PostgreSQL, Firebase, Next.js',
    role: 'Lead engineer',
    status: 'Live on the App Store (99 App UK) and Google Play, rated 5.0. Website at 99app.co.uk.',
    credit: 'Mohamed built the first Zakat and screening engines and the Kotlin Multiplatform rewrite.',
    story: {
      problem: 'A finance app that handles faith-related data has to pass two strict reviews: Apple’s, and UK GDPR’s.',
      did: 'Owned the build, signing and release pipeline for both stores, built explicit consent for special-category data, data subject rights and push notifications end to end, and rebuilt the website on Next.js and Cloudflare.',
      result:
        'Approved and live on both stores in July 2026, launched to a waitlist of about 1,400 that has kept growing since.',
    },
    shots: [
      phone('app-1-home', '99 App on the App Store: Climb the queue, showing a waitlist standing of number one'),
      phone('app-2-invest-screening', '99 App on the App Store: Own what you believe in, showing company screening'),
      phone('app-3-standing', '99 App on the App Store: Better, together, showing referrals'),
    ],
    proof: [
      { label: 'App Store', url: 'https://apps.apple.com/gb/app/99-app-uk/id6763329010' },
      { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.app99.app' },
      { label: '99app.co.uk', url: 'https://99app.co.uk' },
    ],
  },
  {
    id: 'launch500',
    title: 'Launch500',
    where: 'launch500.com',
    kind: 'web',
    year: '2026',
    outcome: 'A startup software directory, from a front-end prototype to live payments in 15 days.',
    figure: { value: '15 days', label: 'from first commit to live payments' },
    stack: 'Next.js, TypeScript, PostgreSQL, Stripe, Cloudflare',
    role: 'Planned and built production',
    status: 'Live, with payments since 1 Oct 2026.',
    credit: 'The CEO built the front-end prototype.',
    story: {
      problem: 'A one-day front-end prototype and a launch date.',
      did: 'Wrote the production plan as the first pull request, then built the database security, Stripe payments and a guarded release pipeline, plus llms.txt and a read-only MCP server so AI search can read the catalogue.',
      result:
        'Taking payments 15 days after the first commit, then 14 releases in its first two weeks. Billed server requests cut by 99.8% along the way.',
    },
    shots: [desk('l500-desk', 'Launch500 home page: the startups building software worth paying for')],
    proof: [
      { label: 'launch500.com', url: 'https://launch500.com' },
      { label: 'llms.txt', url: 'https://launch500.com/llms.txt' },
    ],
  },
  {
    id: 'demo',
    title: '99 App demo',
    where: 'Interactive prototype',
    kind: 'phones',
    year: '2026',
    outcome: 'An interactive neobank prototype that gave investors a product to hold before the app existed.',
    figure: { value: '42', label: 'screens, built to WCAG AA' },
    stack: 'React, TypeScript, Capacitor',
    role: 'Designed and built it',
    status: 'Live demo.',
    story: {
      problem: 'Investors were being asked to back an app they could not yet hold.',
      did: 'Designed and built a navigable prototype of the whole product: a navigation dial, shared spaces, settle-up, cards and chat-to-pay, built to WCAG AA.',
      result: 'A live demo used in investor conversations, and the reference the real app was built against.',
    },
    shots: [
      phone('demo-2', '99 App demo home screen with balance, transactions and the navigation dial'),
      phone('demo-3', '99 App demo Settle screen for paying people back'),
      phone('demo-4', '99 App demo Cards screen'),
    ],
    proof: [{ label: 'Open the demo', url: 'https://99app-demo-prototype.99ft.workers.dev' }],
  },
];

export const STORIES: readonly Story[] = [
  {
    id: 'measure',
    title: 'Measure before fixing',
    body: 'Launch500’s server bill was climbing. I measured it, traced it to the framework pre-loading every linked page in the background, fixed it and added a test so it cannot come back.',
  },
  {
    id: 'proof',
    title: 'Prove it before it ships',
    body: 'Nothing reaches production on trust. Every change runs automated tests, including tests that prove who can see each file; releases go out in set windows; backups are restored on a schedule to prove they work; and every incident ends with a guard so it cannot happen twice.',
  },
  {
    id: 'review',
    title: 'Treat review as part of the build',
    body: '99 App handles faith-related data, and Apple’s review turned it down twice. I reframed how the app explains itself, kept explicit consent in the flow, and the third build was approved on 29 July 2026.',
  },
  {
    id: 'pace',
    title: 'Fifteen days to payments',
    body: 'Launch500 began as a front-end prototype. The production plan became the first pull request, and payments went live 15 days later.',
  },
];

export const GROWTH: readonly Exhibit[] = [
  {
    id: 'social',
    title: '99 App’s social relaunch',
    year: 'Jan 2026 to now',
    role: 'Marketing Lead and CEO Associate, then Product Engineer',
    body: 'I restarted 99 App’s Instagram and LinkedIn from the ground up: a brand identity, content pillars, and the marketing and brand playbook behind them. Instagram has grown from under 100 followers since.',
    figure: { value: '6,264', label: 'Instagram followers, Oct 2026' },
    proof: [{ label: '@99appuk', url: 'https://www.instagram.com/99appuk/' }],
  },
  {
    id: 'search',
    title: 'Search and AI visibility for 99 Data Rooms',
    year: 'Sep to Oct 2026',
    role: 'Led SEO and AI search optimisation',
    body: 'Built an agent-ready web layer (llms.txt, structured data, a public MCP endpoint) and the content behind it. In six weeks, pages in Google’s index rose 65%, impressions roughly doubled and average ranking moved from page four to page two. Microsoft Copilot cited the site about 3,100 times.',
    note: 'Most clicks are still brand searches; measured weekly in Search Console, Bing and Ahrefs.',
    figure: { value: '+65%', label: 'pages in Google’s index in six weeks' },
    proof: [{ label: 'llms.txt', url: 'https://99datarooms.com/llms.txt' }],
  },
  {
    id: 'documents',
    title: 'Board, investor and security documents',
    year: '2026',
    role: 'Author',
    body: 'Product specifications, architecture reviews, pricing strategy, board and investor materials, a data protection impact assessment, and security questionnaires that let enterprise buyers say yes.',
  },
  {
    id: 'tacobell',
    title: 'Taco Bell',
    year: 'Oct 2023 to Jul 2025',
    role: 'Promoted from Team Member to Shift Manager',
    body: 'Ran front- and back-of-house teams through peak service in a high-volume restaurant: staffing, cash handling, real-time problem-solving and training new starters.',
    figure: { value: '10+', label: 'team members trained' },
  },
];

export const FOUNDATIONS: readonly Exhibit[] = [
  {
    id: 'degree',
    title: 'BEng (Hons) Electronic and Computer Engineering',
    year: '2022 to 2025',
    role: 'University of Nottingham, IET-accredited',
    body: 'Hardware and software in one degree, which is why I design systems from the sensor to the screen. Member of the IET, working towards Chartered Engineer.',
  },
  {
    id: 'manageme',
    title: 'ManageMe',
    year: '2024 to 2025',
    role: 'Lead developer',
    body: 'An assistive system that joins a wearable device, backend services and a database, so data moves reliably from the sensor to the screen. Tested with people outside the project.',
    figure: { value: '86.25', label: 'System Usability Scale, rated Excellent' },
  },
  {
    id: 'sms',
    title: 'Sort My Samples',
    year: '2025 to now',
    role: 'Founder and developer',
    body: 'Local-first AI search for music producers’ own sample libraries: find sounds by description, by similarity, or by the key and tempo that fit a track. Audio-language embeddings and on-device key and tempo detection; a rebuild is under way with an MCP interface so AI agents can search libraries too.',
    proof: [{ label: 'sortmysamples.netlify.app', url: 'https://sortmysamples.netlify.app' }],
  },
  {
    id: 'projects',
    title: 'Engineering and machine learning',
    year: '2023 to 2025',
    role: 'University and personal projects',
    body: 'An embedded C heart-rate monitor with a real-time FFT, C++ performance work with OpenMP (3.8x faster), a YOLOv5 computer-vision detector, a Transformer text classifier in PyTorch and energy-demand forecasting.',
    proof: [{ label: 'github.com/karimahmed315', url: GITHUB }],
  },
];

export const SKILLS: readonly SkillGroup[] = [
  {
    id: 'frontend',
    name: 'Frontend and mobile',
    items:
      'React, Next.js, TypeScript, Tailwind CSS, cross-platform iOS and Android, App Store and Google Play releases',
  },
  {
    id: 'backend',
    name: 'Backend and data',
    items: 'PostgreSQL, REST APIs, serverless and edge functions, webhooks, job queues and scheduling',
  },
  {
    id: 'cloud',
    name: 'Cloud and delivery',
    items: 'AWS, Cloudflare, CI/CD with GitHub Actions, release management, backups and recovery',
  },
  {
    id: 'ai',
    name: 'AI and ML',
    items:
      'LLM application development, AI agents and tool use, Model Context Protocol, PyTorch, scikit-learn, computer vision, NLP',
  },
  {
    id: 'security',
    name: 'Security and compliance',
    items: 'Access control, authentication (MFA, OAuth), UK GDPR, DPIAs, payments (Stripe), automated testing',
  },
  {
    id: 'product',
    name: 'Product and growth',
    items: 'Product specification, pricing, investor and board communication, SEO and AI search, brand strategy',
  },
];

export const LANGUAGES = 'English (fluent), Arabic (fluent), Spanish (conversational)';

export const CHECKS = [
  { label: 'App Store', url: 'https://apps.apple.com/gb/app/99-app-uk/id6763329010' },
  { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.app99.app' },
  { label: '99datarooms.com', url: 'https://99datarooms.com' },
  { label: 'launch500.com', url: 'https://launch500.com' },
  { label: 'GitHub', url: GITHUB },
] as const;
