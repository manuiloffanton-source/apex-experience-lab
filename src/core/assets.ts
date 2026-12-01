/**
 * Resolves static assets placed in /public cleanly for both root dev server ("/")
 * and GitHub Pages subpath deployments ("/apex-experience-lab/").
 */
export function assetUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}
