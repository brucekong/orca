import {
  AGENT_SESSION_ATTACHMENT_MAX_BYTES
} from '../../../../shared/agent-session/agent-session-attachments'
import type {
  QuickAskBotItem,
  QuickAskClipboardHint,
  QuickAskImageAttachment
} from '../../../../shared/quick-ask/quick-ask-types'

export function getClipboardHintKey(hint: QuickAskClipboardHint | null): string | null {
  if (!hint) {
    return null
  }
  return hint.kind === 'text'
    ? `text:${hint.text}`
    : `img:${hint.image.byteLength}:${hint.image.dataUrl.slice(0, 64)}`
}

export function formatClipboardSnippet(text: string, isCodeOrError: boolean): string {
  return isCodeOrError ? `\n\`\`\`\n${text}\n\`\`\`` : `\n${text}`
}

export type QuickAskSlashTemplate = {
  id: string
  command: string
  label: string
  template: string
}

export const QUICK_ASK_SLASH_TEMPLATES: readonly QuickAskSlashTemplate[] = [
  {
    id: 'fix',
    command: '/fix',
    label: 'Fix bug or error',
    template: 'Fix the following issue and explain the root cause:\n'
  },
  {
    id: 'review',
    command: '/review',
    label: 'Review code or diff',
    template: 'Review the following code for bugs, edge cases, and clarity:\n'
  },
  {
    id: 'explain',
    command: '/explain',
    label: 'Explain how it works',
    template: 'Explain how this works step by step:\n'
  },
  {
    id: 'translate',
    command: '/translate',
    label: 'Translate text',
    template: 'Translate the following clearly and naturally:\n'
  },
  {
    id: 'test',
    command: '/test',
    label: 'Write or run tests',
    template: 'Write concise tests covering the main cases and edge cases for:\n'
  },
  {
    id: 'summarize',
    command: '/summarize',
    label: 'Summarize concisely',
    template: 'Summarize the key points concisely:\n'
  }
]

export type QuickAskInlineTrigger =
  | { kind: 'slash'; query: string; start: number; end: number }
  | { kind: 'mention'; query: string; start: number; end: number }

export function detectQuickAskTrigger(
  value: string,
  cursor: number
): QuickAskInlineTrigger | null {
  const before = value.slice(0, cursor)
  // Slash command only at the very start of the input (first line).
  const slashMatch = /^\/([^\s/]*)$/.exec(before)
  if (slashMatch) {
    return {
      kind: 'slash',
      query: slashMatch[1].toLowerCase(),
      start: 0,
      end: cursor
    }
  }
  const mentionMatch = /(?:^|\s)@([^\s@]*)$/.exec(before)
  if (mentionMatch) {
    const atIndex = before.lastIndexOf('@')
    return {
      kind: 'mention',
      query: mentionMatch[1].toLowerCase(),
      start: atIndex,
      end: cursor
    }
  }
  return null
}

export function filterSlashTemplates(query: string): QuickAskSlashTemplate[] {
  if (!query) {
    return [...QUICK_ASK_SLASH_TEMPLATES]
  }
  return QUICK_ASK_SLASH_TEMPLATES.filter(
    (item) =>
      item.command.slice(1).includes(query) || item.label.toLowerCase().includes(query)
  )
}

export function filterBotsByQuery(
  bots: readonly QuickAskBotItem[],
  query: string
): QuickAskBotItem[] {
  if (!query) {
    return [...bots]
  }
  return bots.filter(
    (bot) =>
      bot.name.toLowerCase().includes(query) || bot.agent.toLowerCase().includes(query)
  )
}

export async function extractPastedImages(
  items: DataTransferItemList | undefined,
  currentCount: number,
  maxCount: number
): Promise<{ images: QuickAskImageAttachment[]; error: string | null }> {
  const imageItems = Array.from(items ?? []).filter((item) => item.type.startsWith('image/'))
  if (imageItems.length === 0) {
    return { images: [], error: null }
  }
  const remaining = Math.max(0, maxCount - currentCount)
  if (remaining === 0) {
    return { images: [], error: `Maximum ${maxCount} images per message.` }
  }
  const files = imageItems
    .slice(0, remaining)
    .map((item) => item.getAsFile())
    .filter((f): f is File => f !== null)
  const valid = (await Promise.all(files.map(readClipboardImageFile))).filter(
    (img): img is QuickAskImageAttachment => img !== null
  )
  return {
    images: valid,
    error: valid.length < files.length ? 'Some images exceeded the size limit and were skipped.' : null
  }
}

export function readClipboardImageFile(file: File): Promise<QuickAskImageAttachment | null> {
  return new Promise((resolve) => {
    if (file.size > AGENT_SESSION_ATTACHMENT_MAX_BYTES) {
      resolve(null)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      if (!dataUrl) {
        resolve(null)
        return
      }
      resolve({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: file.name || `pasted-${Date.now()}.png`,
        mimeType: file.type || 'image/png',
        dataUrl,
        byteLength: file.size
      })
    }
    reader.onerror = () => resolve(null)
    reader.readAsDataURL(file)
  })
}
