/**
 * How the site encodes its pictures: WebP, at a quality that keeps the
 * product's screenshots sharp. They are captures of an app (code, labels,
 * coloured text on a dark theme), so the text matters more than the bytes:
 * `smartSubsample` keeps coloured text from bleeding, which costs about 6 %
 * more than the plain 4:2:0 encoding at the same quality.
 *
 * Astro's image service uses these for every picture a page takes from
 * `src/assets/` (astro.config.mjs, `image`), and `script/poster.ts` for the
 * films' posters, which a `poster` attribute names as one fixed file.
 *
 * Pure: astro.config.mjs and the scripts read it.
 */
export const WEBP = { quality: 82, smartSubsample: true, effort: 6 } as const;
