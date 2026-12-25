import { buildPosts } from "./posts";

export const posts = buildPosts(
  import.meta.glob<string>("/devlog/*.md", { query: "?raw", import: "default", eager: true }),
);
