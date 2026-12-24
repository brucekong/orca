import { useAppStore } from '@/store'
import { activateAndRevealWorktree } from '@/lib/workspace/activation/worktree-activation'
import { openWorkspaceBrowserTab } from '@/lib/browser/workspace/workspace-browser-tab-open'
import { openSystemHttpLink } from '@/lib/browser/navigation/http-link-routing'
import { resolvePortOpenInOrcaBrowser } from '@/lib/workspace-ports/workspace-port-browser-open'
import {
  buildNpmScriptLaunchCommand,
  detectPackageManager,
  formatShortBranchName,
  inferBasePortForScript,
  parsePackageJsonScripts,
  type PackageManagerKind
} from '../../../../../shared/bots/worktree-npm-scripts'
import type { Worktree } from '../../../../../shared/worktree/types'

export type WorktreeNpmScriptStatus = 'idle' | 'starting' | 'running' | 'stopped' | 'error'

export type DetectedLauncherLink = {
  url: string
  label: string
}

export type WorktreeNpmLauncherEntry = {
  worktreeId: string
  worktreeName: string
  worktreePath: string
  repoId: string
  packageManager: PackageManagerKind
  scripts: Record<string, string>
  selectedScript: string | null
  loadingScripts: boolean
  loadError: string | null
  status: WorktreeNpmScriptStatus
  ptyId: string | null
  tabId: string | null
  allocatedPort: number | null
  detectedPorts: number[]
  detectedLinks: DetectedLauncherLink[]
  error: string | null
  startedAt: number | null
  visibleInStatusBar: boolean
}

export function createInitialLauncherEntry(worktree: Worktree): WorktreeNpmLauncherEntry {
  return {
    worktreeId: worktree.id,
    worktreeName: formatShortBranchName(worktree.branch, worktree.displayName),
    worktreePath: worktree.path,
    repoId: worktree.repoId,
    packageManager: 'npm',
    scripts: {},
    selectedScript: null,
    loadingScripts: false,
    loadError: null,
    status: 'idle',
    ptyId: null,
    tabId: null,
    allocatedPort: null,
    detectedPorts: [],
    detectedLinks: [],
    error: null,
    startedAt: null,
    visibleInStatusBar: false
  }
}

const ANSI_ESCAPE_RE =
  // eslint-disable-next-line no-control-regex
  /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b\[[0-?]*[ -/]*[@-~]|\x1b[@-Z\\-_]/g

export function stripAnsiEscapes(text: string): string {
  return text.replace(ANSI_ESCAPE_RE, '')
}

export function extractShortLauncherErrorHint(
  rawOutput: string,
  exitCode: number,
  launchedCommand?: string
): string {
  const cleaned = rawOutput.replace(ANSI_ESCAPE_RE, '')
  const lines = cleaned
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) => !launchedCommand || !line.includes(launchedCommand))
  const priorityLine =
    lines.find((line) =>
      /\b(error|err!|failed|cannot|not found|not available|enoent|eaddrinuse)\b/i.test(line)
    ) ?? lines.at(-1)
  if (!priorityLine) {
    return `Exited with code ${exitCode}`
  }
  return priorityLine.length > 140 ? `${priorityLine.slice(0, 137)}...` : priorityLine
}

export function collectUsedLauncherPorts(
  entries: Iterable<{
    worktreeId: string
    status: string
    allocatedPort: number | null
    detectedPorts: number[]
  }>,
  excludeWorktreeId: string
): number[] {
  const ports = new Set<number>()
  for (const entry of entries) {
    if (entry.worktreeId === excludeWorktreeId) {
      continue
    }
    if (entry.status === 'running' || entry.status === 'starting') {
      if (entry.allocatedPort) {
        ports.add(entry.allocatedPort)
      }
      for (const port of entry.detectedPorts) {
        ports.add(port)
      }
    }
  }
  const scans = useAppStore.getState().workspacePortScansByKey
  for (const scan of Object.values(scans)) {
    for (const port of scan.ports) {
      ports.add(port.port)
    }
  }
  return Array.from(ports)
}

export async function allocateFreeLauncherPort(
  basePort: number,
  excludePorts: number[]
): Promise<number> {
  if (typeof window !== 'undefined' && window.api?.workspacePorts?.findFreePort) {
    try {
      const result = await window.api.workspacePorts.findFreePort({ basePort, excludePorts })
      if (Number.isInteger(result.port) && result.port > 0) {
        return result.port
      }
    } catch {
      // Fall back to local exclusion if remote/preload lacks findFreePort.
    }
  }
  const excluded = new Set(excludePorts)
  for (let candidate = basePort; candidate < basePort + 200; candidate += 1) {
    if (!excluded.has(candidate)) {
      return candidate
    }
  }
  return basePort
}

export function openNpmLauncherUrlInBrowser(
  worktreeId: string,
  url: string,
  event?: React.MouseEvent<HTMLElement>
): void {
  const settings = useAppStore.getState().settings
  const openInOrca = resolvePortOpenInOrcaBrowser({
    settings,
    event,
    isMac:
      typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || navigator.userAgent)
  })
  if (openInOrca) {
    void openWorkspaceBrowserTab({
      workspaceId: worktreeId,
      url,
      intent: { kind: 'url' }
    })
  } else {
    void openSystemHttpLink(url)
  }
}

export function openNpmLauncherPortInBrowser(
  worktreeId: string,
  port: number,
  event?: React.MouseEvent<HTMLElement>
): void {
  openNpmLauncherUrlInBrowser(worktreeId, `http://localhost:${port}`, event)
}

export function revealNpmLauncherTerminal(worktreeId: string, tabId: string | null): void {
  activateAndRevealWorktree(worktreeId)
  const store = useAppStore.getState()
  store.setActiveTabType('terminal', worktreeId)
  if (tabId) {
    store.setActiveTab(tabId)
  }
}

export function joinWorktreePath(dir: string, file: string): string {
  const sep = dir.includes('\\') ? '\\' : '/'
  return `${dir.replace(/[\\/]+$/, '')}${sep}${file}`
}

export async function readWorktreeNpmManifest(worktreePath: string): Promise<{
  scripts: Record<string, string>
  packageManager: PackageManagerKind
}> {
  const pkgPath = joinWorktreePath(worktreePath, 'package.json')
  const [fileResult, dirEntries] = await Promise.all([
    window.api.fs.readFile({ filePath: pkgPath }),
    window.api.fs.readDir({ dirPath: worktreePath }).catch(() => [])
  ])
  const parsed = parsePackageJsonScripts(fileResult.content)
  const packageManager = detectPackageManager(
    parsed.packageManagerField,
    dirEntries.map((entry) => entry.name)
  )
  return { scripts: parsed.scripts, packageManager }
}

export async function spawnWorktreeNpmScript(args: {
  worktree: Worktree
  packageManager: PackageManagerKind
  scriptName: string
  scriptCmd: string | undefined
  usedPorts: number[]
}): Promise<{ ptyId: string; tabId: string; allocatedPort: number }> {
  const basePort = inferBasePortForScript(args.scriptCmd)
  const allocatedPort = await allocateFreeLauncherPort(basePort, args.usedPorts)
  const command = buildNpmScriptLaunchCommand(
    args.packageManager,
    args.scriptName,
    args.scriptCmd,
    allocatedPort
  )
  const spawned = await window.api.pty.spawn({
    cols: 80,
    rows: 24,
    cwd: args.worktree.path,
    command,
    commandDelivery: 'provider',
    env: { PORT: String(allocatedPort), VITE_PORT: String(allocatedPort) },
    worktreeId: args.worktree.id,
    initiallyHidden: true
  })
  const tab = useAppStore.getState().createTab(args.worktree.id, undefined, undefined, {
    activate: false,
    initialPtyId: spawned.id,
    quickCommandLabel: `${args.packageManager} ${args.scriptName}`
  })
  return { ptyId: spawned.id, tabId: tab.id, allocatedPort }
}

export async function scanRunningWorktreePorts(
  worktreeIds: readonly string[]
): Promise<Record<string, number[]>> {
  const scan = await window.api.workspacePorts.scan({})
  const result: Record<string, number[]> = {}
  for (const worktreeId of worktreeIds) {
    result[worktreeId] = Array.from(
      new Set(
        scan.ports
          .filter((port) => port.kind === 'workspace' && port.owner.worktreeId === worktreeId)
          .map((port) => port.port)
      )
    ).sort((a, b) => a - b)
  }
  return result
}
