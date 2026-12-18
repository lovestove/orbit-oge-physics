/** Resolves public asset paths cleanly for both root (/) and subpath (GitHub Pages) builds. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\/+/, '')
