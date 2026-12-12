import { CODE_FONT_KEY, codeFonts, codeSizes, defaultCodeFont, defaultCodeSize } from './codeFont.ts';

/**
 * The script in every page's <head> (BaseLayout.astro): it sets the
 * visitor's theme on <html> before the first paint (and a live tool's box
 * folded on this page, src/scripts/live-fold.ts, and the code font and size,
 * src/lib/codeFont.ts), wires the header's switch (ThemeSwitch.astro) and
 * the code font's menus (CodeFontSwitch.astro), and closes an open menu (the language menu, a
 * <details>) on a press outside it or Escape. The site's content security policy allows it
 * by its hash, which astro.config.mjs computes from this same text, so the
 * two cannot drift apart.
 */
export const themeScript = `(() => {
  const order = ['system', 'light', 'dark'];
  const root = document.documentElement;
  let theme = 'system';
  try {
    theme = localStorage.getItem('devtab-theme') || 'system';
  } catch {
    // No storage (a private window, blocked site data): the system's theme.
  }
  if (!order.includes(theme)) theme = 'system';
  const apply = () => {
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
  };
  apply();
  // The code font and size (src/lib/codeFont.ts): data-code-font and data-code-size on <html>, none with the defaults,
  // before the first paint, so code never changes its face or size, nor a live tool's room its height, under the eye.
  const fonts = ${JSON.stringify(codeFonts.map(font => font.id))};
  const sizes = ${JSON.stringify(codeSizes.map(step => step.size))};
  const codeKey = '${CODE_FONT_KEY}';
  let code = { family: '${defaultCodeFont}', size: ${defaultCodeSize} };
  const readCode = () => {
    code = { family: '${defaultCodeFont}', size: ${defaultCodeSize} };
    try {
      const kept = JSON.parse(localStorage.getItem(codeKey) || 'null');
      if (kept && typeof kept === 'object') {
        if (fonts.includes(kept.family)) code.family = kept.family;
        if (sizes.includes(kept.size)) code.size = kept.size;
      }
    } catch {
      // No storage, or not JSON: the defaults.
    }
  };
  const applyCode = () => {
    if (code.family === '${defaultCodeFont}') root.removeAttribute('data-code-font');
    else root.setAttribute('data-code-font', code.family);
    if (code.size === ${defaultCodeSize}) root.removeAttribute('data-code-size');
    else root.setAttribute('data-code-size', String(code.size));
  };
  readCode();
  applyCode();
  // A live tool's box the visitor folded on this page in this tab (src/scripts/live-fold.ts): folded from the first
  // paint, so nothing under it moves when the page's script comes.
  try {
    const folded = JSON.parse(sessionStorage.getItem('devtab-live-folded') || '[]');
    if (Array.isArray(folded) && folded.includes(location.pathname)) root.setAttribute('data-live-folded', '');
  } catch {
    // No storage, or not a list: unfolded.
  }
  const closeMenus = (except) => {
    for (const menu of document.querySelectorAll('details[open]')) {
      if (!except || !menu.contains(except)) menu.open = false;
    }
  };
  document.addEventListener('click', (event) => closeMenus(event.target));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenus(null);
  });
  // The code font's menus (CodeFontSwitch.astro): the list of fonts or its <select>, the size's steps, «Reset».
  const showCode = () => {
    for (const menu of document.querySelectorAll('[data-code-font-menu]')) {
      for (const choice of menu.querySelectorAll('[data-code-family]'))
        choice.setAttribute('aria-pressed', String(choice.dataset.codeFamily === code.family));
      for (const select of menu.querySelectorAll('select[data-code-family-select]')) select.value = code.family;
      for (const value of menu.querySelectorAll('[data-code-size-value]'))
        value.textContent = (value.dataset.template || '{size}').replace('{size}', String(code.size));
      for (const step of menu.querySelectorAll('[data-code-size-step]')) {
        const at = sizes.indexOf(code.size) + Number(step.dataset.codeSizeStep);
        step.disabled = at < 0 || at >= sizes.length;
      }
      for (const reset of menu.querySelectorAll('[data-code-reset]'))
        reset.disabled = code.family === '${defaultCodeFont}' && code.size === ${defaultCodeSize};
    }
  };
  const keepCode = () => {
    try {
      if (code.family === '${defaultCodeFont}' && code.size === ${defaultCodeSize}) localStorage.removeItem(codeKey);
      else localStorage.setItem(codeKey, JSON.stringify(code));
    } catch {
      // Not kept: it holds for this page only.
    }
    applyCode();
    showCode();
  };
  // Another tab of the site changed it.
  addEventListener('storage', (event) => {
    if (event.key !== codeKey && event.key !== null) return;
    readCode();
    applyCode();
    showCode();
  });
  addEventListener('DOMContentLoaded', () => {
    for (const menu of document.querySelectorAll('[data-code-font-menu]')) {
      menu.addEventListener('click', (event) => {
        const button = event.target.closest('button');
        if (!button || button.disabled) return;
        if (button.dataset.codeFamily) code = { ...code, family: button.dataset.codeFamily };
        else if (button.dataset.codeSizeStep) {
          const at = sizes.indexOf(code.size) + Number(button.dataset.codeSizeStep);
          if (at < 0 || at >= sizes.length) return;
          code = { ...code, size: sizes[at] };
        } else if (button.hasAttribute('data-code-reset')) code = { family: '${defaultCodeFont}', size: ${defaultCodeSize} };
        else return;
        keepCode();
      });
      menu.addEventListener('change', (event) => {
        const select = event.target.closest('select[data-code-family-select]');
        if (!select || !fonts.includes(select.value)) return;
        code = { ...code, family: select.value };
        keepCode();
      });
    }
    showCode();
  });
  addEventListener('DOMContentLoaded', () => {
    const button = document.getElementById('theme-switch');
    if (!button) return;
    const show = () => {
      const label = button.dataset['label' + theme[0].toUpperCase() + theme.slice(1)] || '';
      button.setAttribute('aria-label', label);
      button.title = label;
      for (const icon of button.querySelectorAll('[data-icon]')) {
        icon.classList.toggle('hidden', icon.dataset.icon !== theme);
      }
    };
    show();
    button.addEventListener('click', () => {
      theme = order[(order.indexOf(theme) + 1) % order.length];
      try {
        if (theme === 'system') localStorage.removeItem('devtab-theme');
        else localStorage.setItem('devtab-theme', theme);
      } catch {
        // Not kept: it holds for this page only.
      }
      apply();
      show();
    });
  });
})();`;
