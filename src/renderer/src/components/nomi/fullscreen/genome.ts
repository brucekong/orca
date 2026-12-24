// NOMI 确定性基因组：按会话种子（seed）稳定分配唯一的边框、瞳色、头饰、表情组合与工作律动。

import type {
  NomiAvatarConfig,
  NomiAvatarExpressionId,
  NomiAvatarHatId,
  NomiBezelId,
  NomiEyeGlowId
} from '../nomi-avatar-data'

/** 字符串 → 32 位确定性种子（FNV-1a）。 */
export function hashSeed(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return h >>> 0
}

/** 0..1 确定性伪随机数（mulberry32）。 */
function makeRng(seed: number): () => number {
  let x = seed >>> 0
  return () => {
    x = (x + 0x6d2b79f5) >>> 0
    let t = Math.imul(x ^ (x >>> 15), 1 | x)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function pick<T>(list: readonly T[], r: () => number): T {
  return list[Math.floor(r() * list.length) % list.length]
}

export const BEZEL_POOL: readonly NomiBezelId[] = [
  'titanium',
  'silver',
  'space_black',
  'rose_gold',
  'cybertron_red',
  'cybertron_gold',
  'decepticon_purple'
]

export const EYE_GLOW_POOL: readonly NomiEyeGlowId[] = ['white', 'amber', 'sakura']

const HAT_POOL: readonly NomiAvatarHatId[] = [
  'none',
  'sprout',
  'detective',
  'santa',
  'beanie',
  'neko',
  'beret',
  'zhuangyuan',
  'bainiangzi',
  'veiled_goddess',
  'tiger',
  'officer_cap',
  'nezha',
  'jigong',
  'yuchengdong',
  'leibusi',
  'trump',
  'musk',
  'jensen_huang',
  'libin',
  'bamboo_hat',
  'caishen',
  'bamboo_copter',
  'rubber_duck',
  'cyber_devil',
  'wizard',
  'pirate',
  'angel_halo',
  'chef',
  'pilot',
  'doctor',
  'straw_hat',
  'cowboy',
  'gege',
  'zhuge_liang',
  'guanyu',
  'lvbu',
  'apollo_eva',
  'voyager_1',
  'barrister',
  'kippah',
  'baseball_cap',
  'bucket_hat',
  'graduation',
  'doctoral',
  'saudi_prince',
  'tan_beret',
  'newsboy',
  'captain',
  'hiphop',
  'panama',
  'mini_drone',
  'orbit_ring',
  'bowtie',
  'winter_scarf',
  'bumblebee_helm',
  'optimus_crest',
  'megatron_cannon',
  'seeker_wings',
  'matrix_pendant',
  'comms_visor',
  'cybertron_ring',
  'shockwave_optic',
  'jazz_visor',
  'drift_samurai',
  'laserbeak_drone',
  'grimlock_helm',
  'arcee_helm',
  'ratchet_helm',
  'hotrod_helm',
  'devastator_helm',
  'wheeljack_helm',
  'ironman_helm',
  'captain_america_helm',
  'thor_helm',
  'spiderman_mask',
  'black_panther_helm',
  'doctor_strange_cloak',
  'batman_cowl',
  'superman_cape',
  'flash_helm',
  'green_lantern_mask',
  'wonder_woman_tiara',
  'joker_hair',
  'pikachu_ears',
  'gengar_ears',
  'charizard_horns',
  'squirtle_squad',
  'snorlax_hood',
  'eevee_ears',
  'darth_vader_helm',
  'mandalorian_helm',
  'stormtrooper_helm',
  'yoda_ears',
  'r2d2_dome',
  'eva01_helm',
  'gundam_rx78_helm',
  'goku_ssj_hair',
  'naruto_headband',
  'ultraman_tiga_helm',
  'mario_cap',
  'link_cap',
  'minecraft_diamond_helm',
  'deadpool_mask',
  'thanos_helm',
  'wolverine_cowl',
  'loki_horns',
  'groot_crown',
  'luffy_strawhat',
  'chopper_hat',
  'doraemon_copter'
]

const REST_EXPRESSIONS: readonly NomiAvatarExpressionId[] = [
  'pleased',
  'acceptance',
  'relaxed',
  'dreamy',
  'amused',
  'sleepy',
  'sleeping',
  'shy'
]

const WORK_EXPRESSIONS: readonly NomiAvatarExpressionId[] = [
  'concentration',
  'interest',
  'concerned',
  'impressed',
  'music_guitar_acoustic',
  'music_guitar_joy',
  'music_electric_guitar',
  'music_violin_joy',
  'music_cello',
  'music_snare_drum',
  'music_keyboard',
  'music_maracas',
  'music_tambourine',
  'music_dj_dual',
  'music_saxophone_joy',
  'music_vocal_joy',
  'music_conductor',
  'music_dj_single',
  'music_nio_speaker',
  'music_dancing_notes'
]

const CALL_EXPRESSIONS: readonly NomiAvatarExpressionId[] = [
  'surprise',
  'astonishment',
  'doubt',
  'excitement',
  'desire',
  'attraction'
]

const CHEER_EXPRESSIONS: readonly NomiAvatarExpressionId[] = [
  'jubilation',
  'triumph',
  'proud',
  'music_confetti',
  'music_peace_v',
  'music_rock_star',
  'music_lightsticks'
]

const GREET_EXPRESSIONS: readonly NomiAvatarExpressionId[] = [
  'ok_gesture',
  'gratitude',
  'admiration',
  'complicity',
  'pleased'
]

export type NomiWorkStyle = 'look_around' | 'groove_tilt' | 'bounce_nod' | 'stage_vibe'

const WORK_STYLES: readonly NomiWorkStyle[] = [
  'look_around',
  'groove_tilt',
  'bounce_nod',
  'stage_vibe'
]

export interface NomiPersona {
  bezel: NomiBezelId
  eyeGlow: NomiEyeGlowId
  hat: NomiAvatarHatId
  restExpr: NomiAvatarExpressionId
  workExpr: NomiAvatarExpressionId
  callExpr: NomiAvatarExpressionId
  cheerExpr: NomiAvatarExpressionId
  greetExpr: NomiAvatarExpressionId
  workStyle: NomiWorkStyle
  tempo: number
  phase: number
}

const PERSONA_CACHE = new Map<string, NomiPersona>()
const MAX_PERSONA_CACHE = 512

export function personaOf(seedText: string, nonce = 0): NomiPersona {
  const n = nonce >>> 0
  const cacheKey = n === 0 ? seedText : `${seedText}#${n}`
  const cached = PERSONA_CACHE.get(cacheKey)
  if (cached) return cached

  const base = hashSeed(seedText)
  const rHat0 = makeRng((base ^ 0x9e3779b9) >>> 0)
  const rExpr = makeRng(Math.imul((base ^ 0x85ebca6b) + Math.imul(n, 0x517cc1b7), 0xc2b2ae35) >>> 0)
  // 对齐本仓原厂标配：哑光钛灰边框 + 纯白明眸（机甲类头饰自动触发对应赛博坦光学眼）
  const bezel: NomiBezelId = 'titanium'
  const eyeGlow: NomiEyeGlowId = 'white'
  // 初始 82% 佩戴全量 91 款特色头饰（含变形金刚/漫威/DC/宝可梦/星战/日漫特摄/游戏顶流），18% 保留极简原厂裸机；
  // 换装（n > 0）使用与 HAT_POOL.length（92）互质的步长 17 O(1) 遍历，零递归且永不与上次重复
  const baseHat: NomiAvatarHatId = rHat0() < 0.18 ? 'none' : pick(HAT_POOL.slice(1), rHat0)
  const hat: NomiAvatarHatId =
    n === 0
      ? baseHat
      : HAT_POOL[(Math.max(0, HAT_POOL.indexOf(baseHat)) + n * 17) % HAT_POOL.length]

  const persona: NomiPersona = {
    bezel,
    eyeGlow,
    hat,
    restExpr: pick(REST_EXPRESSIONS, rExpr),
    workExpr: pick(WORK_EXPRESSIONS, rExpr),
    callExpr: pick(CALL_EXPRESSIONS, rExpr),
    cheerExpr: pick(CHEER_EXPRESSIONS, rExpr),
    greetExpr: pick(GREET_EXPRESSIONS, rExpr),
    workStyle: pick(WORK_STYLES, rExpr),
    tempo: 0.85 + rExpr() * 0.35,
    phase: rExpr() * Math.PI * 2
  }

  if (PERSONA_CACHE.size >= MAX_PERSONA_CACHE) {
    const firstKey = PERSONA_CACHE.keys().next().value
    if (firstKey !== undefined) PERSONA_CACHE.delete(firstKey)
  }
  PERSONA_CACHE.set(cacheKey, persona)
  return persona
}

/** 单次演出（greet / cheer）平滑包络：渐入并在结束前阻尼归零，避免切回 rest 时角度突变抖动。 */
function oneShotEnvelope(
  tSec: number,
  durationSec: number,
  fadeInFrac: number,
  fadeOutFrac: number
): number {
  if (tSec <= 0 || tSec >= durationSec) return 0
  const p = tSec / durationSec
  if (p < fadeInFrac) {
    const u = p / fadeInFrac
    return 0.5 - 0.5 * Math.cos(u * Math.PI)
  }
  const outStart = 1 - fadeOutFrac
  if (p > outStart) {
    const u = (p - outStart) / fadeOutFrac
    return 0.5 + 0.5 * Math.cos(u * Math.PI)
  }
  return 1
}

/** 按当前演出阶段（act）和时间（tSec）生成该帧的 NOMI 渲染配置。 */
export function frameConfigOf(
  persona: NomiPersona,
  act: string,
  tSec: number,
  moving: boolean
): NomiAvatarConfig {
  const t = tSec * persona.tempo + persona.phase
  let expression: NomiAvatarExpressionId = persona.restExpr
  let tiltAngle = 0
  let yawAngle = 0
  let pitchAngle = 0
  let eyeGlow: NomiEyeGlowId = persona.eyeGlow

  switch (act) {
    case 'work':
      expression = persona.workExpr
      if (moving) {
        switch (persona.workStyle) {
          case 'look_around':
            yawAngle = Math.sin(t * 1.4) * 14
            pitchAngle = Math.sin(t * 2.1) * 6
            tiltAngle = Math.sin(t * 1.4) * 4
            break
          case 'groove_tilt':
            tiltAngle = Math.sin(t * 2.6) * 11
            yawAngle = Math.cos(t * 1.3) * 8
            pitchAngle = Math.sin(t * 5.2) * 3
            break
          case 'bounce_nod':
            pitchAngle = Math.sin(t * 3.4) * 9
            tiltAngle = Math.sin(t * 1.7) * 5
            break
          case 'stage_vibe':
            yawAngle = Math.sin(t * 2.2) * 12
            tiltAngle = Math.cos(t * 2.2) * 9
            pitchAngle = Math.sin(t * 4.4) * 4
            break
        }
      }
      break

    case 'call':
      expression = persona.callExpr
      eyeGlow = 'amber'
      if (moving) {
        tiltAngle = Math.sin(t * 5.5) * 12
        yawAngle = Math.sin(t * 2.8) * 10
        pitchAngle = -4 + Math.abs(Math.sin(t * 4.5)) * 7
      }
      break

    case 'cheer':
      expression = persona.cheerExpr
      if (moving) {
        const env = oneShotEnvelope(tSec, 1.6, 0.14, 0.34)
        const phaseT = tSec * persona.tempo
        tiltAngle = Math.sin(phaseT * 6.0) * 14 * env
        pitchAngle = (-6 + Math.sin(phaseT * 7.5) * 7) * env
      }
      break

    case 'greet':
      // 激活选中会话时不换脸，保持当前静默表情，仅轻微点头致意并阻尼归正
      expression = persona.restExpr
      if (moving) {
        const env = oneShotEnvelope(tSec, 1.1, 0.2, 0.42)
        const phaseT = tSec * persona.tempo
        tiltAngle = Math.sin(phaseT * 4.5) * 6 * env
        yawAngle = Math.sin(phaseT * 3.0) * 7 * env
      }
      break

    default:
      expression = persona.restExpr
      break
  }

  return {
    expression,
    hat: persona.hat,
    bezel: persona.bezel,
    eyeGlow,
    showBody: false,
    tiltAngle,
    yawAngle,
    pitchAngle,
    interactiveLook: false,
    ambientBreathe: moving,
    perspectiveStrength: 0.95,
    bezelWidthScale: 1.0,
    cyberOptics: 'auto'
  }
}
