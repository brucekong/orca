import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Bot } from '../../../../../shared/bot-types'
import { useAppStore } from '@/store'
import { publishBots } from '@/lib/bot-catalog-snapshot'
import { botSidebarEntryKey } from '@/components/bots/hosts/bot-sidebar-entry-keys'
import {
  ALL_SPACE_ID,
  assignBotFolderToActiveSpace,
  assignBotToActiveSpace,
  assignRepoToActiveSpace,
  moveBotFolderToSpace,
  moveBotToSpace,
  moveRepoToSpace,
  readSidebarSpacesSnapshot,
  removeBotFolderFromAllSpaces,
  reorderSpaces
} from './sidebar-spaces-store'
import { writeSidebarSpacesSnapshot } from './sidebar-spaces-snapshot'
import { upsertAddedRepoWithProjectHostSetup } from '@/components/sidebar/project-admission/completion/add-repo-store-upsert'
import { filterBotFolderLayoutForSpace } from '@/components/bots/folders/bot-folder-partial-view'

function makeTestBot(overrides: Partial<Bot> = {}): Bot {
  return {
    id: 'bot-default',
    name: 'Test Bot',
    hostId: 'local',
    folder: 'test-bot',
    folderWorkspaceId: 'fw-test',
    agent: 'claude',
    avatar: null,
    paused: false,
    notifications: { needsPermission: true, taskComplete: true, couldNotFinish: true },
    members: [],
    slack: null,
    linear: null,
    github: null,
    chatSessionId: 'chat-test',
    createdAt: 1,
    updatedAt: 1,
    ...overrides
  }
}

describe('moveBotToSpace and moveRepoToSpace', () => {
  const bot1 = makeTestBot({ id: 'bot-1', projectId: 'repo-1' })
  const bot2 = makeTestBot({ id: 'bot-2', projectId: 'repo-1' })
  const bot3 = makeTestBot({ id: 'bot-3', projectId: 'repo-2' })
  const bot1Key = botSidebarEntryKey(bot1)
  const bot2Key = botSidebarEntryKey(bot2)
  const bot3Key = botSidebarEntryKey(bot3)
  const groupKey = 'group:room-1'

  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value)
      },
      removeItem: (key: string) => {
        storage.delete(key)
      },
      clear: () => {
        storage.clear()
      }
    })

    useAppStore.setState({
      repos: [
        { id: 'repo-1', name: 'Repo 1', path: '/tmp/repo-1' } as never,
        { id: 'repo-2', name: 'Repo 2', path: '/tmp/repo-2' } as never
      ],
      projects: [],
      projectHostSetups: []
    })
    publishBots([bot1, bot2, bot3])

    writeSidebarSpacesSnapshot({
      spaces: [
        {
          id: 'spaceA',
          name: 'Space A',
          icon: 'A',
          botKeys: [bot1Key, bot3Key, groupKey],
          repoIds: ['repo-1', 'repo-2']
        },
        {
          id: 'spaceB',
          name: 'Space B',
          icon: 'B',
          botKeys: [bot2Key],
          repoIds: ['repo-1']
        }
      ],
      activeSpaceId: ALL_SPACE_ID,
      lastActiveBySpaceId: {}
    })
  })

  it('removes a moved bot and its unneeded linked repos from all other spaces', () => {
    expect(moveBotToSpace('spaceB', bot3Key)).toBe(true)

    const { spaces } = readSidebarSpacesSnapshot()
    const spaceA = spaces.find((s) => s.id === 'spaceA')!
    const spaceB = spaces.find((s) => s.id === 'spaceB')!

    expect(spaceA.botKeys).toEqual([bot1Key, groupKey])
    expect(spaceA.repoIds).toEqual(['repo-1'])
    expect(spaceB.botKeys).toEqual([bot2Key, bot3Key])
    expect(spaceB.repoIds).toEqual(['repo-1', 'repo-2'])
  })

  it('moves a bot group key exclusively to the target space', () => {
    expect(moveBotToSpace('spaceB', groupKey)).toBe(true)

    const { spaces } = readSidebarSpacesSnapshot()
    expect(spaces.find((s) => s.id === 'spaceA')!.botKeys).not.toContain(groupKey)
    expect(spaces.find((s) => s.id === 'spaceB')!.botKeys).toContain(groupKey)
  })

  it('keeps a bot in the target space when already there and strips any duplicate membership', () => {
    writeSidebarSpacesSnapshot({
      spaces: [
        { id: 'spaceA', name: 'Space A', icon: 'A', botKeys: [bot1Key], repoIds: ['repo-1'] },
        { id: 'spaceB', name: 'Space B', icon: 'B', botKeys: [bot1Key], repoIds: ['repo-1'] }
      ],
      activeSpaceId: ALL_SPACE_ID,
      lastActiveBySpaceId: {}
    })

    expect(moveBotToSpace('spaceB', bot1Key)).toBe(true)

    const { spaces } = readSidebarSpacesSnapshot()
    expect(spaces.find((s) => s.id === 'spaceA')!.botKeys).toEqual([])
    expect(spaces.find((s) => s.id === 'spaceA')!.repoIds).toEqual([])
    expect(spaces.find((s) => s.id === 'spaceB')!.botKeys).toEqual([bot1Key])

    // Moving again to the same exclusive space is a no-op (never toggles it off).
    expect(moveBotToSpace('spaceB', bot1Key)).toBe(false)
    expect(readSidebarSpacesSnapshot().spaces.find((s) => s.id === 'spaceB')!.botKeys).toEqual([
      bot1Key
    ])
  })

  it('moves a repo exclusively to the target space', () => {
    expect(moveRepoToSpace('spaceB', 'repo-2')).toBe(true)

    const { spaces } = readSidebarSpacesSnapshot()
    expect(spaces.find((s) => s.id === 'spaceA')!.repoIds).toEqual(['repo-1'])
    expect(spaces.find((s) => s.id === 'spaceB')!.repoIds).toEqual(['repo-1', 'repo-2'])
  })

  it('assigns newly added repos and bots to the active custom space, and no-ops in ALL_SPACE_ID', () => {
    expect(assignRepoToActiveSpace('repo-3')).toBe(false)
    expect(assignBotToActiveSpace('local/bot-new')).toBe(false)

    writeSidebarSpacesSnapshot({
      spaces: [
        { id: 'spaceA', name: 'Space A', icon: 'A', botKeys: [bot1Key], repoIds: ['repo-1'] },
        { id: 'spaceB', name: 'Space B', icon: 'B', botKeys: [bot2Key], repoIds: ['repo-2'] }
      ],
      activeSpaceId: 'spaceA',
      lastActiveBySpaceId: {}
    })

    expect(assignRepoToActiveSpace('repo-3')).toBe(true)
    expect(assignBotToActiveSpace('local/bot-new')).toBe(true)

    const { spaces } = readSidebarSpacesSnapshot()
    const spaceA = spaces.find((s) => s.id === 'spaceA')!
    expect(spaceA.repoIds).toContain('repo-3')
    expect(spaceA.botKeys).toContain('local/bot-new')

    // Direct upsert path (create / clone / SSH add) also binds new repos to the active space,
    // without moving repos that are already present in another space.
    upsertAddedRepoWithProjectHostSetup({
      id: 'repo-4',
      name: 'Repo 4',
      displayName: 'Repo 4',
      path: '/tmp/repo-4'
    } as never)
    upsertAddedRepoWithProjectHostSetup({
      id: 'repo-2',
      name: 'Repo 2',
      displayName: 'Repo 2',
      path: '/tmp/repo-2'
    } as never)

    const updated = readSidebarSpacesSnapshot().spaces
    expect(updated.find((s) => s.id === 'spaceA')!.repoIds).toContain('repo-4')
    expect(updated.find((s) => s.id === 'spaceA')!.repoIds).not.toContain('repo-2')
    expect(updated.find((s) => s.id === 'spaceB')!.repoIds).toContain('repo-2')
  })

  it('scopes bot folders to their owning space so empty or space-owned folders do not leak to all spaces', () => {
    expect(assignBotFolderToActiveSpace('folder-uncat')).toBe(false)

    writeSidebarSpacesSnapshot({
      spaces: [
        { id: 'spaceA', name: 'Space A', icon: 'A', botKeys: [bot1Key], repoIds: ['repo-1'] },
        { id: 'spaceB', name: 'Space B', icon: 'B', botKeys: [bot2Key], repoIds: ['repo-2'] }
      ],
      activeSpaceId: 'spaceA',
      lastActiveBySpaceId: {}
    })

    expect(assignBotFolderToActiveSpace('folder-a')).toBe(true)
    expect(readSidebarSpacesSnapshot().spaces.find((s) => s.id === 'spaceA')!.botFolderIds).toEqual(
      ['folder-a']
    )

    const { spaces } = readSidebarSpacesSnapshot()
    const spaceA = spaces.find((s) => s.id === 'spaceA')!
    const spaceB = spaces.find((s) => s.id === 'spaceB')!
    const layout = {
      folders: [
        { id: 'folder-a', name: 'Folder A', icon: 'Layers', folded: false, keys: [] },
        { id: 'folder-uncat', name: 'Uncat', icon: 'Layers', folded: false, keys: [] }
      ],
      loose: ['folder:folder-a', 'folder:folder-uncat']
    }

    expect(
      filterBotFolderLayoutForSpace(layout, [{ id: bot1Key }], spaceA, spaces).folders.map(
        (f) => f.id
      )
    ).toEqual(['folder-a'])
    expect(
      filterBotFolderLayoutForSpace(layout, [{ id: bot2Key }], spaceB, spaces).folders.map(
        (f) => f.id
      )
    ).toEqual([])
    expect(
      filterBotFolderLayoutForSpace(layout, [], null, spaces).folders.map((f) => f.id)
    ).toEqual(['folder-uncat'])

    // Moving a folder to spaceB moves ownership exclusively; deleting removes it from all spaces.
    expect(moveBotFolderToSpace('spaceB', 'folder-a')).toBe(true)
    const afterMove = readSidebarSpacesSnapshot().spaces
    expect(afterMove.find((s) => s.id === 'spaceA')!.botFolderIds).toBeUndefined()
    expect(afterMove.find((s) => s.id === 'spaceB')!.botFolderIds).toEqual(['folder-a'])

    removeBotFolderFromAllSpaces('folder-a')
    expect(
      readSidebarSpacesSnapshot().spaces.find((s) => s.id === 'spaceB')!.botFolderIds
    ).toBeUndefined()
  })
})

describe('reorderSpaces', () => {
  beforeEach(() => {
    const storage = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value)
      },
      removeItem: (key: string) => {
        storage.delete(key)
      },
      clear: () => {
        storage.clear()
      }
    })

    writeSidebarSpacesSnapshot({
      spaces: [
        { id: 'spaceA', name: 'Space A', icon: 'A', botKeys: [], repoIds: ['repo-1'] },
        { id: 'spaceB', name: 'Space B', icon: 'B', botKeys: [], repoIds: ['repo-2'] },
        { id: 'spaceC', name: 'Space C', icon: 'C', botKeys: [], repoIds: ['repo-3'] }
      ],
      activeSpaceId: 'spaceB',
      lastActiveBySpaceId: {
        spaceB: { kind: 'worktree', worktreeId: 'wt-b', hostId: null }
      }
    })
  })

  it('reorders spaces, persists to localStorage, and preserves activeSpaceId', () => {
    expect(reorderSpaces(['spaceC', 'spaceA', 'spaceB'])).toBe(true)

    const snapshot = readSidebarSpacesSnapshot()
    expect(snapshot.spaces.map((s) => s.id)).toEqual(['spaceC', 'spaceA', 'spaceB'])
    expect(snapshot.activeSpaceId).toBe('spaceB')
    expect(snapshot.lastActiveBySpaceId.spaceB).toEqual({
      kind: 'worktree',
      worktreeId: 'wt-b',
      hostId: null
    })

    const persisted = JSON.parse(localStorage.getItem('orca.sidebar.spaces.v1')!) as {
      spaces: { id: string }[]
      activeSpaceId: string
    }
    expect(persisted.spaces.map((s) => s.id)).toEqual(['spaceC', 'spaceA', 'spaceB'])
    expect(persisted.activeSpaceId).toBe('spaceB')
  })

  it('ignores ALL_SPACE_ID, duplicates, and unknown IDs while preserving omitted spaces', () => {
    expect(reorderSpaces([ALL_SPACE_ID, 'spaceC', 'unknown', 'spaceC'])).toBe(true)
    expect(readSidebarSpacesSnapshot().spaces.map((s) => s.id)).toEqual([
      'spaceC',
      'spaceA',
      'spaceB'
    ])
  })

  it('returns false when order is unchanged', () => {
    expect(reorderSpaces(['spaceA', 'spaceB', 'spaceC'])).toBe(false)
    expect(readSidebarSpacesSnapshot().spaces.map((s) => s.id)).toEqual([
      'spaceA',
      'spaceB',
      'spaceC'
    ])
  })
})
