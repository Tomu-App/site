import MarkdownIt from "markdown-it";
import { openExternalLinksInNewTab } from "../content/external-links";

// Raw HTML stays off: the notes come from GitHub and are shown as text, not run.
const md = new MarkdownIt({ linkify: false });
openExternalLinksInNewTab(md);

export const renderReleaseNotes = (markdown: string): string => md.render(markdown);
