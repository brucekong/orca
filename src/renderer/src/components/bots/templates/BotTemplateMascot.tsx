import type { BotTemplate } from '../../../../../shared/bots/create/bot-templates'
import { defaultBotNomiConfig } from '../../../../../shared/bots/bot-nomi-config'
import { botInitial } from '../../../../../shared/bots/avatars/bot-avatar-fallback'
import { BotAvatarTile } from '../avatars/BotAvatar'

/** The avatar a bot made from the template starts with. Decorative: the name always sits beside it. */
export function BotTemplateMascot({
  template,
  className = 'size-8 rounded-lg'
}: {
  template: Pick<BotTemplate, 'mascot'> & { id?: string; name?: string }
  className?: string
}): React.JSX.Element {
  return (
    <BotAvatarTile
      src={null}
      nomiConfig={defaultBotNomiConfig(template.id ?? template.mascot)}
      interactive={false}
      fallback={botInitial(template.name ?? template.mascot)}
      className={className}
    />
  )
}
