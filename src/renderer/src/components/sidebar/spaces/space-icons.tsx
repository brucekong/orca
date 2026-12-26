import React from 'react'
import {
  BookOpen,
  Boxes,
  Briefcase,
  Code2,
  Coffee,
  Compass,
  Cpu,
  FlaskConical,
  FolderGit2,
  Globe,
  Home,
  Layers,
  LayoutGrid,
  MessageSquare,
  Rocket,
  Shield,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
  type LucideIcon
} from 'lucide-react'

export const DEFAULT_SPACE_ICON_ID = 'layers'

export const SPACE_ICON_OPTIONS = [
  { id: 'layers', label: 'Layers', Icon: Layers },
  { id: 'briefcase', label: 'Briefcase', Icon: Briefcase },
  { id: 'code', label: 'Code', Icon: Code2 },
  { id: 'terminal', label: 'Terminal', Icon: Terminal },
  { id: 'folder-git', label: 'Repository', Icon: FolderGit2 },
  { id: 'cpu', label: 'Compute', Icon: Cpu },
  { id: 'boxes', label: 'Modules', Icon: Boxes },
  { id: 'compass', label: 'Explore', Icon: Compass },
  { id: 'wrench', label: 'Tools', Icon: Wrench },
  { id: 'message', label: 'Chat', Icon: MessageSquare },
  { id: 'book', label: 'Docs', Icon: BookOpen },
  { id: 'flask', label: 'Lab', Icon: FlaskConical },
  { id: 'shield', label: 'Security', Icon: Shield },
  { id: 'zap', label: 'Fast', Icon: Zap },
  { id: 'grid', label: 'Overview', Icon: LayoutGrid },
  { id: 'coffee', label: 'Break', Icon: Coffee },
  { id: 'globe', label: 'Web', Icon: Globe },
  { id: 'rocket', label: 'Launch', Icon: Rocket },
  { id: 'sparkles', label: 'AI', Icon: Sparkles },
  { id: 'home', label: 'Home', Icon: Home }
] as const

export type SpaceIconId = (typeof SPACE_ICON_OPTIONS)[number]['id']

const ICON_BY_ID = new Map<string, LucideIcon>(
  SPACE_ICON_OPTIONS.map((option) => [option.id, option.Icon])
)

const LEGACY_EMOJI_TO_ICON_ID: Record<string, SpaceIconId> = {
  '💼': 'briefcase',
  '🚀': 'rocket',
  '🤖': 'cpu',
  '🧠': 'cpu',
  '🛠️': 'wrench',
  '🛠': 'wrench',
  '🧪': 'flask',
  '📚': 'book',
  '🎮': 'boxes',
  '🏠': 'home',
  '✨': 'sparkles',
  '🔥': 'zap',
  '⚡': 'zap',
  '🌿': 'compass',
  '💻': 'code',
  '🌐': 'globe',
  '☕': 'coffee',
  '💬': 'message',
  '🛡️': 'shield',
  '🛡': 'shield',
  '📦': 'boxes',
  '🗂️': 'layers',
  '🗂': 'layers'
}

export function resolveSpaceIconId(rawIcon: string | null | undefined): SpaceIconId {
  const trimmed = rawIcon?.trim()
  if (!trimmed) {
    return DEFAULT_SPACE_ICON_ID
  }
  if (ICON_BY_ID.has(trimmed)) {
    return trimmed as SpaceIconId
  }
  return LEGACY_EMOJI_TO_ICON_ID[trimmed] ?? DEFAULT_SPACE_ICON_ID
}

export function SpaceIcon({
  icon,
  className,
  strokeWidth = 1.85
}: {
  icon: string | null | undefined
  className?: string
  strokeWidth?: number
}): React.JSX.Element {
  const resolvedId = resolveSpaceIconId(icon)
  const props = { className, strokeWidth, 'aria-hidden': true as const }
  switch (resolvedId) {
    case 'briefcase':
      return <Briefcase {...props} />
    case 'code':
      return <Code2 {...props} />
    case 'terminal':
      return <Terminal {...props} />
    case 'folder-git':
      return <FolderGit2 {...props} />
    case 'cpu':
      return <Cpu {...props} />
    case 'boxes':
      return <Boxes {...props} />
    case 'compass':
      return <Compass {...props} />
    case 'wrench':
      return <Wrench {...props} />
    case 'message':
      return <MessageSquare {...props} />
    case 'book':
      return <BookOpen {...props} />
    case 'flask':
      return <FlaskConical {...props} />
    case 'shield':
      return <Shield {...props} />
    case 'zap':
      return <Zap {...props} />
    case 'grid':
      return <LayoutGrid {...props} />
    case 'coffee':
      return <Coffee {...props} />
    case 'globe':
      return <Globe {...props} />
    case 'rocket':
      return <Rocket {...props} />
    case 'sparkles':
      return <Sparkles {...props} />
    case 'home':
      return <Home {...props} />
    case 'layers':
    default:
      return <Layers {...props} />
  }
}
