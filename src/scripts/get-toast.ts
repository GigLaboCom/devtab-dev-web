// Shows [data-get-toast] once the visitor has read part of the page; see GetToast.astro.
// Never to a signed-in visitor; once closed, again after 7 days.
const KEY = 'devtab.getToast.closed';
const DAYS = 7;
const toast = document.querySelector<HTMLElement>('[data-get-toast]');
const always = new URLSearchParams(location.search).get('toast') === 'always';
const closedAt = Number(localStorage.getItem(KEY) ?? 0);
const phone = document.documentElement.dataset.browser === 'mobile' || matchMedia('(max-width: 640px)').matches;

// The pages that read the session keep this cookie (src/middleware.ts): the session itself is HttpOnly.
const signedIn = document.cookie.split('; ').includes('devtab-signed-in=1');

if (toast && (always || (!phone && !signedIn && Date.now() - closedAt > DAYS * 864e5))) {
  let shown = false;
  const show = () => {
    if (shown) return;
    shown = true;
    removeEventListener('scroll', onScroll);
    toast.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => (toast.dataset.shown = '')));
  };
  const close = () => {
    delete toast.dataset.shown;
    setTimeout(() => (toast.hidden = true), 300);
    localStorage.setItem(KEY, String(Date.now()));
  };
  const onScroll = () => {
    const read = (scrollY + innerHeight) / document.documentElement.scrollHeight;
    if (read > 0.4) show();
  };
  toast.querySelector('[data-get-toast-close]')?.addEventListener('click', close);
  addEventListener('keydown', event => {
    if (event.key === 'Escape' && shown) close();
  });
  if (always) show();
  else {
    addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // a reload restores the scroll position without a scroll event
    setTimeout(show, 30_000);
  }
}
