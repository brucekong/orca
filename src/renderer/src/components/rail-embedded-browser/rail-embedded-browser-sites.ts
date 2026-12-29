import { Hammer, Megaphone, Rocket, type LucideIcon } from 'lucide-react'
import { railEmbeddedBrowserPageId } from '../../../../shared/browser/rail-embedded-browser-page-id'

export const RAIL_EMBEDDED_BROWSER_IDS = ['speakout', 'forge', 'fx'] as const

export type RailEmbeddedBrowserSiteId = (typeof RAIL_EMBEDDED_BROWSER_IDS)[number]

export type RailEmbeddedBrowserSite = {
  readonly id: RailEmbeddedBrowserSiteId
  readonly pageId: string
  readonly defaultLabel: string
  readonly labelKey: string
  readonly url: string
  readonly host: string
  readonly icon: LucideIcon
}

export const RAIL_EMBEDDED_BROWSER_SITES: Record<
  RailEmbeddedBrowserSiteId,
  RailEmbeddedBrowserSite
> = {
  speakout: {
    id: 'speakout',
    pageId: railEmbeddedBrowserPageId('speakout'),
    defaultLabel: 'Speakout',
    labelKey: 'appRail.speakout',
    url: 'https://speakout.niohome.com',
    host: 'speakout.niohome.com',
    icon: Megaphone
  },
  forge: {
    id: 'forge',
    pageId: railEmbeddedBrowserPageId('forge'),
    defaultLabel: 'Forge',
    labelKey: 'appRail.forge',
    url: 'https://forge.powneng.com',
    host: 'forge.powneng.com',
    icon: Hammer
  },
  fx: {
    id: 'fx',
    pageId: railEmbeddedBrowserPageId('fx'),
    defaultLabel: 'FX',
    labelKey: 'appRail.fx',
    url: 'https://fx.nioint.com',
    host: 'fx.nioint.com',
    icon: Rocket
  }
}

export function isRailEmbeddedBrowserSiteId(value: string): value is RailEmbeddedBrowserSiteId {
  return RAIL_EMBEDDED_BROWSER_IDS.some((id) => id === value)
}
