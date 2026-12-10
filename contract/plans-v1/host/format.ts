// Stands in for the extension's i18n/format.ts, which reader/price.ts imports: numbers the English page's way.
export const formatNumber = (value: number, options?: Intl.NumberFormatOptions): string =>
  new Intl.NumberFormat('en', options).format(value);
