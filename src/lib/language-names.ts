import * as m from "#lib/paraglide/messages.js";
import type { Locale } from "#lib/paraglide/runtime.js";

/** Each language by its own name. */
export const languageNames: Record<Locale, () => string> = { de: m.lang_de, en: m.lang_en };
