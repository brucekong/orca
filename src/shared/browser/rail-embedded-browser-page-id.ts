export const RAIL_EMBEDDED_BROWSER_PAGE_ID_PREFIX = 'rail-browser:'

export function railEmbeddedBrowserPageId(id: string): string {
  return `${RAIL_EMBEDDED_BROWSER_PAGE_ID_PREFIX}${id}`
}

export function isRailEmbeddedBrowserPageId(pageId: string): boolean {
  return pageId.startsWith(RAIL_EMBEDDED_BROWSER_PAGE_ID_PREFIX)
}
