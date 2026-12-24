import { useEffect, useState } from 'react'
import type { GlobalSettings } from '../../../../../shared/settings/global-settings-types'
import { DEFAULT_QUICK_ASK_SHORTCUT } from '../../../../../shared/quick-ask/quick-ask-types'
import { SettingsGroup } from '../section-layout/SettingsGroup'
import { SettingsRow, SettingsSwitchRow } from '../form-controls/SettingsFormControls'
import { SearchableSetting } from '../section-layout/SearchableSetting'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import { matchesSettingsSearch, type SettingsSearchEntry } from '../search/settings-search'

const QUICK_ASK_SHORTCUT_PRESETS: readonly { value: string; macLabel: string; otherLabel: string }[] = [
  {
    value: 'CommandOrControl+Shift+Space',
    macLabel: '⌘ + ⇧ + Space',
    otherLabel: 'Ctrl + Shift + Space'
  },
  {
    value: 'Alt+Space',
    macLabel: '⌥ + Space',
    otherLabel: 'Alt + Space'
  },
  {
    value: 'CommandOrControl+Alt+Space',
    macLabel: '⌘ + ⌥ + Space',
    otherLabel: 'Ctrl + Alt + Space'
  },
  {
    value: 'CommandOrControl+Shift+K',
    macLabel: '⌘ + ⇧ + K',
    otherLabel: 'Ctrl + Shift + K'
  }
]

const QUICK_ASK_SEARCH_ENTRIES: SettingsSearchEntry[] = [
  {
    title: 'Global Quick Ask',
    description: 'Summon a floating mini-window from any app to dispatch a message to a bot.',
    keywords: ['quick ask', 'shortcut', 'hotkey', 'spotlight', 'raycast', 'bot']
  }
]

export function QuickAskSettingSection({
  settings,
  updateSettings
}: {
  settings: GlobalSettings
  updateSettings: (updates: Partial<GlobalSettings>) => void
}): React.JSX.Element | null {
  const query = useAppStoreKey('settingsSearchQuery')
  const isMac = navigator.userAgent.includes('Mac')
  const enabled = settings.quickAsk?.enabled !== false
  const shortcut = settings.quickAsk?.shortcut?.trim() || DEFAULT_QUICK_ASK_SHORTCUT
  const [registered, setRegistered] = useState<boolean | null>(null)

  useEffect(() => {
    let cancelled = false
    void window.api.quickAsk
      ?.getShortcutStatus()
      .then((status) => {
        if (!cancelled) {
          setRegistered(status.registered)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRegistered(null)
        }
      })
    return () => {
      cancelled = true
    }
  }, [enabled, shortcut])

  if (!matchesSettingsSearch(query, QUICK_ASK_SEARCH_ENTRIES)) {
    return null
  }

  return (
    <SettingsGroup title="Quick Ask">
      <SearchableSetting
        title="Global Quick Ask"
        description="Summon a floating mini-window from any app to dispatch a message to a bot."
        keywords={QUICK_ASK_SEARCH_ENTRIES[0].keywords}
      >
        <SettingsSwitchRow
          label="Global Quick Ask"
          description="Summon a floating mini-window from any app without bringing Orca forward."
          checked={enabled}
          onChange={() =>
            updateSettings({ quickAsk: { ...settings.quickAsk, enabled: !enabled } })
          }
        />
      </SearchableSetting>
      {enabled ? (
        <SettingsRow
          label="Global shortcut"
          description={
            registered === false
              ? 'Could not register this shortcut (it may be claimed by another app).'
              : 'Press from any app or full-screen space to open Quick Ask.'
          }
          control={
            <Select
              value={shortcut}
              onValueChange={(value) =>
                updateSettings({ quickAsk: { ...settings.quickAsk, shortcut: value } })
              }
            >
              <SelectTrigger size="sm" className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {QUICK_ASK_SHORTCUT_PRESETS.map((preset) => (
                  <SelectItem key={preset.value} value={preset.value}>
                    {isMac ? preset.macLabel : preset.otherLabel}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
        />
      ) : null}
    </SettingsGroup>
  )
}
