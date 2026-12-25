import React from 'react'
import { ContextMenu, ContextMenuTrigger } from '@/components/ui/context-menu'
import { TooltipProvider } from '@/components/ui/tooltip'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { TopActivityOverflowMenu, type ActivityBarItem } from './activity-bar-buttons'
import { ActivityBarPositionMenuHost } from './lazy-activity-bar-position-menu'
import type {
  ActiveRightSidebarTab,
  ActivityBarPosition
} from '../../../../../shared/ui-chrome/ui-chrome-types'
import type { CheckStatus as CoarseCheckStatus } from '../../../../../shared/github/pull-requests/pull-request-types'

type CheckStatus = CoarseCheckStatus | 'cancelled'

export function RightSidebarSideActivityBar({
  open,
  onOpenChange,
  currentPosition,
  onChangePosition,
  contextPlugin,
  visibleItemIds,
  sideActivityBarIcons,
  hiddenActiveItem,
  effectiveTab,
  selectActivityTab,
  checksStatus,
  orderedItems,
  showsHomeTab
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentPosition: ActivityBarPosition
  onChangePosition: (position: ActivityBarPosition) => void
  contextPlugin: {
    pluginKey: string | null
    itemId: string | null
    onContextMenu: (event: React.MouseEvent<HTMLElement>) => void
    onPointerDown: (event: React.PointerEvent<HTMLElement>) => void
  }
  visibleItemIds: string[]
  sideActivityBarIcons: React.ReactNode
  hiddenActiveItem: ActivityBarItem | undefined
  effectiveTab: ActiveRightSidebarTab
  selectActivityTab: (tab: ActiveRightSidebarTab, fromKeyboard: boolean) => void
  checksStatus: CheckStatus | null
  orderedItems: ActivityBarItem[]
  showsHomeTab: boolean
}): React.JSX.Element {
  return (
    <ContextMenu onOpenChange={onOpenChange}>
      <ContextMenuTrigger
        asChild
        onContextMenu={contextPlugin.onContextMenu}
        onPointerDown={contextPlugin.onPointerDown}
      >
        <div className="flex flex-col items-center w-10 min-w-[40px] bg-app-canvas side-activity-bar-windows-inset">
          <TooltipProvider>
            <SortableContext items={visibleItemIds} strategy={verticalListSortingStrategy}>
              {sideActivityBarIcons}
            </SortableContext>
            {hiddenActiveItem && (
              <TopActivityOverflowMenu
                items={[hiddenActiveItem]}
                activeTab={effectiveTab}
                onSelect={selectActivityTab}
                checksStatus={checksStatus}
                arrangementItems={orderedItems}
                activityBarPosition={currentPosition}
                onChangeActivityBarPosition={onChangePosition}
                isBotPage={showsHomeTab}
              />
            )}
          </TooltipProvider>
        </div>
      </ContextMenuTrigger>
      <ActivityBarPositionMenuHost
        open={open}
        currentPosition={currentPosition}
        onChangePosition={onChangePosition}
        pluginKey={contextPlugin.pluginKey}
        itemId={contextPlugin.itemId}
        items={orderedItems}
        isBotPage={showsHomeTab}
      />
    </ContextMenu>
  )
}
