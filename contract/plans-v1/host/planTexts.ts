// Stands in for the extension's app/settings/planTexts.ts, which reader/price.ts imports: the period words in English,
// read from the extension's own catalogue (words/plans.en.json, copied by script/contract-sync). Only what price.ts takes.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const plans = JSON.parse(readFileSync(join(import.meta.dirname, '..', 'words', 'plans.en.json'), 'utf8'));

export const periodTexts: Record<'month' | 'year' | 'lifetime', string> = plans.period;
