/**
 * Draws the home page's placeholder pictures into public/images/placeholders/:
 * wireframes in the site's palette that stand where the product's
 * screenshots will go, at the size the real ones should have. They carry no
 * text (a picture's words would escape the catalogues), only shapes.
 *
 *   node script/placeholders.ts
 *
 * The output is committed; delete a file here and on the page when its real
 * screenshot arrives.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = new URL('../public/images/placeholders/', import.meta.url).pathname;

/** The palette of the dark theme: a screenshot keeps its own colours in either theme. */
const c = {
  bg: '#0b0f1a',
  surface: '#141928',
  surface2: '#1a2035',
  line: '#232a40',
  text: '#3a4562',
  textHi: '#56627f',
  blue: '#3b82f6',
  violet: '#8b5cf6',
  green: '#22c55e',
  red: '#ef4444',
};

const rect = (x: number, y: number, w: number, h: number, fill: string, r = 6, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${extra}/>`;

/** A line of "text": a rounded bar. */
const bar = (x: number, y: number, w: number, fill = c.text, h = 10) => rect(x, y, w, h, fill, h / 2);

/** A browser window of `w` × `h` with a tab strip, the content drawn by `body` from y = 76. */
function browser(w: number, h: number, body: string, defs = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
<defs>
  <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.blue}"/><stop offset=".5" stop-color="${c.violet}"/><stop offset="1" stop-color="${c.green}"/></linearGradient>
  <linearGradient id="gb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.blue}"/><stop offset="1" stop-color="${c.violet}"/></linearGradient>
  <radialGradient id="glow" cx=".5" cy=".3" r=".6"><stop offset="0" stop-color="${c.blue}" stop-opacity=".16"/><stop offset="1" stop-color="${c.blue}" stop-opacity="0"/></radialGradient>
  ${defs}
</defs>
${rect(0, 0, w, h, c.bg, 0)}
${rect(0, 0, w, h, 'url(#glow)', 0)}
${rect(0, 0, w, 40, c.surface2, 0)}
<circle cx="22" cy="20" r="6" fill="#ff5f57"/><circle cx="42" cy="20" r="6" fill="#ffbd2e"/><circle cx="62" cy="20" r="6" fill="#28ca41"/>
<path d="M92 40 l8 -26 a6 6 0 0 1 6 -4 h148 a6 6 0 0 1 6 4 l8 26 z" fill="${c.bg}"/>
${bar(116, 20, 90, c.textHi, 8)}
${rect(0, 40, w, 36, c.bg, 0)}
${rect(96, 46, w - 192, 24, c.surface, 12)}
${bar(116, 54, 160, c.text, 8)}
<line x1="0" y1="76" x2="${w}" y2="76" stroke="${c.line}"/>
${body}
</svg>
`;
}

/** The new tab: a search field and a grid of tool tiles. */
function newTab(): string {
  const w = 1200;
  const h = 750;
  let tiles = '';
  const cols = 6;
  const tileW = 150;
  const gap = 20;
  const left = (w - (cols * tileW + (cols - 1) * gap)) / 2;
  const hues = [c.blue, c.violet, c.green];
  for (let i = 0; i < 18; i += 1) {
    const x = left + (i % cols) * (tileW + gap);
    const y = 300 + Math.floor(i / cols) * 128;
    const hue = hues[i % 3]!;
    tiles += rect(x, y, tileW, 108, c.surface, 14, ` stroke="${c.line}"`);
    tiles += rect(x + 18, y + 18, 34, 34, hue, 9, ' fill-opacity=".18"');
    tiles += rect(x + 27, y + 27, 16, 16, hue, 4);
    tiles += bar(x + 18, y + 66, 90 - (i % 4) * 12, c.textHi);
    tiles += bar(x + 18, y + 84, 60 - (i % 3) * 10, c.text, 8);
  }
  const body = `
${rect(w / 2 - 30, 120, 60, 60, 'url(#gb)', 16)}
<path d="M${w / 2 - 12} ${150 - 8}l9 8-9 8M${w / 2 + 2} ${150 + 8}h12" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
${rect(w / 2 - 300, 208, 600, 52, c.surface, 26, ` stroke="${c.line}"`)}
<circle cx="${w / 2 - 270}" cy="234" r="9" fill="none" stroke="${c.textHi}" stroke-width="3"/>
${bar(w / 2 - 245, 229, 220, c.text)}
${tiles}`;
  return browser(w, h, body);
}

/** Two versions of a file side by side, removed lines red, added green. */
function diff(): string {
  const w = 1200;
  const h = 750;
  const paneW = 520;
  const top = 110;
  const kinds = ['', '', 'del', '', 'del', 'del', '', '', '', 'del', '', '', '', '', '', 'del', '', ''];
  const kindsR = ['', '', 'add', '', 'add', 'add', 'add', '', '', 'add', '', '', '', '', '', 'add', 'add', ''];
  const pane = (x: number, list: string[], hue: string) => {
    let s = rect(x, top, paneW, 600, c.surface, 14, ` stroke="${c.line}"`);
    s += rect(x, top, paneW, 40, c.surface2, 14);
    s += rect(x, top + 26, paneW, 14, c.surface2, 0);
    s += bar(x + 20, top + 15, 140, c.textHi);
    list.forEach((kind, i) => {
      const y = top + 60 + i * 29;
      if (kind) s += rect(x + 1, y - 6, paneW - 2, 26, hue, 0, ' fill-opacity=".14"');
      s += bar(x + 16, y + 2, 18, c.text, 8);
      const indent = [0, 24, 24, 48, 48, 24, 0][i % 7]!;
      s += bar(x + 52 + indent, y + 1, 120 + ((i * 53) % 220), kind ? hue : c.textHi);
    });
    return s;
  };
  const body = `
${pane(60, kinds, c.red)}
${pane(620, kindsR, c.green)}
${rect(60, 86, 1080, 0.01, c.bg)}`;
  return browser(w, h, body);
}

/** A step of "how it works": a smaller card with one highlighted element. */
function step(n: 1 | 2 | 3): string {
  const w = 800;
  const h = 500;
  let body = '';
  if (n === 1) {
    body = `
${rect(160, 130, 480, 300, c.surface, 18, ` stroke="${c.line}"`)}
${rect(200, 170, 80, 80, 'url(#gb)', 20)}
<path d="M226 202l10 8-10 8M242 222h14" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
${bar(304, 184, 220, c.textHi, 14)}
${bar(304, 214, 150, c.text)}
${bar(200, 290, 400, c.text)}
${bar(200, 312, 330, c.text)}
${rect(200, 360, 180, 44, 'url(#gb)', 22)}
${bar(232, 377, 116, '#ffffff', 10)}`;
  } else if (n === 2) {
    for (let i = 0; i < 8; i += 1) {
      const x = 120 + (i % 4) * 145;
      const y = 150 + Math.floor(i / 4) * 150;
      const hue = [c.blue, c.violet, c.green][i % 3]!;
      body += rect(
        x,
        y,
        125,
        125,
        c.surface,
        16,
        i === 1 ? ` stroke="${c.blue}" stroke-width="2"` : ` stroke="${c.line}"`,
      );
      body += rect(x + 18, y + 18, 34, 34, hue, 9, ' fill-opacity=".2"');
      body += rect(x + 27, y + 27, 16, 16, hue, 4);
      body += bar(x + 18, y + 72, 80, c.textHi);
      body += bar(x + 18, y + 92, 52, c.text, 8);
    }
  } else {
    body = `
${rect(80, 120, 640, 320, c.surface, 16, ` stroke="${c.line}"`)}`;
    for (let i = 0; i < 9; i += 1) {
      const y = 150 + i * 30;
      const kind = i === 2 || i === 3 ? c.red : i === 5 || i === 6 ? c.green : '';
      if (kind) body += rect(81, y - 6, 638, 26, kind, 0, ' fill-opacity=".14"');
      body += bar(100, y + 2, 18, c.text, 8);
      body += bar(140 + (i % 3) * 22, y + 1, 160 + ((i * 61) % 260), kind || c.textHi);
    }
    body += `<circle cx="680" cy="400" r="22" fill="url(#g)"/><path d="M670 400l7 7 13-14" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  }
  return browser(w, h, body);
}

const files: Record<string, string> = {
  'hero-newtab.svg': newTab(),
  'review-diff.svg': diff(),
  'step-1.svg': step(1),
  'step-2.svg': step(2),
  'step-3.svg': step(3),
};

mkdirSync(out, { recursive: true });
for (const [name, svg] of Object.entries(files)) {
  writeFileSync(join(out, name), svg);
  console.log(`public/images/placeholders/${name}`);
}
