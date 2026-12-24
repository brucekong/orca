// 「三分钟极速换电」大招可随机出场的车型注册表。
// 每新增一款车型：
//   1) 用官网 45° 前 3/4 视角实拍图裁出透明底车身 WebP（建议 730×310 比例）+ 同心正圆轮毂 WebP（128×128）；
//   2) 新建一个 xxx-car-sprite.ts 导出两段 base64 data URI（参考 et5-car-sprite.ts）；
//   3) 在这里追加一条 NioSwapCarModel，手动核对 drawOffset/ao/wheels 的像素坐标贴合新车身比例；
//   4) 加进 NIO_SWAP_CAR_MODELS 数组即可——换电站建筑、灯光、举升、驶离等全部逻辑保持共用，不随车型数量增长。
import { ET5_CAR_WEBP_DATA_URI, ET5_WHEEL_WEBP_DATA_URI } from './et5-car-sprite'
import { ES8_CAR_WEBP_DATA_URI, ES8_WHEEL_WEBP_DATA_URI } from './es8-car-sprite'
import { ES6_CAR_WEBP_DATA_URI, ES6_WHEEL_WEBP_DATA_URI } from './es6-car-sprite'
import { ET5T_CAR_WEBP_DATA_URI, ET5T_WHEEL_WEBP_DATA_URI } from './et5t-car-sprite'
import { ET9_CAR_WEBP_DATA_URI, ET9_WHEEL_WEBP_DATA_URI } from './et9-car-sprite'

export interface NioSwapWheelSpot {
  wx: number
  wy: number
  rx: number
  ry: number
  tilt: number
}

export interface NioSwapHeadlightBeam {
  x: number
  yTop: number
  yBot: number
  farX: number
  farYTop: number
  farYBot: number
  gradEndY: number
  alphaScale: number
}

export interface NioSwapCarModel {
  id: string
  name: string
  /** 车身透明底 WebP data URI（45° 前 3/4 视角，建议 730×310 原图比例裁切） */
  carDataUri: string
  /** 轮毂同心正圆 WebP data URI（建议 128×128，用于行驶态旋转贴图） */
  wheelDataUri: string
  /** 车身贴图在 ck=1 时的绘制宽/高（等比映射后的画布单位） */
  drawW: number
  drawH: number
  /** 车身贴图左上角相对 carFloor 原点的偏移（ck=1 时） */
  drawOffsetX: number
  drawOffsetY: number
  /** 该车型相对 carFloor.k 的整体缩放系数（不同车身比例需要单独微调） */
  ckScale: number
  /** 底盘主阴影椭圆 [cx, cy, rx, ry, rot]（ck=1 时，相对 groundShadow 原点） */
  chassisShadow?: readonly [number, number, number, number, number]
  /** 三轮独立贴地压实阴影 [ax, ay, arx, ary]（ck=1 时，相对 carFloor 地影原点） */
  aoSpots: readonly [number, number, number, number][]
  /** 行驶态（倒车入站/驶离）可见的轮毂贴图锚点（ck=1 时） */
  wheels: readonly NioSwapWheelSpot[]
  /** 车顶 Aquila 激光雷达发射源 [x, y]（ck=1 时） */
  lidarOrigin?: readonly [number, number]
  /** 左右大灯远近光束锚点（ck=1 时） */
  headlightBeams?: readonly NioSwapHeadlightBeam[]
  /** 满电锁止脉冲激光螺栓线（ck=1 时） */
  boltLine?: { startX: number; startY: number; stepX: number; stepY: number }
}

export const ET5_SWAP_MODEL: NioSwapCarModel = {
  id: 'et5',
  name: 'ET5',
  carDataUri: ET5_CAR_WEBP_DATA_URI,
  wheelDataUri: ET5_WHEEL_WEBP_DATA_URI,
  drawW: 286,
  drawH: 121.45,
  drawOffsetX: -143,
  drawOffsetY: -110,
  ckScale: 1.18,
  aoSpots: [
    [-105.9, -0.2, 16, 4.2],
    [-16.5, 3.8, 24, 6.0],
    [111.0, -6.7, 21, 5.2]
  ],
  wheels: [
    { wx: -10.12, wy: -22.62, rx: 13.31, ry: 19.73, tilt: 0.07 },
    { wx: 116.48, wy: -29.31, rx: 9.46, ry: 16.99, tilt: 0.05 }
  ]
}

export const ES8_SWAP_MODEL: NioSwapCarModel = {
  id: 'es8',
  name: 'ES8',
  carDataUri: ES8_CAR_WEBP_DATA_URI,
  wheelDataUri: ES8_WHEEL_WEBP_DATA_URI,
  drawW: 308,
  drawH: 146.89,
  drawOffsetX: -154,
  drawOffsetY: -142.28,
  ckScale: 1.18,
  chassisShadow: [4, -4.5, 128, 9.0, -0.055],
  aoSpots: [
    [-113.8, -0.8, 17, 4.5],
    [-11.6, 4.0, 25, 6.2],
    [120.6, -8.4, 21, 5.2]
  ],
  wheels: [
    { wx: -9.43, wy: -25.82, rx: 15.43, ry: 23.81, tilt: 0.093 },
    { wx: 127.18, wy: -33.76, rx: 10.53, ry: 20.95, tilt: 0.005 }
  ],
  lidarOrigin: [-10.3, -135.2],
  headlightBeams: [
    {
      x: -58.4,
      yTop: -60.3,
      yBot: -47.2,
      farX: -365,
      farYTop: -43,
      farYBot: 39,
      gradEndY: 5,
      alphaScale: 1.0
    },
    {
      x: -147.7,
      yTop: -60.6,
      yBot: -50.9,
      farX: -390,
      farYTop: -44,
      farYBot: 28,
      gradEndY: -4,
      alphaScale: 0.85
    }
  ],
  boltLine: { startX: 14, startY: -10, stepX: 18, stepY: -1.7 }
}

export const ES6_SWAP_MODEL: NioSwapCarModel = {
  id: 'es6',
  name: 'ES6',
  carDataUri: ES6_CAR_WEBP_DATA_URI,
  wheelDataUri: ES6_WHEEL_WEBP_DATA_URI,
  drawW: 296,
  drawH: 139.82,
  drawOffsetX: -148,
  drawOffsetY: -135.64,
  ckScale: 1.18,
  chassisShadow: [4, -4.5, 124, 8.8, -0.055],
  aoSpots: [
    [-105.1, -0.7, 16, 4.3],
    [-9.0, 4.0, 24, 6.0],
    [120.4, -9.4, 20, 5.0]
  ],
  wheels: [
    { wx: -5.55, wy: -28.92, rx: 14.64, ry: 22.43, tilt: 0.093 },
    { wx: 126.13, wy: -37.11, rx: 10.26, ry: 19.99, tilt: 0.01 }
  ],
  lidarOrigin: [-6.9, -131.2],
  headlightBeams: [
    {
      x: -50.7,
      yTop: -56.8,
      yBot: -41.6,
      farX: -365,
      farYTop: -40,
      farYBot: 42,
      gradEndY: 7,
      alphaScale: 1.0
    },
    {
      x: -138.8,
      yTop: -65.9,
      yBot: -56.6,
      farX: -390,
      farYTop: -46,
      farYBot: 26,
      gradEndY: -5,
      alphaScale: 0.85
    }
  ],
  boltLine: { startX: 16, startY: -10, stepX: 18, stepY: -1.7 }
}

export const ET5T_SWAP_MODEL: NioSwapCarModel = {
  id: 'et5t',
  name: 'ET5T',
  carDataUri: ET5T_CAR_WEBP_DATA_URI,
  wheelDataUri: ET5T_WHEEL_WEBP_DATA_URI,
  drawW: 286,
  drawH: 125.69,
  drawOffsetX: -143,
  drawOffsetY: -121.52,
  ckScale: 1.18,
  chassisShadow: [4, -4.0, 122, 8.6, -0.055],
  aoSpots: [
    [-103.4, -1.0, 16, 4.2],
    [-3.6, 4.0, 24, 6.0],
    [119.4, -9.1, 20, 5.0]
  ],
  wheels: [
    { wx: 1.89, wy: -23.25, rx: 12.7, ry: 21.3, tilt: 0.098 },
    { wx: 125.7, wy: -31.47, rx: 9.24, ry: 19.24, tilt: 0.01 }
  ],
  lidarOrigin: [0.0, -116.3],
  headlightBeams: [
    {
      x: -44.9,
      yTop: -45.0,
      yBot: -30.7,
      farX: -365,
      farYTop: -33,
      farYBot: 49,
      gradEndY: 12,
      alphaScale: 1.0
    },
    {
      x: -136.6,
      yTop: -54.0,
      yBot: -45.2,
      farX: -390,
      farYTop: -39,
      farYBot: 31,
      gradEndY: -1,
      alphaScale: 0.85
    }
  ],
  boltLine: { startX: 18, startY: -9.5, stepX: 18, stepY: -1.7 }
}

export const ET9_SWAP_MODEL: NioSwapCarModel = {
  id: 'et9',
  name: 'ET9',
  carDataUri: ET9_CAR_WEBP_DATA_URI,
  wheelDataUri: ET9_WHEEL_WEBP_DATA_URI,
  drawW: 312,
  drawH: 140.4,
  drawOffsetX: -156,
  drawOffsetY: -136.22,
  ckScale: 1.18,
  chassisShadow: [4, -4.5, 134, 9.0, -0.055],
  aoSpots: [
    [-115.8, -1.4, 17, 4.4],
    [-8.7, 4.0, 26, 6.2],
    [126.7, -10.1, 22, 5.2]
  ],
  wheels: [
    { wx: -0.16, wy: -29.13, rx: 15.11, ry: 26.0, tilt: 0.068 },
    { wx: 139.07, wy: -39.47, rx: 10.07, ry: 22.54, tilt: -0.002 }
  ],
  lidarOrigin: [-4.8, -131.4],
  headlightBeams: [
    {
      x: -54.0,
      yTop: -53.0,
      yBot: -39.0,
      farX: -365,
      farYTop: -38,
      farYBot: 44,
      gradEndY: 8,
      alphaScale: 1.0
    },
    {
      x: -147.7,
      yTop: -62.7,
      yBot: -53.1,
      farX: -390,
      farYTop: -44,
      farYBot: 28,
      gradEndY: -4,
      alphaScale: 0.85
    }
  ],
  boltLine: { startX: 14, startY: -10, stepX: 19, stepY: -1.7 }
}

export const NIO_SWAP_CAR_MODELS: readonly NioSwapCarModel[] = [
  ET5_SWAP_MODEL,
  ES8_SWAP_MODEL,
  ES6_SWAP_MODEL,
  ET5T_SWAP_MODEL,
  ET9_SWAP_MODEL
]

export function pickNioSwapCarModel(absToken: number): NioSwapCarModel {
  return NIO_SWAP_CAR_MODELS[absToken % NIO_SWAP_CAR_MODELS.length]
}
