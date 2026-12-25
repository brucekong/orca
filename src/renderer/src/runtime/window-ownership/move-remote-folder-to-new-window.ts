import { toast } from 'sonner'
import { translate } from '@/i18n/i18n'
import { findBotByWorkspace } from '@/components/bots/workspaces/bot-workspace'
import { readHostBots } from '@/lib/bot-catalog'
import { claimWindowItem } from '@/lib/workspace/ownership/window-ownership-client'
import {
  workspaceIdentityOf,
  type WindowWorkspaceRef
} from '../../../../shared/window-ownership/window-claims'
import { formatBotClaimRefusal, moveFailedMessage } from './window-ownership-toast-labels'

export async function handleMoveRemoteFolderToNewWindow(ref: WindowWorkspaceRef): Promise<void> {
  const bot = findBotByWorkspace(readHostBots(ref.hostId), ref.workspaceKey, ref.hostId)
  const claim = bot
    ? ({
        kind: 'bot',
        hostId: ref.hostId,
        homeWorkspaceKey: ref.workspaceKey,
        botId: bot.id
      } as const)
    : ({
        kind: 'workspace',
        hostId: ref.hostId,
        workspaceKey: ref.workspaceKey
      } as const)
  try {
    const result = await claimWindowItem(claim, 'new-window', { select: true })
    if (!result.ok && result.code !== 'commit_failed') {
      toast.error(
        bot
          ? formatBotClaimRefusal(result.code)
          : moveFailedMessage({
              workspaces: [workspaceIdentityOf(ref.hostId, ref.workspaceKey)],
              targetWindowKey: '',
              reason: result.code
            })
      )
    }
  } catch {
    toast.error(
      bot
        ? translate('bots.windowMenu.failed', 'Could not open bot in a new window.')
        : moveFailedMessage({
            workspaces: [workspaceIdentityOf(ref.hostId, ref.workspaceKey)],
            targetWindowKey: '',
            reason: 'target_failed'
          })
    )
  }
}
