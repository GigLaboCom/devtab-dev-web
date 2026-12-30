/**
 * The Markdown twins of the indexed pages: the same page as plain Markdown,
 * for AI agents, at `<page>/index.md` (llmstxt.org's form for an address
 * without a file name) and at `<page>.md` (the form crawlers try), in every
 * locale. The site's server answers them (`src/pages/[...twin].md.ts`) from
 * the catalogues and the build's values, as the pages are built, so a twin
 * never says what its page does not; it sends them with `twinHeaders`,
 * which a static file could not carry. The head of every indexed page links
 * its twin (`rel="alternate"`, `type="text/markdown"`), /llms.txt names
 * them, and the sitemap never lists them: a twin is not a page of its own,
 * and its `Link: rel="canonical"` header says which page it stands for.
 *
 * A twin: front matter (title, description, canonical URL, locale, date),
 * one `#` heading, a few lines saying what it is, the description, the
 * page's body as `bodies` builds it from the catalogue, and links to the
 * page, its other languages and /llms.txt. Every link is absolute: a twin
 * is read away from the site. The framing lines are English, for agents,
 * like /llms.txt; the page's own words are its locale's.
 *
 * Pure, no Astro import: the route passes the addresses and the catalogue.
 */
import type { Locale } from '../i18n/config.ts';
import type { Messages } from '../i18n/messages/en.ts';
import type { SiteCatalogue, SitePlan } from './api/client.ts';
import { defaultHeroVariant, heroExperimentLocales, heroLines, type HeroCopy } from './heroExperiment.ts';
import { agentFileCache } from './llms.ts';
import { legalValues, type Operator } from './operator.ts';
import type { PageId } from './pages.ts';
import { formatPrice } from './price.ts';
import type { IndexedPage } from './seo.ts';
import type { ServerPageId } from './serverPages.ts';
import { firefoxStoreUrl } from './store.ts';
import { stores } from './storeLinks.ts';

/** A page's twin's address, from the page's own (which ends with `/`). */
export const twinUrl = (pageUrl: string) => `${pageUrl}index.md`;

/**
 * The site paths a page's twin is served at, without the leading slash:
 * `cookies/index.md` and `cookies.md`; the default locale's home page at
 * `index.md` and `.md` (its address with `.md` appended).
 */
export function twinPaths(localePrefix: string, path: string): string[] {
  const base = `${localePrefix}${path}`.replace(/\/$/, '');
  return base === '' ? ['index.md', '.md'] : [`${base}/index.md`, `${base}.md`];
}

/**
 * The headers of a twin. `text/markdown` is what agents look for, and
 * `inline` keeps a browser showing it rather than downloading it.
 * `Link` names the page the twin stands for (`canonical`: search engines
 * index the page, not the twin) and the map of the site (`describedby`,
 * llmstxt.org's header form); the addresses are percent-encoded, as a
 * header must be. No `X-Robots-Tag: noindex`: an agent that honours it
 * would refuse the file made for it, and `canonical` already keeps the twin
 * out of search results. CORS is open: an agent in a browser reads it from
 * another origin, and the text is public. A twin is cached as long as
 * /llms.txt, unless its page is live (`cache`: the plans page's).
 */
export function twinHeaders(
  locale: string,
  pageUrl: string,
  llmsUrl: string,
  cache: string = agentFileCache,
): Record<string, string> {
  return {
    'Content-Type': 'text/markdown; charset=utf-8',
    'Content-Disposition': 'inline',
    'Content-Language': locale,
    Link: `<${encodeURI(pageUrl)}>; rel="canonical", <${encodeURI(llmsUrl)}>; rel="describedby"`,
    'X-Content-Type-Options': 'nosniff',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': cache,
  };
}

/**
 * The cache of the plans page's twin, the page's own (`/pro/`): its plans
 * come from the API on each request, so it is kept no longer than the page.
 * When the API cannot give them, both answer 503 with `no-store`.
 */
export const liveTwinCache = 'public, max-age=300';

/** What an address that ends with `.md` but is no twin answers: a plain 404, never a page an agent would quote. */
export function twinNotFound(): Response {
  return new Response('Not found\n', {
    status: 404,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'X-Content-Type-Options': 'nosniff' },
  });
}

export interface TwinInput {
  locale: Locale;
  page: IndexedPage;
  t: Messages;
  /** A page's absolute URL in a locale. */
  url: (locale: string, path: string) => string;
  /** Every locale and its own name, the default first. */
  languages: readonly { locale: string; name: string }[];
  /** Every indexed page, for the home page's list. */
  pages: readonly IndexedPage[];
  /** The address of /llms.txt. */
  llms: string;
  /** Whether the build has analytics (the cookie policy then lists Google Analytics' cookies). */
  analytics: boolean;
  /** Who provides the site, as the build read it (src/lib/operator.ts): the legal notice and the legal texts name it. */
  operator: Operator;
  /**
   * The plans page's twin only: the plans' catalogue in its locale, as the
   * page reads it from the API on the same request (`plans` of
   * src/lib/api/client.ts); null when the API could not give it.
   */
  plans?: SiteCatalogue | null;
}

/** Text from a catalogue, safe in a Markdown paragraph: no markup of its own. */
export const plain = (text: string) => text.replace(/([\\`*_[\]<>|])/g, '\\$1');
/** Inline code, for names a page sets in a monospace face. */
const code = (text: string) => `\`${text.replace(/`/g, "'")}\``;
export const cell = (text: string) => plain(text).replace(/\n/g, ' ');

type Body = (input: TwinInput) => string[];

/** A catalogue string with its `{placeholders}` filled in (as `fill` of src/i18n, which imports Astro). */
const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => values[name] ?? whole);

interface LegalDocument {
  updated: string;
  intro: string;
  sections: readonly { heading: string; paragraphs: readonly string[]; items: readonly string[] }[];
}

/** A legal document of the catalogues (the terms, the privacy policy), its placeholders filled from the deployment. */
function legalBody(document: LegalDocument, who: Operator): string[] {
  const text = (value: string) => plain(fill(value, legalValues(who)));
  return [
    plain(document.updated),
    '',
    text(document.intro),
    ...document.sections.flatMap((section, i) => [
      '',
      `## ${i + 1}. ${plain(section.heading)}`,
      ...section.paragraphs.flatMap(paragraph => ['', text(paragraph)]),
      ...(section.items.length > 0 ? ['', ...section.items.map(item => `- ${text(item)}`)] : []),
    ]),
  ];
}

/**
 * The plans page's body: what `/pro/` shows of the same catalogue
 * (src/pages/[...locale]/pro/index.astro), in its order: whether purchases
 * are open, the trial, then each plan with its price and period, the steps
 * of a team plan's price, its summary, price note, what it includes, and
 * its way to buy. A plan whose texts are not in the twin's language (the
 * catalogue has a plan's English texts at least) keeps its English ones, as
 * on the page, and the twin says so in its English framing. Prices are only
 * the catalogue's: none of them is ever written here.
 */
function proBody({ locale, t, url, plans: catalogue }: TwinInput): string[] {
  const p = t.pages.pro;
  if (!catalogue) return [plain(p.unavailable)];
  const cards = catalogue.plans;
  if (cards.length === 0) return [plain(p.empty)];
  const open = cards.some(plan => plan.kind === 'paid' && plan.available);
  /** A free plan's price: zero in the paid plans' currency. */
  const zero = cards.find(plan => plan.price)?.price?.currency;
  const others = [...new Set(cards.map(plan => plan.locale).filter(other => other !== locale))];
  const period = (plan: SitePlan) =>
    plan.term === 'lifetime'
      ? p.once
      : plan.minMembers == null
        ? plan.term === 'year'
          ? p.perYear
          : p.perMonth
        : plan.term === 'year'
          ? p.perMemberYear
          : p.perMemberMonth;
  const steps = (plan: SitePlan) => {
    if (!plan.tiers || !plan.price) return [];
    const currency = plan.price.currency;
    return plan.tiers.slice(1).map((tier, index) => {
      const from = (plan.tiers?.[index]?.upTo ?? 0) + 1;
      return fill(p.fromMembers, {
        price: formatPrice({ amount: tier.amount, currency }, locale),
        count: String(from),
      });
    });
  };
  const card = (plan: SitePlan, level: string): string[] => [
    '',
    `${level} ${plain(plan.name)}`,
    ...(plan.badge ? ['', `*${plain(plan.badge)}*`] : []),
    '',
    plan.price
      ? `**${plain(formatPrice(plan.price, locale))}** ${plain(p.plusVat)} ${plain(period(plan))}`
      : `**${plain(zero ? formatPrice({ amount: 0, currency: zero }, locale) : p.free)}**`,
    ...(steps(plan).length > 0 ? ['', ...steps(plan).map(step => `- ${plain(step)}`)] : []),
    ...(plan.summary ? ['', plain(plan.summary)] : []),
    ...(plan.priceNote ? ['', plain(plan.priceNote)] : []),
    ...(plan.includes.length > 0 ? ['', ...plan.includes.map(line => `- ${plain(line)}`)] : []),
    '',
    plan.kind !== 'paid'
      ? plain(p.freeNote)
      : plan.available
        ? `[${plain(fill(p.choose, { name: plan.name }))}](${url(locale, 'pro/checkout/')}?${new URLSearchParams({ plan: plan.id })})`
        : plain(p.soon),
  ];
  const personal = cards.filter(plan => plan.minMembers == null);
  const teams = cards.filter(plan => plan.minMembers != null);
  return [
    ...(open ? [] : [plain(p.notOpen), '']),
    ...(catalogue.trialDays != null
      ? [
          `${plain(fill(p.trial, { days: String(catalogue.trialDays) }))} [${plain(p.trialStart)}](${url(locale, 'pro/trial/')})`,
          '',
        ]
      : []),
    `The plans as the live catalogue gives them at the time of this request; prices in the currency the catalogue states.${
      others.length > 0 ? ` Texts not yet written in ${locale} are in ${others.join(', ')}, as on the page.` : ''
    }`,
    ...personal.flatMap(plan => card(plan, '##')),
    ...(teams.length > 0
      ? ['', `## ${plain(p.teamsHeading)}`, '', plain(p.teamsIntro), ...teams.flatMap(plan => card(plan, '###'))]
      : []),
  ];
}

/**
 * The home page's body: the sections of src/pages/[...locale]/index.astro in
 * their order, from `landing`. The hero is the one in the page's HTML: the
 * experiment's default variant in its languages, `landing.hero` elsewhere.
 * The buttons, the pictures, the companion's downloads and the card that
 * leads to Text Diff's page stay on the page.
 */
function homeBody(locale: Locale, t: Messages): string[] {
  const l = t.landing;
  const experiment = heroExperimentLocales.includes(locale);
  const hero: HeroCopy = experiment ? l.heroVariants[defaultHeroVariant] : l.hero;
  const heading = (...parts: string[]) => `## ${plain(parts.join(' '))}`;
  return [
    `**${plain(
      heroLines(hero)
        .map(line => line.text)
        .join(' '),
    )}**`,
    '',
    plain(hero.sub),
    '',
    `${plain(l.tools.label)}: ${l.tools.items.map(plain).join(', ')}.`,
    '',
    heading(l.features.title1, l.features.title2),
    '',
    plain(l.features.body),
    ...l.features.items.flatMap(item => ['', `### ${plain(item.title)}`, '', plain(item.body)]),
    '',
    heading(l.how.title1, l.how.titleEm, l.how.title2),
    '',
    plain(l.how.body),
    '',
    ...l.how.steps.map((step, i) => `${i + 1}. **${plain(step.title)}.** ${plain(step.body)}`),
    '',
    heading(l.review.title1, l.review.title2),
    '',
    plain(l.review.body),
    '',
    ...l.review.points.map(point => `- ${plain(point)}`),
    '',
    heading(l.companion.title1, l.companion.title2),
    '',
    plain(l.companion.body),
    '',
    heading(l.plans.title1, l.plans.title2),
    '',
    plain(l.plans.body),
    '',
    `### ${plain(l.plans.freeName)}`,
    '',
    plain(l.plans.freeNote),
    '',
    ...l.plans.freeFeatures.map(feature => `- ${plain(feature)}`),
    '',
    `### ${plain(l.plans.proName)}`,
    '',
    plain(l.plans.proNote),
    '',
    ...l.plans.proFeatures.map(feature => `- ${plain(feature)}`),
    '',
    heading(l.footer.install),
    '',
    ...stores.map(store => `- [${plain(store.name)}](${store.url})`),
  ];
}

/**
 * The page about Firefox (src/pages/[...locale]/firefox/index.astro), in its order. The guide it links is written in
 * English only for now, so its links name the English pages, as the page's own do.
 */
function firefoxBody({ locale, t, url }: TwinInput): string[] {
  const f = t.pages.firefox;
  const guide = (words: string, path: string) => `[${plain(words)}](${url('en', path)})`;
  const { terminal, projects, compare, tools } = f.have;
  return [
    `**${plain(f.heading)}**`,
    '',
    plain(f.lead),
    '',
    plain(f.needs),
    '',
    ...(firefoxStoreUrl ? [`[${plain(f.button)}](${firefoxStoreUrl})`, ''] : []),
    `## ${plain(f.setUpTitle)}`,
    '',
    ...f.setUp.map((step, i) => {
      const at = [undefined, 'docs/companion/install/', 'docs/getting-started/'][i];
      const more = step.link && at ? ` ${guide(step.link, at)}` : '';
      return `${i + 1}. **${plain(step.title)}.** ${plain(step.body)}${more}`;
    }),
    '',
    `## ${plain(f.haveTitle)}`,
    '',
    `- **${plain(terminal.title)}.** ${plain(terminal.body)} ${guide(terminal.link, 'docs/terminal/')}`,
    `- **${plain(projects.title)}.** ${plain(projects.body)} ${guide(projects.link, 'docs/projects/')}`,
    `- **${plain(compare.title)}.** ${plain(compare.body)}`,
    `- **${plain(tools.title)}.** ${plain(tools.body)} [${plain(tools.link)}](${url(locale, 'tools/')})`,
    '',
    `## ${plain(f.differsTitle)}`,
    '',
    ...f.differs.map(item => `- ${plain(item)}`),
    '',
    `## ${plain(f.reachTitle)}`,
    '',
    plain(f.reach),
    '',
    `| ${cell(f.reachFrom)} | ${cell(f.reachWorks)} |`,
    '| --- | --- |',
    ...f.reachRows.map(row => `| ${cell(row.from)} | ${cell(row.works)} |`),
    '',
    `## ${plain(f.privacyTitle)}`,
    '',
    `${plain(f.privacy)} ${guide(f.privacyLink, 'docs/privacy-and-data/')}`,
    '',
    `## ${plain(f.questionsTitle)}`,
    ...f.questions.flatMap(({ q, a }) => ['', `### ${plain(q)}`, '', plain(a)]),
  ];
}

/**
 * The body of each indexed page's twin, from its catalogue: the page's
 * sections in its order. A page without one fails the tests.
 */
export const bodies: Partial<Record<PageId | ServerPageId, Body>> = {
  terms: ({ t, operator }) => legalBody(t.pages.terms, operator),
  privacy: ({ t, operator }) => legalBody(t.pages.privacy, operator),
  firefox: input => firefoxBody(input),
  home: ({ locale, t, url, pages }) => [
    ...homeBody(locale, t),
    '',
    '## On this site',
    '',
    ...pages
      .filter(page => page.id !== 'home')
      .map(page => {
        const { title, description } = t.pages[page.id];
        return `- [${plain(title)}](${twinUrl(url(locale, page.path))}): ${plain(description)}`;
      }),
  ],
  cookies: ({ t, analytics }) => {
    const c = t.pages.cookies;
    const { ga, ...always } = c.items;
    const items = analytics ? [...Object.values(always), ga] : Object.values(always);
    const categories = ['essential', 'analytics', 'marketing', 'personalization'] as const;
    return [
      plain(c.updated),
      '',
      plain(c.intro),
      '',
      `## ${plain(c.whatTitle)}`,
      '',
      plain(c.whatText),
      '',
      `## ${plain(c.categoriesTitle)}`,
      '',
      ...categories.map(
        category => `- **${plain(t.consent.categories[category].name)}**: ${plain(c.categories[category])}`,
      ),
      '',
      `## ${plain(c.listTitle)}`,
      '',
      `| ${[c.tableName, c.tablePurpose, c.tableDuration, c.tableCategory].map(cell).join(' | ')} |`,
      '| --- | --- | --- | --- |',
      ...items.map(
        item => `| ${[code(item.name), cell(item.purpose), cell(item.duration), cell(item.category)].join(' | ')} |`,
      ),
      '',
      `## ${plain(c.manageTitle)}`,
      '',
      plain(analytics ? c.manageText : c.manageNone),
      '',
      `## ${plain(c.contactTitle)}`,
      '',
      plain(c.contactText),
    ];
  },
  pro: input => proBody(input),
  // The scratches page: its text; the scratches themselves are the visitor's, in their browser, and the limits the page
  // states come from the editor's bundle, which a twin does not read.
  scratches: ({ t }) => {
    const s = t.pages.scratches;
    return [
      plain(s.lead),
      '',
      `**${plain(s.privacyTitle)}** ${plain(s.privacy)}`,
      '',
      `## ${plain(s.howTitle)}`,
      '',
      ...s.how.map(item => `- ${plain(item)}`),
      '',
      `## ${plain(s.extensionTitle)}`,
      '',
      plain(s.extension),
    ];
  },
};

export function twin(input: TwinInput): string {
  const { locale, page, t, url } = input;
  const { title, description } = t.pages[page.id];
  const pageUrl = url(locale, page.path);
  const body = bodies[page.id];
  if (!body) throw new Error(`No twin body for the page ${page.id}: add one to bodies in src/lib/twins.ts`);
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    `description: ${JSON.stringify(description)}`,
    `canonical: ${pageUrl}`,
    `locale: ${locale}`,
    `modified: ${page.modified}`,
    '---',
    '',
    `# ${plain(title)}`,
    '',
    `> Markdown version of ${pageUrl}: the same page, as plain text, for agents.`,
    `> The map of the whole site: ${input.llms}`,
    '',
    plain(description),
    '',
    ...body(input),
    '',
    '## Related',
    '',
    `- This page: ${pageUrl}`,
    ...input.languages
      .filter(other => other.locale !== locale)
      .map(other => `- ${plain(other.name)} (${other.locale}): ${twinUrl(url(other.locale, page.path))}`),
    `- The site for agents: ${input.llms}`,
    '',
  ].join('\n');
}
