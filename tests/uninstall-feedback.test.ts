/**
 * The form on /uninstalled/ (src/lib/uninstallFeedback.ts): its questions and
 * answers are config/uninstall-feedback.json, which the API checks a body
 * against; every catalogue names exactly those, the English one in the words
 * the admins' mail uses; the site key, the version, the system and the widget's
 * language are read as the page and the API expect; Turnstile loads only from the host
 * the policy already allows. The form on the built server is tested in
 * server.test.ts.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import data from '../config/uninstall-feedback.json' with { type: 'json' };
import { locales, type Locale } from '../src/i18n/config.ts';
import type en from '../src/i18n/messages/en.ts';
import { CLOUDFLARE_CSP, TURNSTILE_SCRIPT } from '../src/lib/cloudflare.ts';
import { isVersion } from '../src/lib/extensionVersion.ts';
import { systemIn, systems } from '../src/lib/systems.ts';
import {
  commentMax,
  emailMax,
  FEEDBACK_PATH,
  feedbackFields,
  feedbackQuestions,
  turnstileLanguage,
  turnstileSiteKey,
} from '../src/lib/uninstallFeedback.ts';

const catalogues = Object.fromEntries(
  await Promise.all(
    locales.map(async locale => [
      locale,
      ((await import(`../src/i18n/messages/${locale}.ts`)) as { default: typeof en }).default,
    ]),
  ),
) as Record<Locale, typeof en>;

type Words = Record<string, { question: string; answers: Record<string, string> }>;

test('every catalogue asks the questions of the file and names exactly its answers', () => {
  assert.deepEqual(
    feedbackQuestions.map(question => [question.id, question.multiple]),
    [
      ['reasons', true],
      ['stage', false],
      ['usage', false],
      ['comeback', true],
    ],
  );
  for (const locale of locales) {
    const words = catalogues[locale].pages.uninstalled.form.questions as Words;
    assert.deepEqual(
      Object.keys(words),
      feedbackQuestions.map(question => question.id),
      `${locale}: the questions`,
    );
    for (const question of feedbackQuestions) {
      assert.deepEqual(
        Object.keys(words[question.id].answers),
        question.answers.map(answer => answer.id),
        `${locale}: the answers to ${question.id}, in the file's order`,
      );
    }
  }
});

test('the English catalogue says what the admins’ mail says', () => {
  const form = catalogues.en.pages.uninstalled.form;
  const words = form.questions as Words;
  for (const question of feedbackQuestions) {
    assert.equal(words[question.id].question, question.question, question.id);
    for (const answer of question.answers) {
      assert.equal(words[question.id].answers[answer.id], answer.label, `${question.id}.${answer.id}`);
    }
  }
  assert.equal(form.comment, feedbackFields.comment);
  assert.equal(form.email, feedbackFields.email);
});

test('the limits are the API’s and the answers go to the API under the site’s /api', () => {
  assert.equal(commentMax, 5000);
  assert.equal(emailMax, 320);
  assert.equal(FEEDBACK_PATH, '/api/v1/forms/uninstall-feedback');
  for (const question of feedbackQuestions) {
    for (const answer of question.answers) assert.match(answer.id, /^[a-z_]+$/, `${question.id}.${answer.id}`);
  }
});

test('the site key is a deployment’s, and only a key-shaped value turns the form on', () => {
  assert.equal(turnstileSiteKey(undefined), undefined);
  assert.equal(turnstileSiteKey(''), undefined);
  assert.equal(turnstileSiteKey('  '), undefined);
  assert.equal(turnstileSiteKey('not a key'), undefined);
  assert.equal(turnstileSiteKey('<script>'), undefined);
  assert.equal(turnstileSiteKey(' 1x00000000000000000000AA\n'), '1x00000000000000000000AA');
  assert.equal(turnstileSiteKey('0x4AAAAAAAB-cd_ef'), '0x4AAAAAAAB-cd_ef');
});

test('a version is one to four numbers with dots, as Chrome writes it and the API takes it', () => {
  for (const good of ['1', '0.2.0', '10.4.1.7']) assert.ok(isVersion(good), good);
  for (const bad of ['', 'v1', '1.', '.1', '1..2', '1.2.3.4.5', '1.2-beta', '1 2', `1.${'0'.repeat(40)}`]) {
    assert.ok(!isVersion(bad), bad);
  }
});

test('the systems the address may name are the file’s, and anything else is no system', () => {
  assert.deepEqual(
    [...systems],
    data.systems.map(system => system.id),
  );
  for (const system of systems) assert.equal(systemIn(`?v=0.2.0&os=${system}`), system);
  for (const search of ['', '?v=0.2.0', '?os=', '?os=macOS', '?os=openbsd', '?os=%3Cscript%3E'])
    assert.equal(systemIn(search), undefined, search);
});

test('the widget speaks the page’s language, and Turnstile loads only from the host the policy allows', () => {
  assert.deepEqual(
    locales.map(turnstileLanguage),
    locales.map(locale => locale.toLowerCase()),
  );
  assert.equal(turnstileLanguage('pt-BR'), 'pt-br');
  const host = new URL(TURNSTILE_SCRIPT).origin;
  assert.equal(host, 'https://challenges.cloudflare.com');
  assert.ok((CLOUDFLARE_CSP.script as readonly string[]).includes(host), 'script-src');
  assert.ok((CLOUDFLARE_CSP.frame as readonly string[]).includes(host), 'frame-src');
  assert.equal(new URL(TURNSTILE_SCRIPT).searchParams.get('render'), 'explicit');
});
