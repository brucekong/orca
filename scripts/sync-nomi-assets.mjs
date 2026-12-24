#!/usr/bin/env node
/**
 * Sync NOMI avatar data & renderer assets from buddies-generator into Orca.
 * Usage:
 *   node scripts/sync-nomi-assets.mjs [--src <path-to-buddies-generator/src/core>]
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

const repoRoot = path.resolve(import.meta.dirname, '..')
const targetDir = path.join(repoRoot, 'src/renderer/src/components/nomi')

const argSrc = process.argv.find((arg) => arg.startsWith('--src='))?.slice('--src='.length)
const srcIdx = process.argv.indexOf('--src')
const flagSrc = srcIdx !== -1 ? process.argv[srcIdx + 1] : undefined

const candidateDirs = [
  argSrc,
  flagSrc,
  process.env.BUDDIES_GENERATOR_CORE_DIR,
  path.resolve(repoRoot, '../../buddies-generator/merganser/src/core'),
  path.resolve(repoRoot, '../buddies-generator/src/core'),
  '/Users/xuelei.kong/orca/workspaces/buddies-generator/merganser/src/core'
].filter(Boolean)

const sourceDir = candidateDirs.find((dir) => fs.existsSync(path.join(dir, 'nomi-avatar-data.ts')))
if (!sourceDir) {
  console.error(
    'Could not locate buddies-generator core directory. Pass --src <path> or set BUDDIES_GENERATOR_CORE_DIR.'
  )
  process.exit(1)
}

const FILES = ['nomi-avatar-data.ts', 'nomi-avatar-renderer.ts']
const syncedPaths = []

for (const file of FILES) {
  const from = path.join(sourceDir, file)
  const to = path.join(targetDir, file)
  if (!fs.existsSync(from)) {
    console.error(`Missing source file: ${from}`)
    process.exit(1)
  }
  fs.copyFileSync(from, to)
  syncedPaths.push(to)
  console.log(`Synced ${from} -> ${path.relative(repoRoot, to)}`)
}

const oxfmtBin = path.join(repoRoot, 'node_modules/.bin/oxfmt')
if (fs.existsSync(oxfmtBin)) {
  try {
    execFileSync(oxfmtBin, syncedPaths, { stdio: 'inherit' })
  } catch {
    console.warn('oxfmt formatting skipped or failed; check manually if needed.')
  }
}
