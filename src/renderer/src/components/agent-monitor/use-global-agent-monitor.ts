import { useMemo, useSyncExternalStore } from 'react'
import { useAppStore } from '@/store'
import { selectBotsEnabled } from '@/lib/bots-enabled'
import { readBots, subscribeToBotChanges } from '@/lib/bot-catalog-snapshot'
import { botRefKey } from '@/lib/bot-hosts'
import { useAllAgentPaneThreads } from '@/components/activity/threads/use-agent-pane-threads'
import { activityThreadStatusId } from '@/components/activity/threads/activity-thread-presentation'
import { isChildWorkerEntry } from '@/components/activity/inbox/activity-inbox'
import { useActivityInboxBotSources } from '@/components/activity/inbox/ActivityInboxBotRows'
import { buildBotItemEntries, type ItemEntry } from '@/components/activity/inbox/activity-inbox-bot-item-reads'
import { useBotItemsByBot } from '@/components/activity/inbox/use-bot-items-by-bot'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import type { AgentPaneThread } from '@/components/activity/threads/activity-thread-types'
import type { Bot } from '../../../../shared/bot-types'
import type { HostAccessRequest } from '@/lib/bot-access-requests'

const NO_BOTS: readonly Bot[] = []

function isThreadChildWorker(thread: AgentPaneThread): boolean {
  return (
    isChildWorkerEntry(thread.currentAgentEntry) ||
    isChildWorkerEntry(thread.paneEntry) ||
    isChildWorkerEntry(thread.latestEvent?.entry)
  )
}

export type GlobalAgentMonitorBuckets = {
  needsYouThreads: AgentPaneThread[]
  errorThreads: AgentPaneThread[]
  unreadDoneThreads: AgentPaneThread[]
  runningThreads: AgentPaneThread[]
}

export function classifyGlobalAgentThreads(
  allThreads: readonly AgentPaneThread[]
): GlobalAgentMonitorBuckets {
  const needsYouThreads: AgentPaneThread[] = []
  const errorThreads: AgentPaneThread[] = []
  const unreadDoneThreads: AgentPaneThread[] = []
  const runningThreads: AgentPaneThread[] = []

  for (const thread of allThreads) {
    if (isThreadChildWorker(thread)) {
      continue
    }
    const status = activityThreadStatusId(thread)
    if (
      status === 'waiting' ||
      status === 'blocked' ||
      status === 'permission' ||
      thread.migrationUnsupportedPtyId !== undefined
    ) {
      needsYouThreads.push(thread)
      continue
    }
    if (status === 'failed' || status === 'unconfirmed') {
      errorThreads.push(thread)
      continue
    }
    if (thread.currentAgentState === 'working' || thread.currentAgentState === 'monitoring') {
      runningThreads.push(thread)
      continue
    }
    if (thread.unread && status === 'done') {
      unreadDoneThreads.push(thread)
    }
  }

  const byNewest = (a: AgentPaneThread, b: AgentPaneThread): number =>
    b.latestTimestamp - a.latestTimestamp
  needsYouThreads.sort(byNewest)
  errorThreads.sort(byNewest)
  unreadDoneThreads.sort(byNewest)
  runningThreads.sort(byNewest)

  return { needsYouThreads, errorThreads, unreadDoneThreads, runningThreads }
}

export type GlobalAgentMonitorCounts = {
  needsYouCount: number
  runningCount: number
  errorCount: number
  unreadDoneCount: number
  totalAttentionCount: number
}

export function useGlobalAgentMonitorCounts(): GlobalAgentMonitorCounts {
  const { allThreads } = useAllAgentPaneThreads({ inbox: true })
  const sources = useActivityInboxBotSources()

  return useMemo(() => {
    const buckets = classifyGlobalAgentThreads(allThreads)
    const botNeedsYouCount = sources.bots.reduce((sum, entry) => sum + Math.max(1, entry.count), 0)
    const needsYouCount =
      botNeedsYouCount + sources.requests.length + buckets.needsYouThreads.length
    const runningCount = buckets.runningThreads.length
    const errorCount = buckets.errorThreads.length
    const unreadDoneCount = buckets.unreadDoneThreads.length
    return {
      needsYouCount,
      runningCount,
      errorCount,
      unreadDoneCount,
      totalAttentionCount: needsYouCount + errorCount + unreadDoneCount
    }
  }, [allThreads, sources.bots, sources.requests.length])
}

export type GlobalAgentMonitorData = GlobalAgentMonitorBuckets & {
  bots: readonly Bot[]
  botSources: ReturnType<typeof useActivityInboxBotSources>['bots']
  accessRequests: readonly HostAccessRequest[]
  botItems: ItemEntry[]
  itemsByBot: ReturnType<typeof useBotItemsByBot>[0]
  onItems: ReturnType<typeof useBotItemsByBot>[1]
  acknowledgeAgents: ReturnType<typeof useAllAgentPaneThreads>['storeData']['acknowledgeAgents']
}

export function useGlobalAgentMonitorData(): GlobalAgentMonitorData {
  const { storeData, allThreads } = useAllAgentPaneThreads({ inbox: true })
  const allBots = useSyncExternalStore(subscribeToBotChanges, readBots)
  const botsEnabled = useAppStore(selectBotsEnabled)
  const bots = botsEnabled ? allBots : NO_BOTS
  const sources = useActivityInboxBotSources()
  const itemMarks = useAppStoreKey('botItemActivityMarks')
  const [itemsByBot, onItems] = useBotItemsByBot()

  const buckets = useMemo(() => classifyGlobalAgentThreads(allThreads), [allThreads])
  const countedBotsByKey = useMemo(
    () => new Map(sources.bots.map(({ bot }) => [botRefKey(bot), bot])),
    [sources.bots]
  )
  const botItems = useMemo(
    () => buildBotItemEntries(itemsByBot, countedBotsByKey, itemMarks, null),
    [itemsByBot, countedBotsByKey, itemMarks]
  )

  return {
    ...buckets,
    bots,
    botSources: sources.bots,
    accessRequests: sources.requests,
    botItems,
    itemsByBot,
    onItems,
    acknowledgeAgents: storeData.acknowledgeAgents
  }
}
