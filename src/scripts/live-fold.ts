/**
 * A live section's box folded down to a slim strip and back (src/components/tools/LiveFoldButton.astro,
 * LiveFoldStrip.astro; docs/live-tools.md, «Скрыть и показать»). «Hide» beside the heading folds it, the strip's
 * «Show» unfolds it; the focus goes from the one to the other, so the keyboard stays where the visitor is. Folding moves and
 * unmounts nothing: the page's stylesheet (src/styles/global.css, `data-live-folded`) makes the box a strip and the
 * tool in it invisible at its full size, so what is typed stays, and an editor's frame neither loads again nor
 * shrinks.
 *
 * The page remembers it for this tab's session (sessionStorage, `FOLDED_KEY`: the paths of the pages folded), and the
 * theme's script in <head> (src/lib/themeScript.ts) folds the box before the first paint of a page loaded again, so
 * nothing under it moves. One foldable box a page: the mark is on <html>.
 */

/** The sessionStorage key: a JSON list of the paths (`location.pathname`) whose live box is folded. */
export const FOLDED_KEY = 'devtab-live-folded';
const MARK = 'liveFolded';

const remember = (folded: boolean): void => {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(FOLDED_KEY) || '[]');
    const paths = new Set(Array.isArray(saved) ? saved.filter(path => typeof path === 'string') : []);
    if (folded) paths.add(location.pathname);
    else paths.delete(location.pathname);
    if (paths.size) sessionStorage.setItem(FOLDED_KEY, JSON.stringify([...paths]));
    else sessionStorage.removeItem(FOLDED_KEY);
  } catch {
    // No storage (blocked site data): folded for this page only.
  }
};

export interface Foldable {
  readonly folded: boolean;
  /** Folds the box (`focus`: the strip takes the focus). */
  fold(focus?: boolean): void;
  /** Unfolds it (`focus`: «Hide» takes the focus). */
  unfold(focus?: boolean): void;
}

/**
 * Shows the section's «Hide» and wires it and the strip; returns the box's control (undefined when the section lacks a
 * part: it does not fold). Called as soon as the box shows, whatever is in it yet.
 */
export const offerFold = (island: HTMLElement): Foldable | undefined => {
  const button = island.querySelector<HTMLButtonElement>('[data-live-fold]');
  const strip = island.querySelector<HTMLButtonElement>('[data-live-strip]');
  if (!button || !strip) return undefined;
  const root = document.documentElement;
  const show = (folded: boolean, focus: boolean) => {
    if (folded) root.dataset[MARK] = '';
    else delete root.dataset[MARK];
    button.hidden = folded;
    if (focus) (folded ? strip : button).focus({ preventScroll: true });
  };
  const control: Foldable = {
    get folded() {
      return MARK in root.dataset;
    },
    fold: (focus = false) => {
      show(true, focus);
      remember(true);
    },
    unfold: (focus = false) => {
      show(false, focus);
      remember(false);
    },
  };
  button.addEventListener('click', () => control.fold(true));
  strip.addEventListener('click', () => control.unfold(true));
  // As the page came: folded before the first paint, or not.
  show(control.folded, false);
  return control;
};
