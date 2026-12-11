/**
 * Chapter 5, Grow. Source: 99 Data Rooms' growth export of 11 Dec 2026 (Search Console, the git history of the
 * production branch, the public MCP Registry, the ads platforms' own rates). Only rates, positions, trends and the
 * shipped-work timeline appear here: absolute traffic figures are the company's to publish.
 */

export const GROW = {
  product: '99 Data Rooms',
  title: 'Getting it found.',
  lede: 'A product nobody can find is not finished. Since launch in June I have run search, AI answers and ads for 99 Data Rooms, and built the tools to measure them honestly.',
} as const;

/** Impression-weighted average Google position by month (Search Console). Lower is better. */
export const POSITION = [
  { month: 'Jul', value: 62.2 },
  { month: 'Aug', value: 55.6 },
  { month: 'Sep', value: 21.1 },
  { month: 'Oct', value: 23.8 },
  { month: 'Nov', value: 21.8 },
  { month: 'Dec', value: 15.9 },
] as const;

export const SEARCH = {
  title: 'From page seven to page two.',
  body: 'Average position in Google, by month, from July to early December 2026. Pages in Google’s index grew from 23 to 316 over the same months.',
} as const;

/** What was shipped for AI search, by the date it reached production */
export const ANSWERS = {
  title: 'Easy for AI assistants to read, trust and cite.',
  body: 'Generative and answer engine optimisation, shipped as product work.',
  timeline: [
    { date: '16 Jun', text: 'llms.txt and structured data from the first release' },
    { date: '21 Jul', text: 'Explicit access for AI crawlers, and Markdown twins of every page' },
    { date: '23 Jul', text: 'A public MCP server that answers product questions from the source' },
    { date: '7 Aug', text: 'A signed-in connector, so an assistant can work in a customer’s own rooms' },
    { date: '28 Sep', text: 'Listed in the Official MCP Registry' },
    { date: '16 Nov', text: 'A test that fails the build if llms.txt claims anything not live' },
  ],
} as const;

export const ADS = {
  title: 'Three ad platforms, one honest view.',
  body: 'Meta, LinkedIn and Google, each wired the same way: a tag that loads only after a visitor consents, plus a server-side upload of sign-ups. The staff console puts every channel side by side, each figure with its source and age.',
  rates: [
    { value: '11.6 to 18.4%', label: 'Google Ads click-through, weekly, November to December' },
    { value: '0.4% to 2.0%', label: 'LinkedIn click-through, over its first four weeks' },
  ],
  shot: {
    base: '/shots/staff-console-sample',
    widths: [800, 1600],
    width: 1600,
    height: 1060,
    alt: 'The staff console’s every-platform view: Meta, Google, LinkedIn, outbound email, organic search and direct visits side by side, with clicks, click-through and sign-ups. Sample data with the money columns blurred.',
    caption: 'Staff console, every-platform view. Sample data, money columns blurred.',
  },
} as const;

export const SOCIAL = {
  value: '6,000+',
  body: 'Instagram followers for 99 App, from under 100 when I restarted it in January 2026.',
  proof: { label: '@99appuk', url: 'https://www.instagram.com/99appuk/' },
} as const;
