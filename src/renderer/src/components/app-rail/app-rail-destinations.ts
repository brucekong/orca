import { appStoreActions } from '@/store/actions'
import type { AppState } from '@/store/types'
import { useAppStore } from '@/store/index'
import {
  shouldShowArtifactsButton,
  shouldShowAutomationsButton,
  shouldShowMobileButton,
  shouldShowSkillsButton
} from '@/components/sidebar/chrome/SidebarNav'
import { navigateFromRail } from './app-rail-navigation'
import { shouldShowPluginsRailPage } from './plugins-rail-page-visibility'
import { isWebClientLocation } from '@/app-shell/platform/web-client-location'
import { APP_RAIL_DESTINATION_IDS, type AppRailDestinationId } from './app-rail-layout'

export { APP_RAIL_DESTINATION_IDS, type AppRailDestinationId } from './app-rail-layout'

// The same visibility preferences the list rows read.
const DESTINATION_VISIBLE: Record<
  AppRailDestinationId,
  (settings: AppState['settings']) => boolean
> = {
  tasks: (settings) => settings?.showTasksButton !== false,
  automations: shouldShowAutomationsButton,
  artifacts: shouldShowArtifactsButton,
  skills: shouldShowSkillsButton,
  plugins: shouldShowPluginsRailPage,
  mobile: shouldShowMobileButton,
  speakout: (settings) => settings?.showSpeakoutButton !== false && !isWebClientLocation(),
  forge: (settings) => settings?.showForgeButton !== false && !isWebClientLocation(),
  fx: (settings) => settings?.showFxButton !== false && !isWebClientLocation()
}

// The settings Settings' "Show … button" switches write, so Customize persists through the same path.
const DESTINATION_SETTING: Record<
  AppRailDestinationId,
  | 'showTasksButton'
  | 'showAutomationsButton'
  | 'showArtifactsButton'
  | 'showSkillsButton'
  | 'showPluginsButton'
  | 'showMobileButton'
  | 'showSpeakoutButton'
  | 'showForgeButton'
  | 'showFxButton'
> = {
  tasks: 'showTasksButton',
  automations: 'showAutomationsButton',
  artifacts: 'showArtifactsButton',
  skills: 'showSkillsButton',
  plugins: 'showPluginsButton',
  mobile: 'showMobileButton',
  speakout: 'showSpeakoutButton',
  forge: 'showForgeButton',
  fx: 'showFxButton'
}

/** Show or hide a rail page. Like Settings' switch, hiding the current page leaves it open; only the button goes. */
export function setRailDestinationShown(id: AppRailDestinationId, shown: boolean): void {
  appStoreActions.updateAppRailPreferences({ [DESTINATION_SETTING[id]]: shown })
}

export function resolveOrderedRailDestinations(
  savedOrder?: readonly string[] | null
): AppRailDestinationId[] {
  if (!savedOrder || savedOrder.length === 0) {
    return [...APP_RAIL_DESTINATION_IDS]
  }
  const result: AppRailDestinationId[] = []
  const seen = new Set<AppRailDestinationId>()
  for (const raw of savedOrder) {
    if (isRailDestinationId(raw) && !seen.has(raw)) {
      seen.add(raw)
      result.push(raw)
    }
  }
  for (const id of APP_RAIL_DESTINATION_IDS) {
    if (!seen.has(id)) {
      result.push(id)
    }
  }
  return result
}

export function setRailDestinationOrder(order: readonly AppRailDestinationId[]): void {
  appStoreActions.updateAppRailPreferences({ appRailDestinationOrder: [...order] })
}

const DESTINATION_OPEN: Record<AppRailDestinationId, (state: AppState) => void> = {
  tasks: (state) => state.openTaskPage(),
  automations: (state) => state.openAutomationsPage(),
  artifacts: (state) => state.openArtifactsPage(),
  skills: (state) => state.openSkillsPage(),
  plugins: (state) => state.openPluginsPage(),
  mobile: (state) => state.openMobilePage(),
  speakout: (state) => state.openSpeakoutPage(),
  forge: (state) => state.openForgePage(),
  fx: (state) => state.openFxPage()
}

function isRailDestinationId(value: string): value is AppRailDestinationId {
  return APP_RAIL_DESTINATION_IDS.some((id) => id === value)
}

export function isRailDestinationShown(
  s: Pick<AppState, 'settings'> & Partial<Pick<AppState, 'appRailPreview'>>,
  id: AppRailDestinationId
): boolean {
  if (id === 'skills' && !s.settings?.skillsPageAvailable) {
    return false
  }
  return (
    s.appRailPreview?.preferences[DESTINATION_SETTING[id]] ?? DESTINATION_VISIBLE[id](s.settings)
  )
}

/** Shown destinations in rail order, joined into one string so the subscription compares a primitive. */
export function selectShownRailDestinationsKey(
  s: Pick<AppState, 'settings'> & Partial<Pick<AppState, 'appRailPreview'>>
): string {
  const order =
    s.appRailPreview?.preferences.appRailDestinationOrder ?? s.settings?.appRailDestinationOrder
  return resolveOrderedRailDestinations(order)
    .filter((id) => isRailDestinationShown(s, id))
    .join(',')
}

export function shownRailDestinationsFromKey(key: string): AppRailDestinationId[] {
  if (!key) {
    return []
  }
  const result: AppRailDestinationId[] = []
  const seen = new Set<AppRailDestinationId>()
  for (const raw of key.split(',')) {
    if (isRailDestinationId(raw) && !seen.has(raw)) {
      seen.add(raw)
      result.push(raw)
    }
  }
  return result
}

export const selectCurrentRailDestination = (s: AppState): AppRailDestinationId | null =>
  isRailDestinationId(s.activeView) ? s.activeView : null

/**
 * Open a rail destination. From Settings this runs only after its discard check approves, and Settings closes first so
 * the destination's own Close returns to the view before Settings rather than into Settings. An already-current
 * destination is left as it is: re-opening would reset its page state.
 */
export function activateRailDestination(id: AppRailDestinationId): void {
  navigateFromRail(() => {
    if (useAppStore.getState().activeView === 'settings') {
      useAppStore.getState().closeSettingsPage()
    }
    const state = useAppStore.getState()
    if (state.activeView === id) {
      return
    }
    DESTINATION_OPEN[id](state)
  })
}
