/** Chapter 6, Run: how I work, as three short films. Each step has a caption for the film and a detail on click. */

export type FilmVisual = 'releases' | 'backups' | 'switches';

export interface FilmStep {
  /** Label, shown with a colon in the detail */
  t: string;
  /** Caption while the film plays */
  s: string;
  /** What actually happens there, shown when the step is selected */
  d: string;
}

export interface Film {
  id: string;
  title: string;
  visual: FilmVisual;
  steps: readonly FilmStep[];
  /** The final frame's line; {n} is replaced by the live count where the visual counts */
  closing: string;
  /** Plain caption under the visual */
  note: string;
}

export const RUN = {
  title: 'How I work.',
  lede: 'Three habits keep the products running. Each plays as a short film; then select any step to see what happens there.',
  hiring:
    'I also ran the technical hiring round for a full-stack engineer: the CV shortlist, the interview scripts, a written test and its grading.',
} as const;

export const RELEASES = 87;

export const FILMS: readonly Film[] = [
  {
    id: 'prove',
    title: 'Prove it before it ships.',
    visual: 'releases',
    steps: [
      {
        t: 'Review',
        s: 'Someone other than the author reviews every change.',
        d: 'Every change gets an independent review before it can merge, and nothing merges while a comment is still open.',
      },
      {
        t: 'Checks',
        s: 'Required checks have to pass.',
        d: 'Required checks run on every change, from type checks to end-to-end tests in a real browser. One red check blocks the merge.',
      },
      {
        t: 'Staging',
        s: 'It runs on staging first.',
        d: 'The change runs on staging first, set up like production, so problems surface where no customer can see them.',
      },
      {
        t: 'Sign-off',
        s: 'Nothing ships without my sign-off.',
        d: 'Nothing reaches production without my approval. I check what changed, what it touches and how it would be rolled back.',
      },
      {
        t: 'Production',
        s: 'Shipped.',
        d: 'Released, and watched after release. Every incident ends with a fix that stops it happening twice.',
      },
    ],
    closing: '<b>Shipped:</b> {n} production releases so far. Select a step to see what happens there.',
    note: `Each line is one production release. ${RELEASES} so far.`,
  },
  {
    id: 'secure',
    title: 'Secure by default.',
    visual: 'backups',
    steps: [
      {
        t: 'Passkeys',
        s: 'People sign in with a passkey.',
        d: 'Passkeys let people sign in with their device instead of a password, which leaves nothing to phish or reuse.',
      },
      {
        t: 'MFA',
        s: 'Multi-factor authentication is mandatory.',
        d: 'Multi-factor authentication is mandatory rather than a setting people can skip, and it works with passkeys.',
      },
      {
        t: 'Access',
        s: 'The database decides who sees what.',
        d: 'Access rules live in the database itself, not only in the app, and automated tests prove them on every change.',
      },
      {
        t: 'Backups',
        s: 'Encrypted backups run every night.',
        d: 'Encrypted backups run every night and are kept off-site, away from the systems they protect.',
      },
      {
        t: 'Restore drill',
        s: 'And they are restored, to prove they work.',
        d: 'A backup only counts once it has been restored. Restores run on a schedule and are checked, so recovery is practised, not hoped for.',
      },
    ],
    closing: '<b>Restored and checked.</b> Working towards Cyber Essentials. Select a step to see what happens there.',
    note: 'Each mark is one nightly backup. The drill restores one and checks it.',
  },
  {
    id: 'rules',
    title: 'Rules into product.',
    visual: 'switches',
    steps: [
      {
        t: 'UK GDPR',
        s: 'UK GDPR, built in rather than bolted on.',
        d: 'Data rights requests work end to end inside the product, agreed with the data protection officer.',
      },
      {
        t: 'Consent',
        s: 'Consent is asked for, not assumed.',
        d: 'Explicit consent for special-category data, in the flow rather than in a policy. Ad tags load only after a visitor agrees.',
      },
      {
        t: 'Subscriptions',
        s: 'Subscription rules become product behaviour.',
        d: 'The DMCC Act’s subscription rules, turned into how the product behaves rather than a page nobody reads.',
      },
      {
        t: 'Online safety',
        s: 'Online safety, worked into the product.',
        d: 'Online safety duties, worked into the product with the data protection officer.',
      },
    ],
    closing:
      '<b>In the product:</b> every rule became a switch, a screen or an email. Select a step to see what happens there.',
    note: 'Each switch is a rule that now lives in the product.',
  },
];
