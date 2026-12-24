import { createContext, type ReactNode } from 'react'

/** Provides the Bot npm script launcher toolbar trigger inside Bot chats; null in non-bot chats. */
export const NativeChatBotLauncherContext = createContext<ReactNode>(null)
