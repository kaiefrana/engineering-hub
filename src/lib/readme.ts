/** Rewrites relative image/link paths in a README so they work outside GitHub. */
export function rewriteReadme(md: string, fullName: string) {
  const clean = (p: string) => p.replace(/^\.?\//, "");
  return md
    .replace(/!\[([^\]]*)\]\((?!https?:|data:|#)([^)\s]+)\)/g, (_m, a, p) => `![${a}](https://raw.githubusercontent.com/${fullName}/HEAD/${clean(p)})`)
    .replace(/(?<!!)\[([^\]]*)\]\((?!https?:|mailto:|#)([^)\s]+)\)/g, (_m, a, p) => `[${a}](https://github.com/${fullName}/blob/HEAD/${clean(p)})`);
}
