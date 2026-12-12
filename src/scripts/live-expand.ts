/**
 * The live tool over the whole window and back (src/components/tools/LiveTool.astro, LiveCompare.astro): the section's
 * button «Expand» lays the tool's stage — its slim bar with the tool's name and «Close», and the tool itself — over the
 * window, the page's header and text behind it; «Close», Escape or the browser's Back put it back where it was, the
 * focus on the button again. The bundle's `expandable` (the extension's packages/tools/web/src/expand.ts) does it
 * without moving anything in the document, so the tool keeps everything typed into it, and Text Diff's editor frame
 * does not load again; the look is the page's (src/styles/global.css, `[data-live-expanded]`).
 *
 * Called once the tool is on the page: there is nothing to lay over the window before.
 */

/** The bundle's `expandable` (LIVE_CONTRACT 3, COMPARE_CONTRACT 2). */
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
 * Shows the section's «Expand» button and wires it, the stage's «Close» and its bar to the bundle's `expandable`; returns
 * the stage's control (undefined when the section lacks a part), so a caller may lay it over the window at once.
 */
export const offerExpand = (island: HTMLElement, expandable: Expandable): ReturnType<Expandable> | undefined => {
  const button = island.querySelector<HTMLButtonElement>('[data-live-expand]');
  const stage = island.querySelector<HTMLElement>('[data-live-stage]');
  const close = island.querySelector<HTMLButtonElement>('[data-live-close]');
  const box = island.querySelector<HTMLElement>('[data-live-box]');
  if (!button || !stage || !close || !box) return undefined;
  const over = expandable(stage, {
    label: island.dataset.liveTitle ?? '',
    holder: box,
    focus: () => close,
    onChange: open => {
      button.setAttribute('aria-expanded', String(open));
      // The stage's own bar is there only while it is over the window.
      for (const bar of stage.querySelectorAll<HTMLElement>('[data-live-bar]')) bar.hidden = !open;
    },
  });
  button.addEventListener('click', () => {
    // Safari does not focus a button on a press: the focus comes back here when the stage closes.
    button.focus({ preventScroll: true });
    over.expand();
  });
  close.addEventListener('click', () => over.collapse());
  button.setAttribute('aria-expanded', 'false');
  button.hidden = false;
  return over;
};
