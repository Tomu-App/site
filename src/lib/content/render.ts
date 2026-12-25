import MarkdownIt from "markdown-it";
import { requireProdConfig } from "../build-mode";
import { openExternalLinksInNewTab } from "./external-links";
import legal from "./legal.json";

const values: Record<string, string> = {
  businessName: legal.businessName,
  name: legal.name,
  address: legal.addressLines.join("  \n"), // two trailing spaces = markdown line break
  email: legal.email,
};

// Raw HTML in the markdown stays disabled (default); content is own repo files.
const md = new MarkdownIt({ linkify: false, breaks: true });

openExternalLinksInNewTab(md);

/** Renders trusted repo markdown at build time, filling `{{name}}`, `{{address}}`, `{{email}}` from legal.json. */
export function renderLegalMarkdown(source: string): string {
  const filled = source.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    if (!(key in values)) throw new Error(`Unknown legal placeholder: ${key}`);
    return values[key];
  });
  if (requireProdConfig) {
    const left = filled.match(/\[[A-ZÄÖÜ_ -]{3,}\]/);
    if (left) throw new Error(`Unfilled placeholder in legal content: ${left[0]}`);
  }
  return md.render(filled);
}
