import { acquirePtyDeliveryInterest } from '@/components/terminal-pane/pty-transport/delivery/pty-delivery-interest'
import {
  extractShortLauncherErrorHint,
  stripAnsiEscapes,
  type DetectedLauncherLink
} from './bot-npm-launcher-actions'

const MAX_OUTPUT_TAIL_CHARS = 4096
const MAX_DETECTED_LINKS = 100
const PENDING_LINE_FLUSH_MS = 150
// eslint-disable-next-line no-control-regex
const OSC_133_C_RE = /\x1b\]133;C(?:\x07|\x1b\\)/
// eslint-disable-next-line no-control-regex
const OSC_133_D_RE = /\x1b\]133;D(?:;(\d+))?(?:\x07|\x1b\\)/
const URL_RE = /https?:\/\/[^\s<>"'`)\]]+/g
const TRAILING_URL_PUNCT_RE = /[.,;:!?)\]}│┃─`'"<>]+$/g
const LEADING_DECORATION_RE = /^[\s➜→•●◦▪▸›✔✓ℹ⚡🚀🌐🔗\-*+>│┃|]+/u
const TRAILING_LABEL_PUNCT_RE = /[\s:\-–—=>|│┃]+$/
const SEPARATOR_ONLY_RE = /^[-=_│┃─┌┐└┘├┤┬┴┼*#•·.\s]+$/

export type LauncherLinkParser = {
  feedChunk: (chunk: string) => boolean
  flushPending: () => boolean
  reset: () => void
  getLinks: () => DetectedLauncherLink[]
}

export function createLauncherLinkParser(): LauncherLinkParser {
  let rawPendingLine = ''
  let recentHeading: string | null = null
  let detectedLinks: DetectedLauncherLink[] = []
  const seenUrls = new Set<string>()

  const processLine = (cleanLine: string): boolean => {
    const trimmed = cleanLine.trim()
    if (!trimmed) {
      return false
    }

    URL_RE.lastIndex = 0
    const matches = Array.from(trimmed.matchAll(URL_RE))
    if (matches.length === 0) {
      const heading = cleanLabelSegment(trimmed)
      if (heading.length > 0 && heading.length <= 60 && !SEPARATOR_ONLY_RE.test(heading)) {
        recentHeading = heading
      }
      return false
    }

    let added = false
    for (const match of matches) {
      if (detectedLinks.length >= MAX_DETECTED_LINKS) {
        break
      }
      const rawMatch = match[0]
      const cleanedUrl = rawMatch.replace(TRAILING_URL_PUNCT_RE, '')
      if (!cleanedUrl) {
        continue
      }
      let parsedUrl: URL
      try {
        parsedUrl = new URL(cleanedUrl)
      } catch {
        continue
      }
      if (!parsedUrl.hostname || parsedUrl.hostname.endsWith('.')) {
        continue
      }
      if (seenUrls.has(cleanedUrl)) {
        continue
      }
      const label = deriveUrlContextLabel(
        trimmed,
        match.index ?? 0,
        rawMatch.length,
        parsedUrl,
        recentHeading
      )
      seenUrls.add(cleanedUrl)
      detectedLinks.push({ url: cleanedUrl, label })
      added = true
    }
    return added
  }

  const processRawLine = (rawLine: string): boolean => {
    // PTY output uses CRLF (\r\n), so strip trailing CR before checking for mid-line CR overwrites.
    const withoutTrailingCr = rawLine.replace(/\r+$/, '')
    const visibleSegment = withoutTrailingCr.includes('\r')
      ? (withoutTrailingCr.split('\r').pop() ?? '')
      : withoutTrailingCr
    return processLine(stripAnsiEscapes(visibleSegment))
  }

  return {
    feedChunk(chunk: string): boolean {
      const combined = rawPendingLine + chunk
      const parts = combined.split('\n')
      rawPendingLine = (parts.pop() ?? '').slice(-MAX_OUTPUT_TAIL_CHARS)
      let updated = false
      for (const rawLine of parts) {
        if (processRawLine(rawLine)) {
          updated = true
        }
      }
      return updated
    },
    flushPending(): boolean {
      if (!rawPendingLine) {
        return false
      }
      const line = rawPendingLine
      rawPendingLine = ''
      return processRawLine(line)
    },
    reset(): void {
      rawPendingLine = ''
      recentHeading = null
      detectedLinks = []
      seenUrls.clear()
    },
    getLinks(): DetectedLauncherLink[] {
      return [...detectedLinks]
    }
  }
}

type PtyOutputTracker = {
  sawCommandStart: boolean
  outputTail: string
  hasPendingLine: boolean
  pendingFlushTimer: number | null
  linkParser: LauncherLinkParser
  command: string
  releaseDeliveryInterest: () => void
}

const ptyOutputTrackers = new Map<string, PtyOutputTracker>()
let ptyListenersAttached = false

let listenersCallbacks: {
  onPtyFinished: (ptyId: string, exitCode: number, errorHint: string | null) => void
  onPtyLinksDetected: (ptyId: string, links: DetectedLauncherLink[]) => void
} | null = null

function cleanLabelSegment(raw: string): string {
  return raw
    .replace(LEADING_DECORATION_RE, '')
    .replace(TRAILING_LABEL_PUNCT_RE, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function truncateLabel(label: string): string {
  return label.length > 56 ? `${label.slice(0, 53)}...` : label
}

function deriveUrlContextLabel(
  cleanLine: string,
  matchIndex: number,
  rawMatchLength: number,
  parsedUrl: URL,
  recentHeading: string | null
): string {
  const pathSegments = parsedUrl.pathname.split('/').filter(Boolean)
  const lastSegment = pathSegments.at(-1) ?? null

  const rawPrefix = cleanLine.slice(0, matchIndex)
  const prefix = cleanLabelSegment(rawPrefix)

  if (prefix.length > 0 && prefix.length <= 48 && !SEPARATOR_ONLY_RE.test(prefix)) {
    const normalized = prefix
      .replace(/^\(([^)]+)\)$/, '$1')
      .replace(/\s*\(([^)]+)\)\s*$/, ' · $1')
      .trim()
    if (lastSegment && !normalized.toLowerCase().includes(lastSegment.toLowerCase())) {
      return truncateLabel(`${lastSegment} · ${normalized}`)
    }
    return truncateLabel(normalized)
  }

  const rawSuffix = cleanLine.slice(matchIndex + rawMatchLength).trim()
  const parenSuffixMatch = /^\(([^)]{1,32})\)/.exec(rawSuffix)
  const suffixTag = parenSuffixMatch ? cleanLabelSegment(parenSuffixMatch[1]) : null

  const contextTag =
    suffixTag || (recentHeading && recentHeading.length <= 40 ? recentHeading : null)
  if (lastSegment && contextTag && !contextTag.toLowerCase().includes(lastSegment.toLowerCase())) {
    return truncateLabel(`${lastSegment} · ${contextTag}`)
  }
  if (lastSegment) {
    return truncateLabel(lastSegment)
  }
  if (contextTag && contextTag.length <= 32) {
    return truncateLabel(contextTag)
  }
  return truncateLabel(parsedUrl.host)
}

function clearPendingFlushTimer(tracker: PtyOutputTracker): void {
  if (tracker.pendingFlushTimer !== null) {
    window.clearTimeout(tracker.pendingFlushTimer)
    tracker.pendingFlushTimer = null
  }
}

function flushPendingLine(ptyId: string, tracker: PtyOutputTracker): void {
  clearPendingFlushTimer(tracker)
  if (!tracker.hasPendingLine) {
    return
  }
  tracker.hasPendingLine = false
  if (tracker.linkParser.flushPending()) {
    listenersCallbacks?.onPtyLinksDetected(ptyId, tracker.linkParser.getLinks())
  }
}

export function trackLauncherPty(ptyId: string, command: string): void {
  const existing = ptyOutputTrackers.get(ptyId)
  if (existing) {
    clearPendingFlushTimer(existing)
    existing.releaseDeliveryInterest()
  }
  ptyOutputTrackers.set(ptyId, {
    sawCommandStart: false,
    outputTail: '',
    hasPendingLine: false,
    pendingFlushTimer: null,
    linkParser: createLauncherLinkParser(),
    command,
    releaseDeliveryInterest: acquirePtyDeliveryInterest(ptyId)
  })
}

export function untrackLauncherPty(ptyId: string): void {
  const existing = ptyOutputTrackers.get(ptyId)
  if (existing) {
    clearPendingFlushTimer(existing)
    existing.releaseDeliveryInterest()
  }
  ptyOutputTrackers.delete(ptyId)
}

export function ensureLauncherPtyListeners(callbacks: {
  onPtyFinished: (ptyId: string, exitCode: number, errorHint: string | null) => void
  onPtyLinksDetected: (ptyId: string, links: DetectedLauncherLink[]) => void
}): void {
  listenersCallbacks = callbacks
  if (ptyListenersAttached || typeof window === 'undefined') {
    return
  }
  ptyListenersAttached = true

  const settle = (ptyId: string, exitCode: number): void => {
    const tracker = ptyOutputTrackers.get(ptyId)
    if (tracker) {
      clearPendingFlushTimer(tracker)
      tracker.releaseDeliveryInterest()
    }
    ptyOutputTrackers.delete(ptyId)
    const errorHint =
      exitCode !== 0
        ? extractShortLauncherErrorHint(tracker?.outputTail ?? '', exitCode, tracker?.command)
        : null
    listenersCallbacks?.onPtyFinished(ptyId, exitCode, errorHint)
  }

  window.api?.pty?.onExit?.((event) => {
    settle(event.id, event.code ?? 0)
  })

  window.api?.pty?.onData?.((event) => {
    const tracker = ptyOutputTrackers.get(event.id)
    if (!tracker) {
      return
    }
    const chunk = event.data
    if (!tracker.sawCommandStart && OSC_133_C_RE.test(chunk)) {
      tracker.sawCommandStart = true
      tracker.outputTail = ''
      tracker.hasPendingLine = false
      tracker.linkParser.reset()
      clearPendingFlushTimer(tracker)
    }
    tracker.outputTail = (tracker.outputTail + chunk).slice(-MAX_OUTPUT_TAIL_CHARS)

    if (tracker.linkParser.feedChunk(chunk)) {
      listenersCallbacks?.onPtyLinksDetected(event.id, tracker.linkParser.getLinks())
    }

    clearPendingFlushTimer(tracker)
    tracker.hasPendingLine = !chunk.endsWith('\n')
    if (tracker.hasPendingLine) {
      tracker.pendingFlushTimer = window.setTimeout(() => {
        const current = ptyOutputTrackers.get(event.id)
        if (current === tracker) {
          flushPendingLine(event.id, tracker)
        }
      }, PENDING_LINE_FLUSH_MS)
    }

    if (tracker.sawCommandStart) {
      const doneMatch = OSC_133_D_RE.exec(chunk)
      if (doneMatch) {
        const exitCode = doneMatch[1] ? Number.parseInt(doneMatch[1], 10) : 0
        settle(event.id, Number.isFinite(exitCode) ? exitCode : 0)
      }
    }
  })
}
