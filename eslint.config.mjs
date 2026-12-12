// @ts-check
import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      'dist/',
      'dist-drafts/',
      // The extension's live tools, built there (script/tool-web-sync.ts copies them with checksums).
      'public/live/',
      '.astro/',
      'node_modules/',
      'target/',
      'api/',
      'supabase/',
      'contract/',
      'config/',
      '.sqlx/',
      // Throwaway files (AGENTS.md, "Never committed"): builds made to look at, notes, reports.
      '.scratch/',
      // Written by script/gen from the API's code.
      'src/lib/api/schema.gen.ts',
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  // The Astro parser for .astro files; it must come after the TypeScript rules.
  astro.configs['flat/recommended'],
  {
    files: ['**/*.{js,mjs,ts}'],
    languageOptions: { globals: globals.node },
  },
);
