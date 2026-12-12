/**
 * The live tool over the whole window and back (src/components/tools/LiveTool.astro, LiveCompare.astro,
 * LiveScratches.astro): the section's button «Expand» lays the tool's stage — its slim bar with the tool's name and
 * «Collapse», and the tool itself — over the window, the page's header and text behind it; «Collapse», Escape or the
 * browser's Back put it back where it was, the focus on the button again. The bundle's `expandable` (the extension's
 * packages/tools/web/src/expand.ts) does it without moving anything in the document, so the tool keeps everything typed
 * into it, and Text Diff's editor frame does not load again; the look is the page's (src/styles/global.css,
 * `[data-live-expanded]`).
 *
 * Called once the tool is on the page: there is nothing to lay over the window before. A box folded down to its strip
 * (./live-fold.ts) unfolds first: the tool comes back to the page as it went, unfolded.
 */

import type { Foldable } from './live-fold.ts';

/** The bundle's `expandable` (LIVE_CONTRACT 3, COMPARE_CONTRACT 2, SCRATCHES_CONTRACT 1). */
export type Expandable = (
  stage: HTMLElement,
  options: {
    label: string;
    holder?: HTMLElement;
    focus?: () => HTMLElement | null;
    onChange?: (open: boolean) => void;
  },
) => { readonly open: boolean; expand(): void; collapse(): void; dispose(): void };

/**
 * Shows the section's «Expand» button and wires it, the stage's «Collapse» and its bar to the bundle's `expandable`;
 * returns the stage's control (undefined when the section lacks a part), so a caller may lay it over the window at
 * once. `fold`: the box's fold (./live-fold.ts), when it has one.
 */
export const offerExpand = (
  island: HTMLElement,
  expandable: Expandable,
  fold?: Foldable,
): ReturnType<Expandable> | undefined => {
  const button = island.querySelector<HTMLButtonElement>('[data-live-expand]');
  const stage = island.querySelector<HTMLElement>('[data-live-stage]');
  const collapse = island.querySelector<HTMLButtonElement>('[data-live-collapse]');
  const box = island.querySelector<HTMLElement>('[data-live-box]');
  if (!button || !stage || !collapse || !box) return undefined;
  const over = expandable(stage, {
    label: island.dataset.liveTitle ?? '',
    holder: box,
    focus: () => collapse,
    onChange: open => {
      button.setAttribute('aria-expanded', String(open));
      // The stage's own bar is there only while it is over the window.
      for (const bar of stage.querySelectorAll<HTMLElement>('[data-live-bar]')) bar.hidden = !open;
    },
  });
  const control: ReturnType<Expandable> = {
    get open() {
      return over.open;
    },
    expand: () => {
      // The box at its height first: the place the stage leaves keeps it, and the tool comes back to it.
      if (fold?.folded) fold.unfold();
      over.expand();
    },
    collapse: over.collapse,
    dispose: over.dispose,
  };
  button.addEventListener('click', () => {
    // Safari does not focus a button on a press: the focus comes back here when the stage closes.
    button.focus({ preventScroll: true });
    control.expand();
  });
  collapse.addEventListener('click', () => over.collapse());
  button.setAttribute('aria-expanded', 'false');
  button.hidden = false;
  return control;
};
