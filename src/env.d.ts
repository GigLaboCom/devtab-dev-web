/// <reference types="astro/client" />

declare namespace App {
  interface Locals {
    /**
     * The signed-in person on the pages that read the session (see
     * `src/middleware.ts`), with a token Supabase's keys verified; null
     * otherwise.
     */
    auth: {
      userId: string;
      email: string | null;
      /** The session's id (`session_id`): what a password reset is bound to. */
      sessionId: string | null;
      /** Passed to the API as `Authorization: Bearer …`; never shown, logged or put in a page. */
      accessToken: string;
    } | null;
    /** This request's server client of Supabase Auth, on those pages when sign-in is configured. */
    supabase: import('@supabase/supabase-js').SupabaseClient | null;
  }
}

interface ImportMetaEnv {
  /**
   * The public half of the tool pages' media this build publishes, as JSON
   * (src/lib/tools/media.ts): written by astro.config.mjs from the folder
   * `DEVTAB_TOOL_MEDIA` names, else from tool-media/manifest.json.
   */
  readonly DEVTAB_TOOL_MEDIA_MANIFEST?: string;
  /**
   * The guide's films, as JSON (src/lib/docs/films.ts), when a build takes
   * them from the folder `DEVTAB_MANUAL_MEDIA` names; otherwise empty, and
   * they are those of manual-media/manifest.json.
   */
  readonly DEVTAB_MANUAL_MEDIA_MANIFEST?: string;
  /** `1` when the build makes the tool pages that are drafts (src/lib/tools/pages.ts). */
  readonly DEVTAB_BUILD_DRAFTS?: string;
  /** `1` when the build previews the pages with the listing in Firefox Add-ons (src/lib/store.ts). */
  readonly DEVTAB_FIREFOX_PREVIEW?: string;
}
