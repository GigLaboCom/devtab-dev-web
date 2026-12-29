/**
 * What the guide's films (src/components/docs/DocsFilm.astro) gain with
 * script; without it each still plays and its steps still read:
 *
 * - a step's time becomes a button that plays the film from there;
 * - `?film=<id>&t=<seconds>` in the address, as a search engine's key moment
 *   has it (`filmClips`, src/lib/docs/films.ts), brings the film into view at
 *   that moment. It waits there: nothing plays by itself;
 * - a film that starts stops the one that was playing.
 */
const videoOf = (film: Element | null) => film?.querySelector('video') ?? undefined;

/** Puts a film at a moment, loading what that needs: it is asked for now, near the window or not. */
const seek = (video: HTMLVideoElement, seconds: number): void => {
  video.removeAttribute('loading');
  const go = () => {
    video.currentTime = seconds;
  };
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
    go();
    return;
  }
  video.addEventListener('loadedmetadata', go, { once: true });
  video.preload = 'metadata';
  video.load();
};

for (const film of document.querySelectorAll('[data-film]')) {
  const video = videoOf(film);
  if (!video) continue;
  const label = film.querySelector<HTMLElement>('[data-play-from]')?.dataset.playFrom ?? '';
  for (const time of film.querySelectorAll<HTMLElement>('[data-film-at]')) {
    const shown = time.textContent.trim();
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = shown;
    button.title = label.replace('{time}', shown);
    button.setAttribute('aria-label', button.title);
    button.className = 'film-at';
    button.addEventListener('click', () => {
      seek(video, Number(time.dataset.filmAt));
      void video.play().catch(() => undefined);
      video.scrollIntoView({ block: 'nearest' });
    });
    time.replaceChildren(button);
  }
  video.addEventListener('play', () => {
    for (const other of document.querySelectorAll<HTMLVideoElement>('[data-film] video'))
      if (other !== video) other.pause();
  });
}

const asked = new URLSearchParams(location.search);
const wanted = asked.get('film');
if (wanted) {
  const film = [...document.querySelectorAll<HTMLElement>('[data-film]')].find(it => it.dataset.film === wanted);
  const video = videoOf(film ?? null);
  const seconds = Number(asked.get('t'));
  if (film && video) {
    film.scrollIntoView();
    if (Number.isFinite(seconds) && seconds > 0) seek(video, seconds);
  }
}
