import { botRefKey } from '@/lib/bot-hosts'
import { useDocumentDarkTheme } from '@/hooks/theme/use-document-dark-theme'
import type { Bot } from '#shared/bot-types'
import { botGroupFaces } from '../../../../../shared/bots/groups/bot-group-face-layout'
import { NativeChatSettingsButton } from '../../native-chat/appearance/NativeChatSettingsButton'
import { BotGroupFaces } from './BotGroupFaces'

const HEADER_STYLE: React.CSSProperties & Record<'--orca-pane-title-bg', string> = {
  '--orca-pane-title-bg': 'var(--chat-canvas)'
}

export function BotGroupChatHeader({
  members,
  title,
  showTitle = true,
  focused,
  colorScheme
}: {
  members: readonly Bot[]
  title: string
  showTitle?: boolean
  focused: boolean
  colorScheme: React.CSSProperties['colorScheme']
}): React.JSX.Element {
  const documentDark = useDocumentDarkTheme()
  const light = colorScheme ? colorScheme === 'light' : !documentDark
  const settingsBar = (
    <div
      className="pane-title-bar z-20"
      data-chromeless=""
      data-active-pane={focused ? '' : undefined}
      data-pane-title-surface={light ? 'light' : 'dark'}
      style={HEADER_STYLE}
    >
      <div className="pane-title-actions ml-auto flex shrink-0 items-center gap-0">
        <NativeChatSettingsButton />
      </div>
    </div>
  )
  if (!showTitle) {
    return settingsBar
  }
  return (
    <header
      data-bot-group-header=""
      className="@container/bot-chat-header relative flex h-10 shrink-0 items-center justify-center gap-1.5 px-10 [@container(height<15rem)]:h-8"
    >
      {members.length ? (
        <BotGroupFaces
          faces={botGroupFaces(members, botRefKey)}
          slot={24}
          className="size-pane-card-header"
        />
      ) : null}
      <h2
        className="truncate text-[length:min(var(--text-sm),var(--chat-ui-size))] font-medium text-chat-foreground @max-[20rem]/bot-chat-header:text-xs"
        title={title}
      >
        {title}
      </h2>
      {settingsBar}
    </header>
  )
}
