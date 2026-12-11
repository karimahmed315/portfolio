/**
 * Chapters 1 to 4. Copy rules: outcomes first, British English, no em dashes, the system rather than the tools that
 * wrote the code, 87 production releases as the only volume figure, no money or user figures, no customer names.
 */

export interface Proof {
  label: string;
  url: string;
}

export interface Chapter {
  product: string;
  title: string;
  lede: string;
  beats: readonly string[];
  proof: readonly Proof[];
}

export const BUILD: Chapter = {
  product: '99 Data Rooms',
  title: 'Built from a founder’s prototype.',
  lede: 'The founder put the first prototype online on 16 June 2026. I have been its engineer since, turning it into a secure place to share, sign and track the documents behind a deal.',
  beats: [
    'The database itself decides who can see each file, and tests prove it on every change.',
    'Every access leaves a tamper-evident trail.',
    'AI redaction, e-signatures and legal drafting are built in.',
    'Customers’ AI assistants can work inside their data rooms, through a server listed in the Official MCP Registry.',
    'Named LaunchBuff Tournament #7 Champion by community vote.',
  ],
  proof: [
    { label: '99datarooms.com', url: 'https://99datarooms.com' },
    { label: 'Official MCP Registry', url: 'https://registry.modelcontextprotocol.io' },
    { label: 'LaunchBuff Tournament #7', url: 'https://launchbuff.com/tournaments/7' },
  ],
};

/** The two dated screens the Build scene wipes between */
export const BUILD_SCREENS = {
  before: { date: '16 June 2026', label: 'The founder’s prototype' },
  after: { date: '11 December 2026', label: 'In production' },
} as const;

export const SHIP: Chapter = {
  product: '99 App',
  title: 'Approved on the third try.',
  lede: '99 App is a Sharia-aligned finance app, so it handles data that UK GDPR treats as special. Apple turned it down twice. I reworked how the app explains itself, kept explicit consent in the flow, and the third build was approved on 29 July 2026.',
  beats: [
    'Explicit consent for special-category data, asked for in the flow.',
    'Data rights requests and push notifications, end to end.',
    'Referral tracking that survives the app-store install.',
    'Live on the App Store and Google Play, rated 5.0.',
  ],
  proof: [
    { label: 'App Store', url: 'https://apps.apple.com/gb/app/99-app-uk/id6763329010' },
    { label: 'Google Play', url: 'https://play.google.com/store/apps/details?id=com.app99.app' },
    { label: '99app.co.uk', url: 'https://99app.co.uk' },
  ],
};

/** App Store review rounds, in order */
export const REVIEWS = [
  { label: 'First build', result: 'Not approved' },
  { label: 'Second build', result: 'Not approved' },
  { label: 'Third build', result: 'Approved, 29 July 2026' },
] as const;

export const LAUNCH: Chapter = {
  product: 'Launch500',
  title: 'Fifteen days to live payments.',
  lede: 'Launch500 began as a one-day front-end prototype with a launch date. I wrote the production plan as the first pull request, then built the database security, Stripe payments and a guarded release pipeline.',
  beats: [
    'Taking payments 15 days after the first commit.',
    'Fourteen releases in its first two weeks.',
    'llms.txt and a read-only MCP server, so AI search can read the catalogue.',
  ],
  proof: [
    { label: 'launch500.com', url: 'https://launch500.com' },
    { label: 'llms.txt', url: 'https://launch500.com/llms.txt' },
  ],
};

export const LAUNCH_DAYS = 15;
export const PAYMENTS_LIVE = '1 October 2026';

export const SCALE: Chapter = {
  product: 'Launch500',
  title: 'Measured, traced, cut by 99.8%.',
  lede: 'Launch500’s server bill was climbing. I measured it before touching anything and traced it to the framework pre-loading every linked page in the background. The fix took billed requests from 52,714 to 109 every 15 seconds.',
  beats: ['Measure first, then fix the cause, not the symptom.', 'A test now fails the build if it ever comes back.'],
  proof: [],
};

export const SCALE_NUMBERS = { before: 52714, after: 109, cut: '99.8%', window: 'every 15 seconds' } as const;
