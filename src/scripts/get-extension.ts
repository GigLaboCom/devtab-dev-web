/**
 * Names the visitor's browser on every [data-get-extension] button
 * (src/components/GetExtension.astro, and the header's on the same page).
 */

type Kind = 'chrome' | 'edge' | 'brave' | 'opera' | 'vivaldi' | 'firefox' | 'safari' | 'mobile';
const KINDS: Kind[] = ['chrome', 'edge', 'brave', 'opera', 'vivaldi', 'firefox', 'safari', 'mobile'];
type Words = Record<
  'addTo' | 'forChrome' | 'notIn' | 'phone' | 'phoneNote' | 'copied' | 'edgeNote' | 'browserToo',
  string
>;

const detect = async (): Promise<Kind> => {
  const forced = new URLSearchParams(location.search).get('browser') as Kind | null;
  if (forced && KINDS.includes(forced)) return forced;
  const ua = navigator.userAgent;
  const data = (navigator as Navigator & { userAgentData?: { mobile: boolean; brands: { brand: string }[] } })
    .userAgentData;
  if (data?.mobile || /Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return 'mobile';
  const brave = (navigator as Navigator & { brave?: { isBrave(): Promise<boolean> } }).brave;
  if (brave && (await brave.isBrave().catch(() => false))) return 'brave';
  const brands = (data?.brands ?? []).map(b => b.brand).join(' ');
  if (/Edg\//.test(ua) || /Microsoft Edge/.test(brands)) return 'edge';
  if (/OPR\//.test(ua) || /Opera/.test(brands)) return 'opera';
  if (/Vivaldi/.test(ua)) return 'vivaldi';
  if (/Firefox\//.test(ua)) return 'firefox';
  if (/Safari\//.test(ua) && !/Chrome\//.test(ua)) return 'safari';
  return 'chrome';
};

const NAMES: Partial<Record<Kind, string>> = {
  edge: 'Edge',
  brave: 'Brave',
  opera: 'Opera',
  vivaldi: 'Vivaldi',
  firefox: 'Firefox',
  safari: 'Safari',
};
const fill = (text: string, browser: string) => text.replace('{browser}', browser);

const apply = (kind: Kind) => {
  document.documentElement.dataset.browser = kind;
  const name = NAMES[kind];
  const chromium = kind === 'edge' || kind === 'brave' || kind === 'opera' || kind === 'vivaldi';
  for (const root of document.querySelectorAll<HTMLElement>('[data-get-extension]')) {
    const words = JSON.parse(root.dataset.getWords ?? 'null') as Words | null;
    const label = root.querySelector<HTMLElement>('[data-get-label]');
    const button = root.matches('[data-get-button]') ? root : root.querySelector<HTMLElement>('[data-get-button]');
    const note = root.querySelector<HTMLElement>('[data-get-note]');
    if (!words || !label || !button) continue;
    const show = (text: string) => {
      if (!note) return;
      note.textContent = text;
      note.classList.remove('hidden');
    };
    if (chromium && name) label.textContent = fill(words.addTo, name);
    if (kind === 'edge') {
      const edge = root.dataset.edgeHref;
      if (edge && button instanceof HTMLAnchorElement) button.href = edge;
      else show(words.edgeNote);
    }
    if ((kind === 'firefox' || kind === 'safari') && name) {
      label.textContent = words.forChrome;
      show(fill(words.notIn, name));
    }
    if (kind === 'mobile') {
      label.textContent = words.phone;
      show(words.phoneNote);
      button.addEventListener('click', async event => {
        event.preventDefault();
        const url = location.origin + location.pathname;
        try {
          if (navigator.share) await navigator.share({ title: 'DevTab.Dev', url });
          else {
            await navigator.clipboard.writeText(url);
            label.textContent = words.copied;
          }
        } catch {
          // The visitor closed the share sheet.
        }
      });
    }
  }
  const toastTitle = document.querySelector<HTMLElement>('[data-get-toast-title]');
  const toastWords = toastTitle?.closest<HTMLElement>('[data-get-toast]')?.dataset.browserToo;
  if (toastTitle && toastWords && chromium && name) toastTitle.textContent = fill(toastWords, name);
};

void detect().then(apply);
