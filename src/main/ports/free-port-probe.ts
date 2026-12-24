import { createServer } from 'node:net'

const DEFAULT_BASE_PORT = 3000
const MIN_USER_PORT = 1024
const MAX_PORT = 65535
const MAX_PROBE_ATTEMPTS = 200

function tryBindPort(port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    const server = createServer()
    server.unref()
    server.once('error', () => {
      resolve(false)
    })
    server.listen({ port, host, exclusive: true }, () => {
      server.close(() => resolve(true))
    })
  })
}

async function isPortFree(port: number): Promise<boolean> {
  if (!(await tryBindPort(port, '127.0.0.1'))) {
    return false
  }
  return tryBindPort(port, '0.0.0.0')
}

/** Probe for the first unused TCP port starting at `basePort`, skipping `excludePorts`. */
export async function findFreeTcpPort(options?: {
  basePort?: number
  excludePorts?: readonly number[]
}): Promise<number> {
  const rawBase = options?.basePort ?? DEFAULT_BASE_PORT
  const basePort = Number.isFinite(rawBase)
    ? Math.min(MAX_PORT, Math.max(MIN_USER_PORT, Math.trunc(rawBase)))
    : DEFAULT_BASE_PORT
  const excluded = new Set(
    (options?.excludePorts ?? []).filter((port) => Number.isInteger(port) && port > 0)
  )

  for (let offset = 0; offset < MAX_PROBE_ATTEMPTS; offset += 1) {
    const candidate = basePort + offset
    if (candidate > MAX_PORT) {
      break
    }
    if (excluded.has(candidate)) {
      continue
    }
    if (await isPortFree(candidate)) {
      return candidate
    }
  }

  return new Promise((resolve, reject) => {
    const server = createServer()
    server.unref()
    server.once('error', reject)
    server.listen({ port: 0, host: '127.0.0.1', exclusive: true }, () => {
      const address = server.address()
      const port = typeof address === 'object' && address ? address.port : basePort
      server.close(() => resolve(port))
    })
  })
}
