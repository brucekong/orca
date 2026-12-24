import { useMemo } from 'react'
import { useAppStore } from '@/store'
import {
  LOCAL_EXECUTION_HOST_ID,
  normalizeExecutionHostId
} from '../../../../../shared/execution-host/execution-host'
import type { Bot } from '../../../../../shared/bot-types'
import type { Worktree } from '../../../../../shared/worktree/types'
import type { AppState } from '@/store/types'

export type BotLauncherWorktreeOption = {
  worktree: Worktree
  repoName: string
  isProjectWorktree: boolean
}

function collectProjectRepoIds(
  project: AppState['projects'][number],
  projectHostSetups: AppState['projectHostSetups']
): Set<string> {
  const repoIds = new Set<string>(project.sourceRepoIds)
  for (const member of project.members ?? []) {
    if (member.repoId) {
      repoIds.add(member.repoId)
    }
  }
  for (const setup of projectHostSetups) {
    if (setup.projectId === project.id) {
      repoIds.add(setup.repoId)
    }
  }
  return repoIds
}

export function resolveBotLauncherWorktrees(args: {
  bot: Bot | null
  projects: AppState['projects']
  repos: readonly { id: string; displayName: string; hostId?: string }[]
  projectHostSetups: AppState['projectHostSetups']
  worktreesByRepo: Readonly<Record<string, readonly Worktree[]>>
}): BotLauncherWorktreeOption[] {
  const { bot, projects, repos, projectHostSetups, worktreesByRepo } = args
  if (!bot) {
    return []
  }
  const botHostId = normalizeExecutionHostId(bot.hostId ?? LOCAL_EXECUTION_HOST_ID)
  const repoById = new Map(repos.map((repo) => [repo.id, repo]))
  const project = bot.projectId ? projects.find((entry) => entry.id === bot.projectId) : undefined
  const projectRepoIds = project ? collectProjectRepoIds(project, projectHostSetups) : null

  const projectOptions: BotLauncherWorktreeOption[] = []
  const fallbackOptions: BotLauncherWorktreeOption[] = []

  for (const [repoId, worktrees] of Object.entries(worktreesByRepo)) {
    const repo = repoById.get(repoId)
    const repoName = repo?.displayName ?? repoId
    const inProject = projectRepoIds ? projectRepoIds.has(repoId) : false

    for (const worktree of worktrees) {
      if (worktree.isArchived) {
        continue
      }
      const wtHostId = normalizeExecutionHostId(worktree.hostId ?? LOCAL_EXECUTION_HOST_ID)
      if (wtHostId !== botHostId) {
        continue
      }
      const option: BotLauncherWorktreeOption = {
        worktree,
        repoName,
        isProjectWorktree: inProject
      }
      if (inProject) {
        projectOptions.push(option)
      } else {
        fallbackOptions.push(option)
      }
    }
  }

  return projectOptions.length > 0 ? projectOptions : fallbackOptions
}

export function useBotLauncherWorktrees(bot: Bot | null): BotLauncherWorktreeOption[] {
  const projects = useAppStore((s) => s.projects)
  const repos = useAppStore((s) => s.repos)
  const projectHostSetups = useAppStore((s) => s.projectHostSetups)
  const worktreesByRepo = useAppStore((s) => s.worktreesByRepo)

  return useMemo(
    () =>
      resolveBotLauncherWorktrees({
        bot,
        projects,
        repos,
        projectHostSetups,
        worktreesByRepo
      }),
    [bot, projects, repos, projectHostSetups, worktreesByRepo]
  )
}
