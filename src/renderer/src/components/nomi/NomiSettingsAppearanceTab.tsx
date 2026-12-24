import type React from 'react'
import {
  NOMI_BEZELS,
  NOMI_EYE_GLOWS,
  NOMI_FACE_CHANGE_STYLES,
  type NomiFaceChangeStyle
} from './nomi-avatar-data'
import type { NomiWorktreePrefs, updateNomiPreferences } from './nomi-worktree-prefs'
import {
  NomiCardRow,
  NomiPanelCard,
  NomiSegmentedControl,
  NomiToggleSwitch
} from './NomiSettingsControls'
import { ColorPalettePicker } from './NomiColorPalettePicker'
import { BezelPreviewTile, EyeGlowPreviewTile, SizePreviewTile } from './NomiSettingsPreviewWidgets'

const BEZEL_SHORT_NAMES: Record<string, string> = {
  titanium: '原厂钛灰',
  silver: '镜面铝银',
  space_black: '深空曜黑',
  rose_gold: '玫瑰流金',
  cybertron_red: '汽车人红',
  cybertron_gold: '火种鎏金',
  decepticon_purple: '暗紫枪铁'
}

const EYE_SHORT_NAMES: Record<string, string> = {
  white: '原厂冷白',
  amber: '暖阳琥金',
  sakura: '浪漫落樱'
}

function activeBezelColor(p: NomiWorktreePrefs): string {
  if (p.customBezelColor) {
    return p.customBezelColor
  }
  return NOMI_BEZELS.find((b) => b.id === p.bezel)?.color ?? '#8E939D'
}

function activeEyeColor(p: NomiWorktreePrefs): string {
  if (p.customEyeGlowColor) {
    return p.customEyeGlowColor
  }
  return NOMI_EYE_GLOWS.find((g) => g.id === p.eyeGlow)?.color ?? '#FFFFFF'
}

export function NomiSettingsAppearanceTab({
  prefs,
  openPicker,
  onChangeOpenPicker,
  onSetPref
}: {
  prefs: NomiWorktreePrefs
  openPicker: 'bezel' | 'eye' | null
  onChangeOpenPicker: (next: 'bezel' | 'eye' | null) => void
  onSetPref: (patch: Parameters<typeof updateNomiPreferences>[0], line?: string) => void
}): React.JSX.Element {
  return (
    <div className="flex flex-wrap items-stretch gap-4">
      <NomiPanelCard title="尺寸与交互" subtitle="所见即所得调节侧边栏大小、视角与动效">
        <NomiCardRow
          vertical
          title="侧边栏头像尺寸"
          desc="虚线圆为 36px 行首槽位参考，直接对比三档实际大小"
        >
          <SizePreviewTile
            label="标准"
            spec="24 px"
            diameter={20}
            bezelColor={activeBezelColor(prefs)}
            eyeColor={activeEyeColor(prefs)}
            active={prefs.avatarSize === 'normal'}
            onPress={() => onSetPref({ avatarSize: 'normal' }, '侧边栏已切为 24px 标准尺寸。')}
          />
          <SizePreviewTile
            label="大号"
            spec="30 px"
            diameter={26}
            bezelColor={activeBezelColor(prefs)}
            eyeColor={activeEyeColor(prefs)}
            active={prefs.avatarSize === 'large'}
            onPress={() => onSetPref({ avatarSize: 'large' }, '侧边栏已切为 30px 大号尺寸。')}
          />
          <SizePreviewTile
            label="超大"
            spec="36 px"
            diameter={32}
            bezelColor={activeBezelColor(prefs)}
            eyeColor={activeEyeColor(prefs)}
            active={prefs.avatarSize === 'xlarge'}
            onPress={() => onSetPref({ avatarSize: 'xlarge' }, '侧边栏已切为 36px 超大尺寸。')}
          />
        </NomiCardRow>

        <NomiCardRow divider title="视角跟随模式" desc="3D 整球立体转头，或 2D 仅屏内眼神跟随">
          <NomiSegmentedControl<'3d_head' | '2d_face'>
            value={prefs.lookMode}
            options={[
              { value: '3d_head', label: '3D 立体' },
              { value: '2d_face', label: '2D 屏内' }
            ]}
            onChange={(lookMode) =>
              onSetPref(
                { lookMode },
                lookMode === '3d_head' ? '已切换为 3D 立体转头模式。' : '已切换为 2D 屏内眼神模式。'
              )
            }
          />
        </NomiCardRow>

        <NomiCardRow divider title="运行态动效" desc="会话运行时的持续动作（完成均带撒花欢呼）">
          <NomiSegmentedControl<'face_change' | 'disco_hop'>
            value={prefs.workAnim}
            options={[
              { value: 'face_change', label: '川剧变脸' },
              { value: 'disco_hop', label: '节拍蹦跳' }
            ]}
            onChange={(workAnim) =>
              onSetPref(
                { workAnim },
                workAnim === 'face_change'
                  ? '运行态已切换为循环 3D 变脸。'
                  : '运行态已切换为节拍蹦跳。'
              )
            }
          />
        </NomiCardRow>

        <NomiCardRow
          divider
          vertical
          title="变脸转场风格"
          desc="川剧变脸模式下的切换特效（支持侧边栏与大舞台）"
        >
          <NomiSegmentedControl<NomiFaceChangeStyle | 'random'>
            value={prefs.faceChangeStyle ?? 'random'}
            options={[
              { value: 'random', label: '随机' },
              ...NOMI_FACE_CHANGE_STYLES.map((s) => ({ value: s.id, label: s.name }))
            ]}
            onChange={(faceChangeStyle) => {
              const found = NOMI_FACE_CHANGE_STYLES.find((s) => s.id === faceChangeStyle)
              onSetPref(
                { faceChangeStyle },
                found
                  ? `运行变脸转场已固定为「${found.name}」：${found.desc}`
                  : '已设为 4 种变脸转场自动随机轮换。'
              )
            }}
          />
        </NomiCardRow>

        <NomiCardRow divider title="鼠标悬停注视" desc="滑过头像平滑追随光标，移开自动归正">
          <NomiToggleSwitch
            ariaLabel="鼠标悬停注视"
            checked={prefs.mouseGaze}
            onToggle={(mouseGaze) =>
              onSetPref({ mouseGaze }, mouseGaze ? '已开启平滑鼠标注视。' : '已关闭鼠标注视。')
            }
          />
        </NomiCardRow>

        <NomiCardRow
          divider
          title="性能看板"
          desc="在窗口右上角显示侧栏头像的重绘帧率与 draw 耗时（仅含 JS 提交耗时，不含宿主光栅化）"
        >
          <NomiToggleSwitch
            ariaLabel="性能看板"
            checked={Boolean(prefs.perfHud)}
            onToggle={(perfHud) =>
              onSetPref(
                { perfHud },
                perfHud ? '性能看板已开启，每秒刷新一次。' : '性能看板已关闭。'
              )
            }
          />
        </NomiCardRow>

        <NomiCardRow
          divider
          title="完成后全屏大招"
          desc="任务完成时自动展开全屏特效（关闭则仅保留头像内动效，减少页面遮挡）"
        >
          <NomiToggleSwitch
            ariaLabel="完成后全屏大招"
            checked={prefs.cheerFullscreenFx}
            onToggle={(cheerFullscreenFx) =>
              onSetPref(
                { cheerFullscreenFx },
                cheerFullscreenFx
                  ? '已开启任务完成全屏大招。'
                  : '已关闭完成后全屏大招（仅保留头像内欢呼动效，右键预览仍可触发）。'
              )
            }
          />
        </NomiCardRow>
      </NomiPanelCard>

      <NomiPanelCard title="边框与眼神" subtitle="直接点击预览图标切换材质与发光色，或展开自由色盘">
        <NomiCardRow
          vertical
          title="金属边框烤漆"
          desc="点击预览环实时切换所有会话边框材质"
          extra={
            openPicker === 'bezel' ? (
              <ColorPalettePicker
                color={prefs.customBezelColor ?? '#38BDF8'}
                onChange={(hex) =>
                  onSetPref({ customBezelColor: hex }, `自定义金属边框 ${hex} 已实时同步。`)
                }
                onClose={() => onChangeOpenPicker(null)}
              />
            ) : null
          }
        >
          {NOMI_BEZELS.map((b) => (
            <BezelPreviewTile
              key={b.id}
              label={BEZEL_SHORT_NAMES[b.id] ?? b.name}
              ring={b.outerRing}
              active={!prefs.customBezelColor && prefs.bezel === b.id}
              onPress={() => {
                onChangeOpenPicker(null)
                onSetPref({ bezel: b.id, customBezelColor: null }, `边框已切换为「${b.name}」。`)
              }}
            />
          ))}
          <BezelPreviewTile
            label={prefs.customBezelColor ? prefs.customBezelColor : '自定义'}
            ring={[
              prefs.customBezelColor ?? '#38BDF8',
              prefs.customBezelColor ?? '#38BDF8',
              prefs.customBezelColor ?? '#1E3A8A'
            ]}
            rainbow={!prefs.customBezelColor}
            active={Boolean(prefs.customBezelColor) || openPicker === 'bezel'}
            onPress={() => {
              const nextOpen = openPicker === 'bezel' ? null : 'bezel'
              onChangeOpenPicker(nextOpen)
              if (nextOpen === 'bezel' && !prefs.customBezelColor) {
                onSetPref({ customBezelColor: '#38BDF8' }, '拖动下方色盘自定义金属边框颜色。')
              }
            }}
          />
        </NomiCardRow>

        <NomiCardRow
          divider
          vertical
          title="AMOLED 眼神光色"
          desc="直接预览不同颜色在纯黑屏幕上的发光效果"
          extra={
            openPicker === 'eye' ? (
              <ColorPalettePicker
                color={prefs.customEyeGlowColor ?? '#38BDF8'}
                onChange={(hex) =>
                  onSetPref({ customEyeGlowColor: hex }, `自定义眼神光色 ${hex} 已实时同步。`)
                }
                onClose={() => onChangeOpenPicker(null)}
              />
            ) : null
          }
        >
          {NOMI_EYE_GLOWS.map((g) => (
            <EyeGlowPreviewTile
              key={g.id}
              label={EYE_SHORT_NAMES[g.id] ?? g.name}
              color={g.color}
              active={!prefs.customEyeGlowColor && prefs.eyeGlow === g.id}
              onPress={() => {
                onChangeOpenPicker(null)
                onSetPref(
                  { eyeGlow: g.id, customEyeGlowColor: null },
                  `眼神光色已切换为「${g.name}」。`
                )
              }}
            />
          ))}
          <EyeGlowPreviewTile
            label={prefs.customEyeGlowColor ? prefs.customEyeGlowColor : '自定义'}
            color={prefs.customEyeGlowColor ?? '#38BDF8'}
            rainbow={!prefs.customEyeGlowColor}
            active={Boolean(prefs.customEyeGlowColor) || openPicker === 'eye'}
            onPress={() => {
              const nextOpen = openPicker === 'eye' ? null : 'eye'
              onChangeOpenPicker(nextOpen)
              if (nextOpen === 'eye' && !prefs.customEyeGlowColor) {
                onSetPref({ customEyeGlowColor: '#38BDF8' }, '拖动下方色盘自定义眼神发光颜色。')
              }
            }}
          />
        </NomiCardRow>

        <NomiCardRow divider title="赛博坦机械光学眼" desc="控制机甲头盔是否启用角色专属机械瞳">
          <NomiSegmentedControl<'auto' | 'on' | 'off'>
            value={prefs.cyberOptics}
            options={[
              { value: 'auto', label: '自动' },
              { value: 'on', label: '全员开启' },
              { value: 'off', label: '关闭' }
            ]}
            onChange={(cyberOptics) =>
              onSetPref(
                { cyberOptics },
                cyberOptics === 'on'
                  ? '已全员开启机械光学眼。'
                  : cyberOptics === 'off'
                    ? '已关闭机械光学眼，统一使用原厂纯色眼。'
                    : '已设为佩戴机甲盔时自动开启机械眼。'
              )
            }
          />
        </NomiCardRow>
      </NomiPanelCard>
    </div>
  )
}
