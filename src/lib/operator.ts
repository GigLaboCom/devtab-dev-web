/**
 * Who provides the site and the extension: the legal notice (/impressum/)
 * shows it, and the terms and the privacy policy name it (`{operator}`,
 * `{email}`, `{site}`). These are the deployment's values, read when the
 * site is built, like SITE_URL, and never committed: a person's or a
 * company's name and address do not go into this open repository.
 *
 *   PUBLIC_LEGAL_NAME            the provider: a company, or a person trading under a name
 *   PUBLIC_LEGAL_ADDRESS         the postal address, its lines separated by `;`
 *   PUBLIC_LEGAL_REPRESENTATIVE  who represents the provider (a company's director; empty for a person)
 *   PUBLIC_LEGAL_EMAIL           the contact address for legal, privacy and support questions
 *
 * Unset, each shows a bracketed placeholder naming its variable, so that a
 * build without them is plainly not one to publish.
 */
import { siteUrl } from './site.ts';

export interface Operator {
  readonly name: string;
  readonly address: readonly string[];
  readonly representative: string;
  readonly email: string;
  /** The site's host, as the texts name it. */
  readonly site: string;
}

const placeholder = (variable: string) => `[${variable}]`;

export function operator(env: NodeJS.ProcessEnv = process.env): Operator {
  const name = env.PUBLIC_LEGAL_NAME?.trim() || placeholder('PUBLIC_LEGAL_NAME');
  const address = (env.PUBLIC_LEGAL_ADDRESS ?? '')
    .split(';')
    .map(line => line.trim())
    .filter(Boolean);
  return {
    name,
    address: address.length > 0 ? address : [placeholder('PUBLIC_LEGAL_ADDRESS')],
    representative: env.PUBLIC_LEGAL_REPRESENTATIVE?.trim() ?? '',
    email: env.PUBLIC_LEGAL_EMAIL?.trim() || placeholder('PUBLIC_LEGAL_EMAIL'),
    site: new URL(siteUrl).host,
  };
}

/** The values the legal texts' `{placeholders}` take. */
export function legalValues(of: Operator = operator()): Record<string, string> {
  return { operator: of.name, email: of.email, site: of.site };
}

/** Whether every value is set: a build to publish needs all of them. */
export function operatorComplete(env: NodeJS.ProcessEnv = process.env): boolean {
  return Boolean(env.PUBLIC_LEGAL_NAME?.trim() && env.PUBLIC_LEGAL_ADDRESS?.trim() && env.PUBLIC_LEGAL_EMAIL?.trim());
}
