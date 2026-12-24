import { Clipboard, X } from 'lucide-react'
import type {
  QuickAskClipboardHint,
  QuickAskImageAttachment
} from '../../../../shared/quick-ask/quick-ask-types'

export function QuickAskAttachments({
  clipboardHint,
  showClipboardHint,
  images,
  onAttachClipboard,
  onDismissClipboard,
  onRemoveImage
}: {
  clipboardHint: QuickAskClipboardHint | null
  showClipboardHint: boolean
  images: readonly QuickAskImageAttachment[]
  onAttachClipboard: () => void
  onDismissClipboard: () => void
  onRemoveImage: (id: string) => void
}): React.JSX.Element | null {
  if (!showClipboardHint && images.length === 0) {
    return null
  }
  return (
    <>
      {showClipboardHint && clipboardHint ? (
        <div className="mt-2 flex items-center gap-1.5">
          <button
            type="button"
            onClick={onAttachClipboard}
            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-0.5 text-2xs text-foreground transition-colors hover:bg-accent"
          >
            <Clipboard className="size-3 shrink-0 text-muted-foreground" />
            <span className="truncate">
              {clipboardHint.kind === 'image'
                ? '+ Attach clipboard image'
                : `+ Attach clipboard (${clipboardHint.lineCount} ${clipboardHint.lineCount === 1 ? 'line' : 'lines'}): ${clipboardHint.preview}`}
            </span>
          </button>
          <button
            type="button"
            aria-label="Dismiss clipboard suggestion"
            onClick={onDismissClipboard}
            className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </div>
      ) : null}

      {images.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative flex items-center gap-1.5 rounded-md border border-border bg-card p-1 pr-6"
            >
              <img src={img.dataUrl} alt={img.name} className="size-7 rounded object-cover" />
              <span className="max-w-[120px] truncate text-2xs text-muted-foreground">
                {img.name}
              </span>
              <button
                type="button"
                aria-label="Remove attachment"
                onClick={() => onRemoveImage(img.id)}
                className="absolute right-1 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </>
  )
}
