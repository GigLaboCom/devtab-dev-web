/**
 * The "?" popovers of the tool pages (src/components/tools/CardClip.astro).
 * The browser opens and closes them (`popovertarget`); this places each by
 * the "?" that opened it, inside the window (below it, else above it), sets
 * the clip's poster when it first opens, plays the clip muted and looping
 * while it is open (unless the visitor asks for reduced motion: the poster
 * and the play button then) and pauses it when it closes. Sizes and places
 * go through the CSS object model, which the policy does not restrict.
 */
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
/** The room kept between the popover and the window's edges, and between it and the "?". */
const GAP = 8;

for (const pop of document.querySelectorAll<HTMLElement>('[data-clip-pop]')) {
  const video = pop.querySelector<HTMLVideoElement>('video');
  const opener = document.querySelector<HTMLElement>(`[data-clip-open][popovertarget="${pop.id}"]`);
  if (!video || !opener) continue;

  /** Puts the popover by the "?": its right edge under the right edge of the "?", within the window. */
  const place = () => {
    const room = { width: document.documentElement.clientWidth, height: window.innerHeight };
    const at = opener.getBoundingClientRect();
    // Before it is shown it has no size: its CSS width (at most 36rem) and the clip's shape with the lines around it.
    const width = pop.offsetWidth || Math.min(576, room.width - 2 * GAP);
    const height = pop.offsetHeight || (width * 9) / 16 + 130;
    const left = Math.max(GAP, Math.min(at.right - width, room.width - width - GAP));
    const below = at.bottom + GAP;
    const above = at.top - GAP - height;
    const top =
      below + height <= room.height - GAP ? below : above >= GAP ? above : Math.max(GAP, room.height - height - GAP);
    pop.style.inset = 'auto';
    pop.style.margin = '0';
    pop.style.left = `${Math.round(left)}px`;
    pop.style.top = `${Math.round(top)}px`;
  };

  let frame = 0;
  const follow = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(place);
  };

  // `beforetoggle` comes at once, `toggle` a moment later (and only once for an open and a close in a row): the clip
  // stops as the popover closes, and starts only if it is still open.
  pop.addEventListener('beforetoggle', event => {
    if ((event as ToggleEvent).newState === 'open') {
      if (!video.poster && video.dataset.poster) video.poster = video.dataset.poster;
      place();
      addEventListener('scroll', follow, { passive: true, capture: true });
      addEventListener('resize', follow);
    } else {
      removeEventListener('scroll', follow, { capture: true });
      removeEventListener('resize', follow);
      cancelAnimationFrame(frame);
      video.pause();
    }
  });

  pop.addEventListener('toggle', () => {
    if (!pop.matches(':popover-open')) return;
    place();
    video.muted = true;
    if (!reduceMotion.matches) void video.play().catch(() => {});
  });
}
