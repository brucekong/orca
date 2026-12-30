import { app, clipboard } from 'electron'
import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { readFile, unlink } from 'node:fs/promises'
import { join } from 'node:path'
import { promisify } from 'node:util'
import {
  AGENT_SESSION_ATTACHMENT_MAX_BYTES,
  AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT,
  sanitizeAgentSessionAttachmentName
} from '../../../shared/agent-session/agent-session-attachments'
import { OWNER_ACTS_FOR } from '../../../shared/bots/access/bot-acts-for'
import { botHome } from '../../../shared/bots/chats/bot-home-of'
import type { Bot } from '../../../shared/bot-types'
import type {
  QuickAskCaptureResult,
  QuickAskClipboardHint,
  QuickAskDeliveryMode,
  QuickAskImageAttachment,
  QuickAskNeedsYouSummary,
  QuickAskRecentDispatch,
  QuickAskSendRequest
} from '../../../shared/quick-ask/quick-ask-types'
import { runtimeBotChats, startBotSession } from '../../bots/chats/bot-chat-session'
import { getAgentSessionAttachmentStore } from '../../native-chat/agent-session-attachments/agent-session-attachment-store-registry'
import { getStructuredAgentSessionHost } from '../../native-chat/agent-session-wire/host/structured-agent-session-registry'
import { ensurePersistedStructuredAgentSessionHostUnlessRefused } from '../../runtime/agent-session/installation/structured-agent-session-host-refusal'
import { readAgentSessionRecordStore } from '../../runtime/orchestration/addressing/session-lineage/structured-session-lineage'
import { mintAgentSessionOperationId } from '../../runtime/orchestration/mailbox/structured-pointer/structured-pointer-operation-id'
import type { OrcaRuntimeService } from '../../runtime/orca-runtime'

const execFileAsync = promisify(execFile)
const MAX_CLIPBOARD_TEXT_CHARS = 20_000
const MIN_CLIPBOARD_SINGLE_LINE_CHARS = 24

export type RecordedDispatch = {
  botId: string
  botName: string
  sessionId: string
  deliveryMode: QuickAskDeliveryMode
  sentAt: number
  promptPreview: string
  deliveryState?: 'pending' | 'accepted' | 'failed'
  deliveryError?: string
}

function looksLikeCodeOrError(text: string): boolean {
  return (
    /\b(Error|TypeError|ReferenceError|SyntaxError|Exception|Traceback|ENOENT|EACCES)\b/.test(
      text
    ) ||
    /^\s+at\s+\S+/m.test(text) ||
    /=>|\bfunction\b|\bconst\b|\bimport\b|\bexport\b|[{};]/.test(text)
  )
}

export async function readQuickAskClipboardHint(): Promise<QuickAskClipboardHint | null> {
  try {
    const items = await clipboard.read()
    for (const item of items) {
      const pngType = item.types.find((t) => t === 'image/png' || t.includes('public.png'))
      if (pngType) {
        const blob = await item.getType(pngType)
        if (
          blob instanceof Blob &&
          blob.size > 0 &&
          blob.size <= AGENT_SESSION_ATTACHMENT_MAX_BYTES
        ) {
          const png = Buffer.from(await blob.arrayBuffer())
          return {
            kind: 'image',
            image: {
              id: `clip-${Date.now()}`,
              name: `clipboard-${Date.now()}.png`,
              mimeType: 'image/png',
              dataUrl: `data:image/png;base64,${png.toString('base64')}`,
              byteLength: png.byteLength
            }
          }
        }
      }
    }
    const raw = await clipboard.readText()
    const trimmed = raw.trim()
    if (!trimmed || trimmed.length > MAX_CLIPBOARD_TEXT_CHARS) {
      return null
    }
    const lines = trimmed.split(/\r?\n/)
    const isUrl = /^https?:\/\/\S+$/i.test(trimmed)
    const isCodeOrError = looksLikeCodeOrError(trimmed)
    if (
      lines.length < 2 &&
      !isUrl &&
      !isCodeOrError &&
      trimmed.length < MIN_CLIPBOARD_SINGLE_LINE_CHARS
    ) {
      return null
    }
    const preview = trimmed.replace(/\s+/g, ' ').slice(0, 80)
    return {
      kind: 'text',
      text: trimmed,
      lineCount: lines.length,
      preview,
      isCodeOrError
    }
  } catch {
    return null
  }
}

export async function captureQuickAskRegionScreenshot(): Promise<QuickAskCaptureResult> {
  if (process.platform !== 'darwin') {
    return { ok: false, error: 'Region screenshot is only supported on macOS.' }
  }
  const filePath = join(app.getPath('temp'), `orca-quick-ask-${randomUUID()}.png`)
  try {
    await execFileAsync('screencapture', ['-i', '-x', filePath])
    const buffer = await readFile(filePath).catch(() => null)
    if (!buffer || buffer.byteLength === 0) {
      return { ok: false, cancelled: true }
    }
    if (buffer.byteLength > AGENT_SESSION_ATTACHMENT_MAX_BYTES) {
      return { ok: false, error: 'Screenshot exceeded attachment size limit.' }
    }
    const name = `screenshot-${Date.now()}.png`
    return {
      ok: true,
      image: {
        id: `shot-${Date.now()}`,
        name,
        mimeType: 'image/png',
        dataUrl: `data:image/png;base64,${buffer.toString('base64')}`,
        byteLength: buffer.byteLength
      }
    }
  } catch (error) {
    // screencapture exits with status 1 when the user presses Esc to cancel.
    const code =
      typeof error === 'object' && error !== null && 'code' in error ? error.code : undefined
    if (code === 1) {
      return { ok: false, cancelled: true }
    }
    const message = error instanceof Error ? error.message : String(error)
    return { ok: false, error: message }
  } finally {
    await unlink(filePath).catch(() => undefined)
  }
}

export function resolveRecentDispatchStatus(
  dispatch: RecordedDispatch | null
): QuickAskRecentDispatch | null {
  if (!dispatch) {
    return null
  }
  const base = {
    botId: dispatch.botId,
    botName: dispatch.botName,
    sessionId: dispatch.sessionId,
    deliveryMode: dispatch.deliveryMode,
    sentAt: dispatch.sentAt,
    promptPreview: dispatch.promptPreview
  }
  if (dispatch.deliveryState === 'failed') {
    return {
      ...base,
      status: 'error',
      ...(dispatch.deliveryError ? { replyPreview: dispatch.deliveryError } : {})
    }
  }
  if (dispatch.deliveryState === 'pending') {
    return { ...base, status: 'running' }
  }
  const host = getStructuredAgentSessionHost()
  const running = dispatch.sessionId
    ? (host?.reads.agentRunning(dispatch.sessionId) ?? false)
    : false
  const lastTurn = dispatch.sessionId
    ? readAgentSessionRecordStore()?.getRecord(dispatch.sessionId)?.lastTurn
    : undefined
  let status: QuickAskRecentDispatch['status'] = running ? 'running' : 'settled'
  if (!running && lastTurn?.state === 'open') {
    status = 'running'
  } else if (!running && lastTurn?.outcome && lastTurn.outcome !== 'success') {
    status = 'error'
  }
  return {
    ...base,
    status,
    ...(lastTurn?.reply ? { replyPreview: lastTurn.reply } : {})
  }
}

export async function readQuickAskNeedsYouSummary(
  runtime: OrcaRuntimeService
): Promise<QuickAskNeedsYouSummary | null> {
  try {
    const result = await runtime.parts.bots.botItems.needsYouCounts(Date.now())
    if (!result) {
      return null
    }
    const botsById = new Map(runtime.parts.bots.records.list().map((bot) => [bot.id, bot.name]))
    const bots = Object.entries(result.counts)
      .filter(([, count]) => count > 0)
      .map(([botId, count]) => ({
        botId,
        botName: botsById.get(botId) ?? botId,
        count
      }))
    const totalCount = bots.reduce((sum, entry) => sum + entry.count, 0)
    return { totalCount, bots }
  } catch {
    return null
  }
}

function decodeImageDataUrl(attachment: QuickAskImageAttachment): { name: string; buffer: Buffer } {
  const match = /^data:[^;]+;base64,(.+)$/i.exec(attachment.dataUrl)
  if (!match) {
    throw new Error(`Invalid image attachment payload: ${attachment.name}`)
  }
  const buffer = Buffer.from(match[1], 'base64')
  const name = sanitizeAgentSessionAttachmentName(attachment.name || 'pasted-image.png')
  return { name, buffer }
}

export type PreparedQuickAskDispatch = {
  bot: Bot
  deliveryMode: QuickAskDeliveryMode
  text: string
  decodedImages: { name: string; buffer: Buffer }[]
  sessionId: string
}

export function prepareQuickAskDispatch(
  runtime: OrcaRuntimeService,
  request: QuickAskSendRequest
): { ok: true; prepared: PreparedQuickAskDispatch } | { ok: false; error: string } {
  const text = typeof request.text === 'string' ? request.text.trim() : ''
  const images = Array.isArray(request.images) ? request.images : []
  if (!request.botId || (!text && images.length === 0)) {
    return { ok: false, error: 'Message or image attachment is required' }
  }
  if (images.length > AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT) {
    return {
      ok: false,
      error: `Maximum ${AGENT_SESSION_MESSAGE_IMAGE_MAX_COUNT} images per message.`
    }
  }
  const bot = runtime.parts.bots.records.list().find((entry) => entry.id === request.botId)
  if (!bot) {
    return { ok: false, error: 'Selected bot not found' }
  }
  const decodedImages: { name: string; buffer: Buffer }[] = []
  try {
    for (const image of images) {
      decodedImages.push(decodeImageDataUrl(image))
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
  const deliveryMode: QuickAskDeliveryMode =
    request.deliveryMode === 'new-chat' ? 'new-chat' : 'home'
  const sessionId = deliveryMode === 'new-chat' ? randomUUID() : (botHome(bot, 'owner') ?? '')
  return { ok: true, prepared: { bot, deliveryMode, text, decodedImages, sessionId } }
}

export async function executeQuickAskDispatch(
  runtime: OrcaRuntimeService,
  prepared: PreparedQuickAskDispatch
): Promise<{ ok: true; sessionId: string } | { ok: false; error: string }> {
  const { bot, deliveryMode, text, decodedImages } = prepared
  try {
    const storedImages: { path: string }[] = []
    if (decodedImages.length > 0) {
      await ensurePersistedStructuredAgentSessionHostUnlessRefused(() =>
        runtime.parts.chatHost.ensureStructuredAgentSessionHost()
      )
      const attachmentStore = getAgentSessionAttachmentStore()
      if (!attachmentStore) {
        return { ok: false, error: 'Attachment store is not ready' }
      }
      for (const { name, buffer } of decodedImages) {
        const path = await attachmentStore.storeFile(name, buffer)
        storedImages.push({ path })
      }
    }
    if (deliveryMode === 'new-chat') {
      const sessionId = await startBotSession(runtime, bot, {
        sessionId: prepared.sessionId,
        actsFor: { actsFor: [...OWNER_ACTS_FOR] },
        message: {
          clientMessageId: mintAgentSessionOperationId(Date.now()),
          text,
          run: storedImages.length > 0 ? { images: storedImages } : undefined
        }
      })
      return { ok: true, sessionId }
    }
    const delivered = await runtimeBotChats(runtime).sendToChat(
      bot.id,
      'owner',
      text,
      undefined,
      storedImages.length > 0 ? { images: storedImages } : undefined
    )
    if (delivered.outcome.kind === 'refused') {
      return { ok: false, error: delivered.outcome.refusal.message }
    }
    return { ok: true, sessionId: delivered.sessionId }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) }
  }
}
