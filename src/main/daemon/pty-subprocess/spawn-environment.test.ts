import { afterEach, expect, it, vi } from 'vitest'
import { createPtyShellLaunchPlan } from './shell-launch-plan'
import { createDaemonPtyEnvironment } from './spawn-environment'
import type { PtySubprocessOptions } from './pty-subprocess'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

it('drops the inherited Chromium crashpad pipe but keeps an explicit one (#19792)', () => {
  vi.stubEnv('Chrome_Crashpad_Pipe_Name', '\\\\.\\pipe\\crashpad_999999_DEADBEEFCAFEBABE')

  const env = createDaemonPtyEnvironment({
    sessionId: 'pane',
    cols: 80,
    rows: 24,
    env: { CHROME_CRASHPAD_PIPE_NAME: 'explicit' }
  })

  expect(
    Object.entries(env).filter(([key]) => key.toUpperCase() === 'CHROME_CRASHPAD_PIPE_NAME')
  ).toEqual([['CHROME_CRASHPAD_PIPE_NAME', 'explicit']])
})

it.skipIf(process.platform !== 'win32')(
  'exports the pane handle from a daemon PowerShell PTY (#49580)',
  () => {
    const opts = {
      sessionId: 'pane',
      cols: 80,
      rows: 24,
      cwd: 'C:\\work',
      shellOverride: 'powershell.exe',
      env: { ORCA_TERMINAL_HANDLE: 'term_daemon', ORCA_RUNTIME_SOURCE_ID: 'install-1' }
    }
    const env = createDaemonPtyEnvironment(opts)
    createPtyShellLaunchPlan(opts, env)

    expect(env.WSLENV?.split(':')).toEqual(
      expect.arrayContaining(['ORCA_TERMINAL_HANDLE/u', 'ORCA_RUNTIME_SOURCE_ID/u'])
    )
  }
)

it('suppresses the Oh-My-Zsh update prompt only for startup commands, keeping caller overrides', () => {
  vi.stubEnv('DISABLE_AUTO_UPDATE', undefined)
  const launchEnv = (opts: Partial<PtySubprocessOptions>): Record<string, string> => {
    const spawn = { sessionId: 'pane', cols: 80, rows: 24, ...opts }
    const env = createDaemonPtyEnvironment(spawn)
    createPtyShellLaunchPlan(spawn, env)
    return env
  }

  expect(launchEnv({ command: 'codex' }).DISABLE_AUTO_UPDATE).toBe('true')
  expect(launchEnv({}).DISABLE_AUTO_UPDATE).toBeUndefined()
  expect(
    launchEnv({ command: 'codex', envToDelete: ['DISABLE_AUTO_UPDATE'] }).DISABLE_AUTO_UPDATE
  ).toBeUndefined()
  expect(
    launchEnv({ command: 'codex', env: { DISABLE_AUTO_UPDATE: 'false' } }).DISABLE_AUTO_UPDATE
  ).toBe('false')
})

it('strips the compatibility layer Windows applied to Orca.exe before spawning a pane (#58145)', () => {
  vi.spyOn(process, 'platform', 'get').mockReturnValue('win32')
  vi.stubEnv('__COMPAT_LAYER', 'DetectorsAppHealth')

  const env = createDaemonPtyEnvironment({ sessionId: 'pane', cols: 80, rows: 24 })

  expect(env.__COMPAT_LAYER).toBeUndefined()
})

it('strips inherited Volta image PATH, NODE_PATH, and pnpm lifecycle vars while keeping VOLTA_HOME/bin', () => {
  vi.stubEnv('VOLTA_HOME', '/Users/dev/.volta')
  vi.stubEnv('_VOLTA_TOOL_RECURSION', '1')
  vi.stubEnv('NODE', '/Users/dev/.volta/tools/image/node/26.13.0/bin/node')
  vi.stubEnv('PNPM_SCRIPT_SRC_DIR', '/Users/dev/orca')
  vi.stubEnv(
    'PATH',
    '/Users/dev/orca/node_modules/.bin:/Users/dev/pnpm/dist/node-gyp-bin:/Users/dev/.volta/tools/image/node/26.13.0/bin:/Users/dev/.volta/tools/image/yarn/1.22.19/bin:/Users/dev/.volta/bin:/usr/local/bin'
  )
  vi.stubEnv('NODE_PATH', '/Users/dev/.volta/tools/shared:')
  vi.stubEnv('PNPM_PACKAGE_NAME', 'orca')
  vi.stubEnv('pnpm_config_verify_deps_before_run', 'false')
  vi.stubEnv('npm_execpath', '/Users/dev/pnpm')
  vi.stubEnv('npm_node_execpath', '/Users/dev/.volta/tools/image/node/26.13.0/bin/node')
  vi.stubEnv('npm_config_node_gyp', '/Users/dev/node-gyp.js')
  vi.stubEnv('npm_config_user_agent', 'pnpm/12.18.0 npm/? node/? darwin arm64')

  const env = createDaemonPtyEnvironment({ sessionId: 'pane', cols: 80, rows: 24 })

  expect(env.PATH).toBe('/Users/dev/.volta/bin:/usr/local/bin')
  expect(env.VOLTA_HOME).toBe('/Users/dev/.volta')
  expect(env._VOLTA_TOOL_RECURSION).toBeUndefined()
  expect(env.NODE).toBeUndefined()
  expect(env.PNPM_SCRIPT_SRC_DIR).toBeUndefined()
  expect(env.NODE_PATH).toBeUndefined()
  expect(env.PNPM_PACKAGE_NAME).toBeUndefined()
  expect(env.pnpm_config_verify_deps_before_run).toBeUndefined()
  expect(env.npm_execpath).toBeUndefined()
  expect(env.npm_node_execpath).toBeUndefined()
  expect(env.npm_config_node_gyp).toBeUndefined()
  expect(env.npm_config_user_agent).toBeUndefined()
})
