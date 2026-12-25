export type NomiAvatarExpressionId =
  // 🌟 快乐与礼赞 (Joy & Social)
  | 'jubilation' // 欢欣雀跃 (双臂欢呼)
  | 'ok_gesture' // 好的/收到 (OK 手势)
  | 'proud' // 自豪 (双大拇指)
  | 'gratitude' // 感恩 (双手合十)
  | 'triumph' // 胜利 (皇冠 + 单大拇指)
  | 'admiration' // 崇敬/比心 (双手比心/捧脸)
  | 'pleased' // 愉悦 (柔和圆弧)
  | 'amused' // 逗乐 (弯月调皮)
  | 'excitement' // 兴奋 (灵动圆眼)
  | 'celebrate_sparkle' // 轻盈礼花 (PR 合并 / Checks 全绿一次性庆祝)
  // ☕ 惬意与休眠 (Relax & Rest)
  | 'relaxed' // 惬意 (墨镜 + 星星)
  | 'shy' // 害羞 (粉红腮红 + 遮眼)
  | 'acceptance' // 坦然/欣诺 (安详下弧眼)
  | 'sleeping' // 沉睡 (下弧眼 + 浮动 Zzz)
  | 'sleepy' // 困倦 (半睁眼睑)
  | 'tired' // 疲倦 (无精打采)
  // 💡 思考与探索 (Thinking & Perception)
  | 'dreamy' // 遐想 (托腮 + 斜上方看)
  | 'doubt' // 疑惑 (一横一圆 + 歪头)
  | 'concerned' // 关切/思索 (食指点脸)
  | 'concentration' // 专注 (聚精会神)
  | 'interest' // 好奇 (前倾圆瞳)
  | 'desire' // 向往 (纯真向上)
  | 'attraction' // 吸引 (倾斜双瞳)
  | 'surprise' // 惊喜 (圆圆大眼)
  | 'astonishment' // 震惊 (特大圆眼)
  | 'complicity' // 默契 (心照不宣眨眼)
  | 'impressed' // 钦佩 (深邃凝视)
  | 'raise_hand' // 举手期盼 (Needs you 等待确认)
  | 'wipe_sweat' // 擦汗窘迫 (任务出错提示)
  // 🎵 官方音乐季 / 乐队与交响乐团 (Music & Band Edition - 28 款)
  // 1. 🎸 弦乐家族 (Strings)
  | 'music_guitar_acoustic' // 沉醉木吉他 (闭目 + 木吉他)
  | 'music_guitar_joy' // 欢快吉他 (笑眼 + 木吉他 + 彩色音符)
  | 'music_guitar_deep' // 民谣吉他弹唱 (闭目 + 木吉他 + 蓝色星尘)
  | 'music_electric_guitar' // 电吉他 Solo (笑眼 + 双切角电吉他 + 闪电)
  | 'music_rock_star' // 摇滚之星 (笑眼 + 星形吉他 + 极速电音)
  | 'music_violin_joy' // 欢快小提琴 (笑眼 + 小提琴与琴弓)
  | 'music_violin_deep' // 深情小提琴 (闭目 + 小提琴 + 蓝色星尘)
  | 'music_cello' // 悠扬大提琴 (笑眼 + 斜抱大提琴演奏)
  // 2. 🎹 打击与键盘 (Percussion & Keys)
  | 'music_snare_drum' // 俏皮敲军鼓 (笑眼挑眉 + 鼓棒敲击 + 飘动音符)
  | 'music_keyboard' // 电子琴弹奏 (笑眼 + 双手轻按键盘)
  | 'music_maracas' // 节奏双沙锤 (笑眼 + 双手握沙锤摇奏)
  | 'music_tambourine' // 手摇铃鼓 (笑眼 + 单手敲铃鼓 + 双音符)
  | 'music_dj_dual' // 双手 DJ 搓盘 (笑眼 + 双手唱盘两侧 + 律动音符)
  // 3. 🎷 管乐与主唱 (Winds & Vocal)
  | 'music_saxophone_joy' // 欢快萨克斯 (笑眼 + 萨克斯风吹奏)
  | 'music_saxophone_deep' // 深情萨克斯 (闭目 + 萨克斯风 + 蓝色星尘)
  | 'music_vocal_joy' // 欢快领唱 (笑眼 + 手持复古麦克风)
  | 'music_vocal_deep' // 深情主唱 (闭目 + 麦克风 + 蓝色星尘)
  | 'music_vocal_serene' // 闭目清唱 (闭目 + 纯净麦克风)
  | 'music_conductor' // 乐队指挥家 (笑眼 + 挥舞指挥棒 + 领结 + 红色音符)
  | 'music_violin_serene' // 悠扬提琴拉奏 (闭目 + 小提琴与琴弓)
  // 4. 🎧 电音与舞台 (Electronic & Stage)
  | 'music_dj_single' // 单手 DJ 打碟 (笑眼 + 单手黑胶唱盘 + 闪电)
  | 'music_lightsticks' // 双色应援棒 (笑眼 + 双手挥舞红蓝荧光棒)
  | 'music_nio_speaker' // NIO 车载音响 (笑眼 + NIO 扬声器 + 跳跃频谱柱)
  | 'music_radio' // 复古收音机 (笑眼 + 手提天线收音机 + 音波)
  | 'music_dancing_notes' // 沉醉律动音符 (笑眼 + 红蓝跳跃音符 ♪ ♫)
  | 'music_confetti' // 派对音浪礼花 (笑眼 + 舞台金字塔喷射礼花)
  | 'music_peace_v' // 胜利电音 V (胶囊眼 + 软萌剪刀手 + 金色星芒)

export type NomiExpressionCategory = 'joy' | 'relax' | 'think' | 'music'
export type NomiMusicGroup = 'strings' | 'percussion' | 'winds' | 'stage'

export interface NomiMusicGroupMeta {
  id: 'all' | NomiMusicGroup
  name: string
  icon: string
  count: number
}

export const NOMI_MUSIC_GROUPS: NomiMusicGroupMeta[] = [
  { id: 'all', name: '全部乐器', icon: '🎵', count: 28 },
  { id: 'strings', name: '弦乐家族', icon: '🎸', count: 9 },
  { id: 'percussion', name: '键盘打击', icon: '🎹', count: 5 },
  { id: 'winds', name: '管乐声乐', icon: '🎷', count: 7 },
  { id: 'stage', name: '电音舞台', icon: '🎧', count: 7 }
]

export type NomiAvatarHatId =
  | 'none' // 裸机原版
  | 'sprout' // 治愈绿色小豆芽
  | 'detective' // 福尔摩斯侦探帽 (猎鹿帽+放大镜)
  | 'santa' // 欢乐圣诞帽 (红白毛绒垂坠圣诞帽)
  | 'beanie' // NIO Day 暖冬毛线球帽
  | 'neko' // 赛博萌猫耳
  | 'beret' // 法式星光贝雷帽
  | 'zhuangyuan' // 中式明制状元帽 (大红鎏金新郎官帽+双展翅+流苏)
  | 'bainiangzi' // 白娘子仙髻 (经典双环云髻+飘逸白纱+白玉珠花步摇)
  | 'veiled_goddess' // 蒙面女神白纱 (双眸之下半透明轻纱面纱)
  | 'tiger' // 福气虎头帽 (软萌暖橘毛绒虎耳+额心王字纹+垂坠红绳绒球)
  | 'officer_cap' // 香港警察蓝帽子 (PTU机动部队经典斜戴藏青警帽+银色警徽)
  | 'nezha' // 哪吒双丸子混天绫 (双丸子红丝带+额心火焰印+头后翻飞混天绫)
  | 'jigong' // 活佛济公破僧帽 (斜戴青灰破僧帽+补丁+红底金字佛印+摇晃破蒲扇)
  | 'yuchengdong' // 余大嘴发布会套装 (灰白鬓角大背头+半框反光眼镜+领夹麦+震动大喇叭)
  | 'leibusi' // 雷布斯雷锋帽米兔 (毛绒雷锋帽+系红领巾白米兔+细黑框眼镜)
  | 'trump' // 懂王招牌金发 (飘逸金发背头+超长红领带+指尖捏合手势👌)
  | 'musk' // 马斯克星舰柴犬 (科技墨镜+头顶迷你星舰+微笑Doge柴犬)
  | 'jensen_huang' // 老黄皮衣显卡 (银白大背头+黑皮衣立领+绿黑显卡)
  | 'libin' // 斌哥蔚来换电 (#00bebe蔚来蓝高顶潮帽+左下满电换电块)
  | 'bamboo_hat' // 江湖侠客竹编斗笠 (斜压竹编宽檐斗笠+微飘轻纱+飘落竹叶)
  | 'caishen' // 喜庆财神帽 (大红鎏金财神帽+帽顶发光金元宝+垂挂方孔金铜钱)
  | 'bamboo_copter' // 旋转竹蜻蜓 (经典明黄头顶吸盘+高速旋转残影桨叶+起飞气流)
  | 'rubber_duck' // 头顶趴趴小黄鸭 (圆滚滚呆萌趴头小黄鸭+自然眨眼+扑棱小翅膀)
  | 'cyber_devil' // 赛博小恶魔套装 (微光暗红小恶魔角+后景蝙蝠翼+摇摆桃心尖恶魔尾)
  | 'wizard' // 星空魔法师尖顶帽 (深紫丝绒弯尖巫师帽+星月刺绣+绕尖公转金星)
  | 'pirate' // 海盗船长帽 (黑金三角海盗帽+骷髅徽章+红羽头巾与独眼眼罩)
  | 'angel_halo' // 悬浮赛博天使光环 (头顶漂浮流光天使环+后景轻扇纯白小羽翼)
  | 'chef' // 米其林主厨高帽 (蓬松雪白百褶厨师帽+红星徽章+袅袅热气)
  | 'pilot' // 蓝天机长制服帽 (藏青大檐机长帽+亮黑漆皮帽檐+金色双翼徽章)
  | 'doctor' // 仁心医生额镜帽 (纯白红十字医护帽+银色额带反光额镜)
  | 'straw_hat' // 航海王红带草帽 (经典金黄编织大草帽+炽红缎带+海风星芒)
  | 'cowboy' // 西部警长牛仔帽 (复古栗棕翘檐牛仔帽+编织皮带+金星警徽)
  | 'gege' // 清宫格格旗头 (玄黑缎面大拉翅+粉红宫花点翠+双侧长红流苏)
  | 'zhuge_liang' // 诸葛亮 · 卧龙羽扇 (靛青八卦高冠纶巾+白玉太极徽+摇曳鹅毛羽扇与鹤氅领)
  | 'guanyu' // 武圣关羽 · 青龙偃月 (王者荣耀风：翠金盘龙夫子冠+红缨长飘带+五柳美髯+青龙偃月刀与龙纹肩甲)
  | 'lvbu' // 吕布 · 魔神降世 (王者荣耀风：紫金束发冠+双叉长雉翎+玄甲战袍+方天画戟)
  | 'flame_grimoire' // 炎灵魔导 · 烈焰魔典 (原创：金丝炎晶额冠+身侧悬浮烈焰魔典+环绕火种)
  | 'angela' // 安琪拉 · 炽热光辉 (粉红炽焰渐变双马尾+黑色恶魔翼发饰+细框眼镜+恶魔眼火球+暗银魔法大典)
  | 'luban7' // 鲁班七号 · 智商二百五 (红黄护目镜工装帽+机械耳+小书包+机关枪与河豚手雷)
  | 'houyi' // 后羿 · 半神之弓 (鎏金日轮太阳额冠+银白鬓角+逐日圣金长弓与日炎光箭)
  | 'diaochan' // 貂蝉 · 绝世舞姬 (紫粉渐变双环髻+金莲发簪+粉紫水袖领+环绕莲花舞瓣)
  | 'apollo_eva' // 阿波罗 · 金面罩宇航员 (纯白航天头盔+流金防眩面罩+红蓝气密颈环+失重登月舱)
  | 'voyager_1' // 旅行者 1 号 · 暗淡蓝点 (3.7米白陶瓷高增益天线碟+光学深空扫镜+RTG核电池臂+镀金旅行者唱片)
  | 'barrister' // 英国大律师假发 (经典象牙白马尾卷发假发+阶梯侧卷+黑丝蝴蝶结)
  | 'kippah' // 犹太小白帽 (贴合球顶纯白钩织圆顶基帕帽+经典蓝银刺绣滚边与大卫之星)
  | 'baseball_cap' // 潮流街头棒球帽 (复古学院蓝白六片棒球帽+立体弯檐+立体刺绣蔚来NIO Logo)
  | 'bucket_hat' // 日系潮流渔夫帽 (奶油卡其软檐渔夫帽+同心车缝线+森系织带小标)
  | 'graduation' // 荣誉毕业学士帽 (经典玄黑菱形大方板+中央金扣+飘逸金穗流苏)
  | 'doctoral' // 荣耀博士丝绒帽 (酒红丝绒八角博士软帽+黑金帽围+标志性红金博士流苏)
  | 'saudi_prince' // 迪拜王子白头巾 (纯白挺括阿拉伯长头巾+粗厚玄黑双圈Agal头箍+垂坠褶皱披巾)
  | 'tan_beret' // 沙漠特种兵贝雷帽 (经典沙色毛呢大斜拉军用贝雷帽+油亮黑皮包边)
  | 'newsboy' // 复古英伦报童帽 (浴血黑帮同款煤灰粗花呢八片蓬松报童帽+帽顶圆扣+短弧鸭舌檐)
  | 'captain' // 远洋白顶船长帽 (挺括雪白远洋船长高冠+亮黑金穗漆皮檐+金色船锚徽章)
  | 'hiphop' // 街头嘻哈平檐帽 (水泥灰高挺潮牌帽冠+碳黑冰薄荷底檐+镭射冷银圆标贴纸)
  | 'panama' // 度假绅士巴拿马帽 (象牙米白精编捏顶礼帽+经典玄黑罗纹缎带蝴蝶结)
  | 'mini_drone' // 伴飞迷你无人机 (斜上方悬浮双旋翼机甲小无人机+联动发光眸)
  | 'orbit_ring' // 行星轨道光环 (前后穿插球体的倾斜全息星轨+公转双卫星)
  | 'bowtie' // 绅士礼服领结 (洁白燕尾服翼领+双层玄黑真丝缎面经典蝴蝶结)
  | 'winter_scarf' // 暖冬针织围巾 (包裹球底颈圈的红色暖绒围巾+微飘流苏尾摆)
  | 'bumblebee_helm' // 大黄蜂机械双角盔 (明黄分层机甲头盔+碳黑赛道纹+标志性斜切机械双角+联动光学蓝眸)
  | 'optimus_crest' // 赛博坦领袖战盔 (钴蓝银冠双天线战盔+炽红领袖卡车领甲+双前窗与银格栅)
  | 'megatron_cannon' // 枪铁霸主融合炮 (枪铁灰梯形机甲战盔+紫晶额饰+右肩悬伸黑色融合炮管)
  | 'seeker_wings' // 探索者战机双翼 (球后对称后掠三角战机翼+红蓝斜纹涂装+推进微光喷口)
  | 'matrix_pendant' // 火种领导模块吊坠 (球底古铜双握把护架+联动眼神色发光棱形火种核)
  | 'comms_visor' // 声波通讯耳麦 (深海蓝钛银几何方耳罩+律动声波条+左耳伸缩银天线)
  | 'cybertron_ring' // 赛博坦机械星环 (硬朗多边形机械轨道+精密齿痕断弧+前后球壳遮挡脉冲核)
  | 'shockwave_optic' // 震荡波 · 逻辑独眼盔 (深紫六角赛博头盔+对称天线翼+居中炽黄六角逻辑独眼)
  | 'jazz_visor' // 爵士 · 跑车护目镜 (银白超跑头盔耳翼+半透明冰蓝全景护目镜)
  | 'drift_samurai' // 漂移 · 武士双刀盔 (亮银白机甲武士兜盔+昂扬展翼鎏金双角前立+两侧吹返面甲+球后交叉双热能武士刀)
  | 'laserbeak_drone' // 激光鸟 · 伴飞机械鹰 (前后景深盘旋的红黑碳纤维扑翼机械鹰+双肩激光炮)
  | 'grimlock_helm' // 钢索 · 霸王龙战盔 (黑银鎏金机器恐龙战盔+金翼背甲+黄金胸甲领圈+熔岩红金圆眼)
  | 'arcee_helm' // 阿尔茜 · 赛博双髻盔 (樱花粉珍珠白流线头盔+标志性机械双丸子耳包+清澈冰蓝亮瞳)
  | 'ratchet_helm' // 救护车 · 医官战盔 (雪白机甲战盔+标志性鲜红V字冠角+交替闪烁红青救护警灯+医疗青光圆眼)
  | 'hotrod_helm' // 热破 · 烈焰尾翼盔 (炽红超跑战盔+背部巨大鎏金双尖扰流尾翼+胸甲烈焰拉花+电蓝金环圆眼)
  | 'devastator_helm' // 大力神 · 挖地虎重甲 (工程毒绿暗紫重装头盔+推土机紫翼胸甲+半透绯红战术目镜)
  | 'wheeljack_helm' // 千斤顶 · 电光耳翼盔 (经典红绿白拉力涂装半幅战盔+律动呼吸电光蓝发光大耳翼+冰蓝绿环圆眼)
  | 'ironman_helm' // 钢铁侠 · 马克战盔 (经典 Mark 深烤漆红与拉丝香槟金半幅战盔+钢铁侠锐利炽白发光眼)
  | 'captain_america_helm' // 美国队长 · 振金星盾 (藏青战术半幅头盔+银白粗体A额徽与双侧小飞翼+前景右下持握振金星盾)
  | 'thor_helm' // 雷神 · 金发雷神锤 (层次飞扬北欧金发+球后绯红披风+前景放大版高能闪电雷神之锤)
  | 'spiderman_mask' // 蜘蛛侠 · 蛛网战罩 (经典绯红黑色放射蛛网纹半幅头罩+灵动大白蜘蛛眼+侧边悬垂蛛丝小蜘蛛)
  | 'black_panther_helm' // 黑豹 · 瓦坎达振金盔 (黑曜石振金冷峻豹耳半幅战盔+银纹紫光吸能脉络+振金紫银爪痕+银白豹眼)
  | 'doctor_strange_cloak' // 奇异博士 · 魔浮斗篷 (高立红金刺绣魔浮斗篷+领口阿戈摩托之眼时间宝石+右下旋转炽金卡玛泰姬魔法阵)
  | 'batman_cowl' // 蝙蝠侠 · 暗夜战盔 (哑黑尖耳蝙蝠半幅战盔+球后蝠翼披风+前景金属蝙蝠镖+锐利纯白侦探眼)
  | 'superman_cape' // 超人 · 钢铁之躯 (蓝黑经典额前S卷发+球后炽红披风+右下前景红金S菱形盾徽)
  | 'flash_helm' // 闪电侠 · 神速力盔 (烤漆绯红流线半盔+双侧鎏金闪电耳翼+跃动金白神速力电弧+闪电金白眼)
  | 'green_lantern_mask' // 绿灯侠 · 翡翠灯戒 (翡翠能纹半幅头冠+右下发光绿灯戒与旋转灯团全息光环+翡翠意志发光眼)
  | 'wonder_woman_tiara' // 神奇女侠 · 星辉皇冠 (拉丝鎏金V型星辉皇冠+绯红五角星+层次乌黑长发+右下发光真言套索)
  | 'joker_hair' // 小丑 · 哥谭鬼牌 (层次飞扬翠绿卷发+球后深紫礼服翻领+右下悬浮哥谭鬼牌扑克)
  | 'pikachu_ears' // 皮卡丘 · 十万伏特 (经典黑尖长黄耳+左下锯齿闪电尾与跃动电火花)
  | 'gengar_ears' // 耿鬼 · 暗影尖耳 (暗紫双尖耳与头顶锯齿背刺+球后幽灵紫雾+专属猩红邪魅半月眼)
  | 'charizard_horns' // 喷火龙 · 炽焰龙角 (橙红双龙角+球后青橙龙翼+左下跃动尾焰)
  | 'squirtle_squad' // 杰尼龟 · 墨镜队长 (水蓝圆润头饰+招牌消防队尖角黑墨镜+左下水花泡泡)
  | 'snorlax_hood' // 卡比兽 · 酣睡头套 (藏青毛绒双尖耳+奶油花边额线+左下悬浮精灵球)
  | 'eevee_ears' // 伊布 · 绒耳进化 (焦糖毛绒大长耳+球后奶油蓬松围领+左下微光进化石)
  | 'darth_vader_helm' // 达斯·维达 · 黑武士盔 (亮黑招牌宽檐黑武士半盔+左侧嗡鸣红光剑+西斯猩红光学眼)
  | 'mandalorian_helm' // 曼达洛人 · 贝斯卡盔 (拉丝贝斯卡银半盔+测距天线+左侧悬浮摇篮迷你古古)
  | 'stormtrooper_helm' // 暴风兵 · 帝国冲锋盔 (亮白帝国半盔+招牌黑眉带与蓝条透气槽+左侧帝国徽章)
  | 'yoda_ears' // 尤达大师 · 原力尖耳 (招牌超大翠绿长尖耳+银白发丝+左侧绿光剑与原力悬浮石)
  | 'r2d2_dome' // R2-D2 · 宇航圆顶 (银白皇室蓝宇航机圆顶+红蓝闪烁镜头+左侧淡蓝全息投影)
  | 'eva01_helm' // EVA初号机 · 暴走独角 (紫绿标志性独角半盔+球后拘束器肩甲+左侧旋转橙金AT力场+荧光黄绿眼)
  | 'gundam_rx78_helm' // 元祖高达 · RX-78-2 (陶瓷白机甲半盔+翡翠绿顶镜+招牌白V字天线与红额心+双肩刀柄+左侧粉红光束军刀+金黄双目)
  | 'goku_ssj_hair' // 超级赛亚人 · 悟空 (冲天分层赛亚人金发+球后金色气焰+左侧蓄力龟派气功蓝白光球+赛亚人碧绿青瞳)
  | 'naruto_headband' // 漩涡鸣人 · 木叶护额 (阳光金黄刺发+藏青拉丝银木叶护额与飘带+左侧高速旋转查克拉螺旋丸)
  | 'ultraman_tiga_helm' // 迪迦奥特曼 · 光之巨人 (月光银头脊半盔+发光迪迦水晶+红紫三色纹+左侧彩色计时器+暖白菱形发光眼)
  | 'mario_cap' // 马里奥 · 超级红帽 (饱满炽红管道工帽+纯白圆徽粗体红M+棕色小鬓角+左侧旋转闪烁金币)
  | 'link_cap' // 塞尔达 · 林克 (海拉鲁森林绿尖帽+金发碎刘海+双侧精灵尖耳+左侧发光黄金三角力量)
  | 'minecraft_diamond_helm' // 我的世界 · 钻石附魔盔 (经典像素方块钻石头盔+扫掠紫色附魔流光+左侧像素附魔钻石镐)
  | 'deadpool_mask' // 死侍 · 双刀红罩 (绯红战术半幅面罩+球后交叉双武士刀+死侍红黑双白眼徽章+死侍狡黠大白眼)
  | 'thanos_helm' // 灭霸 · 无限手套 (蓝钢暗甲底盔+双U鎏金战盔+左侧镶满6颗发光宝石的无限手套)
  | 'wolverine_cowl' // 金刚狼 · 艾德曼钢爪 (鲜黄战术半幅面罩+招牌高扬漆黑双蝠耳翼+左侧三根拉丝银艾德曼钢爪+锐利纯白战罩眼)
  | 'loki_horns' // 洛基 · 鎏金双角冠 (复古鎏金阿斯加德双角王冠+层次乌黑微卷长发+左侧悬浮发光天蓝宇宙魔方)
  | 'groot_crown' // 格鲁特 · 树人幼苗 (立体暖木纹参差树皮头冠+头顶摇曳嫩绿新叶+左侧复古劲歌金曲卡带)
  | 'luffy_strawhat' // 蒙奇·D·路飞 · 草帽 (经典金黄编织红带草帽+蓬松黑发刘海+左侧螺旋纹紫色橡胶恶魔果实)
  | 'chopper_hat' // 托尼托尼·乔巴 · 驯鹿粉帽 (经典珊瑚粉高筒礼帽+纯白大X徽章+双侧棕鹿角与小鹿耳+左侧暖金蓝波球与樱花)
  | 'doraemon_copter' // 哆啦A梦 · 竹蜻蜓 (经典天蓝黑边全包机器猫头套+左右三根黑胡须+底缘红项圈金铃铛+头顶旋转竹蜻蜓)

export type NomiBezelId =
  | 'titanium' // 哑光钛灰 (原厂标配)
  | 'silver' // 抛光高亮银
  | 'space_black' // 深空曜黑
  | 'rose_gold' // 晨曦玫瑰金
  | 'cybertron_red' // 汽车人炽红烤漆
  | 'cybertron_gold' // 赛博坦火种鎏金
  | 'decepticon_purple' // 霸天虎枪铁暗紫

export type NomiCyberOpticMode = 'auto' | 'on' | 'off'

export type NomiEyeGlowId =
  | 'white' // 纯白明眸 (原厂标准)
  | 'amber' // 暖阳金
  | 'sakura' // 浪漫樱花粉

export interface NomiExpressionMeta {
  id: NomiAvatarExpressionId
  name: string
  nameEn: string
  category: NomiExpressionCategory
  musicGroup?: NomiMusicGroup
  icon: string
  desc: string
}

export type NomiHatCategory = 'classic' | 'guofeng' | 'fantasy' | 'career' | 'mecha' | 'hero'

export interface NomiHatMeta {
  id: NomiAvatarHatId
  name: string
  nameEn: string
  category: NomiHatCategory
  icon: string
  desc: string
}

export const NOMI_HAT_CATEGORIES: {
  id: 'all' | NomiHatCategory
  name: string
  icon: string
}[] = [
  { id: 'all', name: '全部配饰', icon: '✨' },
  { id: 'classic', name: '经典日常', icon: '☕' },
  { id: 'guofeng', name: '国风东方', icon: '🏮' },
  { id: 'fantasy', name: '萌趣奇幻', icon: '🌟' },
  { id: 'career', name: '职业荣誉', icon: '🎖️' },
  { id: 'mecha', name: '变形机甲', icon: '🤖' },
  { id: 'hero', name: '超级英雄', icon: '⚡' }
]

export interface NomiBezelMeta {
  id: NomiBezelId
  name: string
  color: string
  outerRing: [string, string, string]
}

export interface NomiEyeGlowMeta {
  id: NomiEyeGlowId
  name: string
  color: string
  glow: string
}

export interface NomiAvatarConfig {
  expression: NomiAvatarExpressionId
  hat: NomiAvatarHatId
  bezel: NomiBezelId
  eyeGlow: NomiEyeGlowId
  showBody: boolean // true: 带有球体底座机身；false: 纯圆形 AMOLED 头像徽章
  tiltAngle: number // 左右歪头(Roll) -20 ~ 20度
  yawAngle: number // 左右转向(Yaw) -30 ~ 30度
  pitchAngle?: number // 上下俯仰(Pitch) -25 ~ 25度
  interactiveLook: boolean // 是否实时跟随鼠标凝视
  ambientBreathe: boolean // 是否开启拟真微呼吸浮动
  lookMode?: '3d_head' | '2d_face' // 跟随方式：3D 头部整体转向 vs 2D 仅屏内表情跟随
  headFollowDeg?: number // 鼠标跟随转头最大幅度 0 ~ 25度 (默认 10度)
  eyeParallaxRatio?: number // 屏内表情视差比例 0 ~ 1 (默认 3D=0.35, 2D=1.0)
  perspectiveStrength?: number // 3D 透视压扁与位移强度 0.4 ~ 1.4 (默认 1.0)
  bezelWidthScale?: number // 金属边框粗细倍率 0.5 ~ 1.8 (默认 1.0)
  cyberOptics?: NomiCyberOpticMode // 赛博坦机械光学眼开关：auto(佩戴机甲盔自动触发)/on(全员开启)/off(强制原厂纯色眼)
  customBezelColor?: string | null // 自定义金属边框 HEX 色值（非空时自动生成 3 段金属烤漆渐变）
  customEyeGlowColor?: string | null // 自定义 AMOLED 眼神光 HEX 色值（非空时自动生成柔和辉光）
  propSide?: 'auto' | 'left' // 前景道具摆放侧：'auto'(默认自然位置，可放右下角) | 'left'(Smelt 侧边栏避让右下角标，自动将右侧前景道具镜像至左侧)
  specialEffect?: NomiSpecialEffectState | null // 角色专属彩蛋大招实时状态（progress: 0 -> 1）
  fastMotion?: boolean // 动画过渡帧降载标记：跳过 CPU 端多遍 shadowBlur 以维持流畅度
  blinking?: boolean // 空闲态按需眨眼帧标记：为 true 时绕过静态缓存并绘制闭眼帧
  breatheGain?: number // 悬停/微呼吸阻尼增益（0..1，默认 1）
  motionGain?: number // 静息态表情与头饰悬停动效阻尼增益（0..1，默认 1）
  wuxiaSwordDraw?: number // 江湖侠客拔剑/插剑状态：0 = 佩剑在鞘(默认)，0..1 = 剑身出鞘比例(1 = 剑已拔出在手)
  guanyuHideSideBlade?: boolean // 关羽全屏骑乘大招时隐藏头像自带侧刀，避免双刀重叠
  lvbuHideSideHalberd?: boolean // 吕布全屏大招时隐藏头像自带侧戟，避免双戟重叠
  flameGrimoireHideBook?: boolean // 炎灵魔导：隐藏身侧魔典（全屏大招时由特效层接管）
  apolloHideSideLm?: boolean // 阿波罗全屏二技能角色全身敬礼时隐藏头部自带小登月舱
  apolloFullVisor?: boolean // 阿波罗技能释放时切换为全封闭球面流金面罩（默认列表静息态仅显示半面罩）
}

export interface NomiSpecialEffectState {
  progress: number // 0 -> 1 大招动画进度
  id?: NomiAvatarHatId // 可选显式指定大招角色 ID，缺省时按 config.hat 自动匹配
  variantIndex?: number // 可选多招式角色当前触发的招式索引（0 起）
}

export interface NomiSpecialVariant {
  label: string
  desc: string
}

export interface NomiSpecialEffectMeta {
  hatId: NomiAvatarHatId
  name: string
  nameEn: string
  icon: string
  durationMs: number
  accentColor: string
  desc: string
  variants?: readonly NomiSpecialVariant[]
}

export const NOMI_SPECIAL_EFFECTS: Partial<Record<NomiAvatarHatId, NomiSpecialEffectMeta>> = {
  libin: {
    hatId: 'libin',
    name: '三分钟极速换电',
    nameEn: 'NIO Power Swap',
    icon: '🔋',
    durationMs: 6800,
    accentColor: '#00BEBE',
    desc: '随机蔚来车型（ET5 / ET5T / ES6 / ES8 / ET9）倒车泊入四代换电站，自动完成换电，3 分钟满电出发'
  },
  zhuge_liang: {
    hatId: 'zhuge_liang',
    name: '卧龙八绝 · 羽扇纶巾',
    nameEn: 'Wolong Eight Stratagems',
    icon: '🪶',
    durationMs: 5800,
    accentColor: '#2DD4BF',
    desc: '按卧龙一生编年依次施展：三顾茅庐隆中对 / 东吴大殿舌战群儒 / 五更江雾草船借箭 / 借东风火烧赤壁 / 南蛮翠林七擒孟获 / 西城空城计抚琴退敌 / 火烧上方谷天意弄人 / 五丈原秋风星落',
    variants: [
      {
        label: '三顾茅庐 · 隆中对',
        desc: '飞雪卧龙岗茅庐外刘备关张立雪恭候，诸葛亮屋内温茶轻摇羽扇展开竹简舆图，逐次点亮魏吴蜀三足鼎立！「三分天下！」'
      },
      {
        label: '舌战群儒 · 满座皆惊',
        desc: '东吴大殿水墨屏风前，诸葛亮轻摇羽扇连发名句反击，令张昭虞翻等东吴群儒集体脸红冒汗、笏板惊飞哑口无言！'
      },
      {
        label: '草船借箭 · 谢相赐箭',
        desc: '五更漫江大雾中草船擂鼓逼近，曹营水寨万箭齐发将稻草把子射成刺猬，诸葛亮船舱饮酒摇扇笑纳十万箭凯旋「谢丞相赐箭！」'
      },
      {
        label: '借东风 · 火烧赤壁',
        desc: '七星高台轻摇羽扇唤起东南风，满帆火船齐射火箭直扑曹操铁索连环舰队，烈焰冲天火烧赤壁！'
      },
      {
        label: '七擒孟获 · 攻心为上',
        desc: '南蛮翠林中孟获连冲七次皆被金索擒获又遭诸葛亮摇扇笑放，七擒计数印连盖至「七」终令孟获涕泪拜服「南人不复反矣！」'
      },
      {
        label: '空城计 · 稳如泰山',
        desc: '西城飞檐楼阁大开朱门、老军淡定洒扫，诸葛亮焚香抚琴悠然摇扇，司马懿率大军勒马惊疑「必有埋伏，速速撤兵！」'
      },
      {
        label: '上方谷 · 天不助我',
        desc: '葫芦谷红岩奇谷烈焰冲天锁死司马懿父子，忽降乌云惊雷瓢泼大雨浇灭山火，诸葛亮高崖摇扇长叹「谋事在人，成事在天！」'
      },
      {
        label: '五丈原 · 秋风星落',
        desc: '秋夜五丈原七星灯明灭摇曳，诸葛亮帐中从容轻摇羽扇，将星划破长空陨落西山，司马懿观星惊退，悲壮绝响！'
      }
    ]
  },
  guanyu: {
    hatId: 'guanyu',
    name: '武圣双绝 · 青龙偃月',
    nameEn: 'Guan Yu Martial Saint',
    icon: '🐉',
    durationMs: 5400,
    accentColor: '#10B981',
    desc: '一骑当千刀锋铁骑 / 水淹七军襄樊破敌',
    variants: [
      {
        label: '一骑当千 · 刀锋铁骑',
        desc: '关羽策赤兔战马冲锋蓄力，身后唤出四道翠金铁骑虚影踏破长空齐斩全屏，势不可挡！'
      },
      {
        label: '水淹七军 · 襄樊破敌',
        desc: '汉江秋汛夜雨决堤，万丈青碧狂涛冲垮七军营寨，关羽策马踏浪横刀镇压华夏！'
      }
    ]
  },
  lvbu: {
    hatId: 'lvbu',
    name: '魔神降世 · 天下无双',
    nameEn: 'Lu Bu Demon Descent',
    icon: '🔱',
    durationMs: 5200,
    accentColor: '#A855F7',
    desc: '地面展开紫金天魔法阵，吕布持方天画戟自九霄坠落裂地，魔焰冲击波横扫全屏'
  },
  flame_grimoire: {
    hatId: 'flame_grimoire',
    name: '烈焰洪流',
    nameEn: 'Inferno Torrent',
    icon: '🔥',
    durationMs: 4600,
    accentColor: '#F97316',
    desc: '魔典展开炎纹法阵吟唱蓄力 → 连珠三发火球轰击 → 巨型烈焰洪流贯穿全屏，炽热余烬漫天飞舞'
  },
  angela: {
    hatId: 'angela',
    name: '安琪拉 · 暗夜萝莉',
    nameEn: 'Angela · Night Lolita',
    icon: '🔥',
    durationMs: 5200,
    accentColor: '#F97316',
    desc: '一技能火球术五连齐射 / 二技能混沌火种旋涡眩晕 / 三技能炽热光辉激光贯通',
    variants: [
      {
        label: '一技能 · 火球术',
        desc: '身前扇形唤出五颗恶魔眼火球，五道赤焰弧线齐射汇聚目标点连环爆裂！'
      },
      {
        label: '二技能 · 混沌火种',
        desc: '掷出混沌火种命中炸开高速旋转的烈焰旋涡，持续灼烧并触发金星眩晕控制！'
      },
      {
        label: '三技能 · 炽热光辉',
        desc: '暗银恶魔眼大典立于身前开启护盾，射出贯穿全屏的黄金激光束与紫色法伤跳字！'
      }
    ]
  },
  luban7: {
    hatId: 'luban7',
    name: '鲁班七号 · 智商二百五',
    nameEn: 'Luban No.7',
    icon: '🦈',
    durationMs: 5200,
    accentColor: '#F59E0B',
    desc: '一技能河豚手雷+扫射弹幕 / 二技能无敌鲨嘴炮 / 三技能飞艇空中支援轰炸',
    variants: [
      {
        label: '一技能 · 河豚手雷',
        desc: '抛出一颗鼓鼓带刺的小河豚手雷炸裂，随后机关枪扫射出密集金色弹幕！'
      },
      {
        label: '二技能 · 无敌鲨嘴炮',
        desc: '肩扛火箭筒轰出巨型鲨鱼头导弹贯穿全屏，张开锋利大嘴咬合爆裂！'
      },
      {
        label: '三技能 · 空中支援',
        desc: '召唤巨型机械飞艇投影扫描，地面展开红色警戒轰炸圈，连续空投炸弹狂轰滥炸！'
      }
    ]
  },
  houyi: {
    hatId: 'houyi',
    name: '后羿 · 半神之弓',
    nameEn: 'Hou Yi · Sun God Bow',
    icon: '🏹',
    durationMs: 5200,
    accentColor: '#FBBF24',
    desc: '一技能多重箭矢暴雨齐射 / 二技能落日余晖天降日柱 / 三技能灼日之矢黄金神鸟贯屏',
    variants: [
      {
        label: '一技能 · 多重箭矢',
        desc: '圣弓分裂出三波扇形炽金光箭暴雨般洞穿目标，激起密集星爆！'
      },
      {
        label: '二技能 · 落日余晖',
        desc: '目标脚下展开太阳日晷法阵，炽金圣光柱自九霄轰然坠落炸裂！'
      },
      {
        label: '三技能 · 灼日之矢',
        desc: '拉满逐日圣弓射出燃烧黄金太阳神鸟横贯全屏，命中烈日爆裂眩晕！'
      }
    ]
  },
  diaochan: {
    hatId: 'diaochan',
    name: '貂蝉 · 绝世舞姬',
    nameEn: 'Diao Chan · Lotus Dancer',
    icon: '🪷',
    durationMs: 5400,
    accentColor: '#EC4899',
    desc: '一技能落·红雨双段回旋莲花 / 二技能缘·心结花瓣瞬移三莲弹 / 三技能绽·风华全屏金紫莲阵',
    variants: [
      {
        label: '一技能 · 落·红雨',
        desc: '掷出旋转盛放的粉紫莲花向前飞旋折返，沿途花瓣雨双段爆裂！'
      },
      {
        label: '二技能 · 缘·心结',
        desc: '化作花瓣幻影瞬移，唤出三枚追踪莲花球直击目标叠满花印真伤！'
      },
      { label: '三技能 · 绽·风华', desc: '脚下展开巨型金紫莲花法阵，漫天飞花与花印连环暴击绽放！' }
    ]
  },
  apollo_eva: {
    hatId: 'apollo_eva',
    name: '阿波罗 · 金面罩宇航员',
    nameEn: 'Apollo EVA Astronaut',
    icon: '🧑‍🚀',
    durationMs: 5400,
    accentColor: '#F59E0B',
    desc: '一技能月球敬礼名场面 / 二技能土星五号升空 / 三技能月球地升奇迹',
    variants: [
      {
        label: '一技能 · 月球敬礼',
        desc: '阿波罗登月舱与月球车旁插下星条旗，宇航员低重力腾空一跃举手敬礼！'
      },
      {
        label: '二技能 · 土星五号升空',
        desc: '倒计时点火喷出滚滚白烟与橘白尾焰，重型火箭直冲璀璨深空！'
      },
      {
        label: '三技能 · 地升奇迹',
        desc: '飞越苍茫月球地平线，蔚蓝半明地球于无垠深空中缓缓升起（Earthrise）！'
      }
    ]
  },
  voyager_1: {
    hatId: 'voyager_1',
    name: '旅行者 1 号 · 暗淡蓝点',
    nameEn: 'Voyager 1 · Pale Blue Dot',
    icon: '🛰️',
    durationMs: 5600,
    accentColor: '#38BDF8',
    desc: '一技能土星引力弹弓加速 / 二技能冲出太阳圈星际穿越 / 三技能 60 亿公里回望暗淡蓝点',
    variants: [
      {
        label: '一技能 · 引力弹弓',
        desc: '旅行者号掠过土星光环近拱点借力加速，双曲线弹道迸发氮气姿控流冲出太阳系！'
      },
      {
        label: '二技能 · 冲出太阳圈',
        desc: '突破 121 AU 日球层顶激波屏障，携星际等离子体波纹正式踏入浩瀚星际空间！'
      },
      {
        label: '三技能 · 暗淡蓝点',
        desc: '1990年60亿公里外回望太阳，斜穿宇宙的三道散射阳光中悬浮那粒温柔的蔚蓝尘埃！'
      }
    ]
  },
  pikachu_ears: {
    hatId: 'pikachu_ears',
    name: '十万伏特',
    nameEn: 'Thunderbolt',
    icon: '⚡',
    durationMs: 3600,
    accentColor: '#FACC15',
    desc: '双颊电气袋蓄能过载 → 劈出全屏十万伏特金白主雷柱与分叉落雷 → 闪电尾电浆脉冲消散'
  },
  doctor_strange_cloak: {
    hatId: 'doctor_strange_cloak',
    name: '维山帝魔法阵',
    nameEn: 'Eldritch Mandala',
    icon: '✨',
    durationMs: 3800,
    accentColor: '#F59E0B',
    desc: '阿戈摩托之眼开启 → 展开全屏多层旋转卡玛泰姬黄金魔法阵与火星传送门 → 镜像次元棱镜脉冲消散'
  },
  goku_ssj_hair: {
    hatId: 'goku_ssj_hair',
    name: '超赛爆气 · 龟派气功',
    nameEn: 'SSJ Kamehameha',
    icon: '🔥',
    durationMs: 4000,
    accentColor: '#FACC15',
    desc: '金色超赛气焰冲天浮石 → 身体左转 90° 蓄力聚气 → 向左释放蓝白龟派气功波 → 转正收招'
  },
  eva01_helm: {
    hatId: 'eva01_helm',
    name: 'AT 力场展开',
    nameEn: 'AT Field',
    icon: '🔶',
    durationMs: 3800,
    accentColor: '#F97316',
    desc: '紫绿暴走能量觉醒 → 全屏展开 6 层标志性橙金八边形 AT 力场 → 十字光刺撕裂与空间波纹消散'
  },
  caishen: {
    hatId: 'caishen',
    name: '八方来财',
    nameEn: 'Fortune Rain',
    icon: '🪙',
    durationMs: 4000,
    accentColor: '#F59E0B',
    desc: '红金招财祥云光轮旋转 → 漫天金元宝与铜钱雨全屏飘落 → 喜庆福运余晖消散'
  },
  ironman_helm: {
    hatId: 'ironman_helm',
    name: '方舟脉冲',
    nameEn: 'Arc Repulsor',
    icon: '⚛️',
    durationMs: 4200,
    accentColor: '#38BDF8',
    desc: '全息扫描合拢红金机械面具 → 冰蓝护目镜点亮并展开贾维斯 HUD → 斥力炮与胸口主光束轰击全屏'
  },
  ultraman_tiga_helm: {
    hatId: 'ultraman_tiga_helm',
    name: '哉佩利敖光线',
    nameEn: 'Zeperion Beam',
    icon: '💎',
    durationMs: 3800,
    accentColor: '#60A5FA',
    desc: '彩色计时器蓝光聚能 → 交叉汇聚十字星芒 → 发射贯穿全屏的哉佩利敖白蓝光柱与圣光脉冲'
  },
  nezha: {
    hatId: 'nezha',
    name: '风火乾坤',
    nameEn: 'Wind-Fire Universe',
    icon: '🔥',
    durationMs: 3800,
    accentColor: '#EF4444',
    desc: '脚踏风火轮腾空 → 翻飞混天绫缠绕锁敌 → 祭出黄金乾坤圈与红莲三昧真火轰爆全屏'
  },
  jigong: {
    hatId: 'jigong',
    name: '活佛三宝 · 随缘戏法',
    nameEn: 'Ji Gong Triple Treasures',
    icon: '🪭',
    durationMs: 3800,
    accentColor: '#F59E0B',
    desc: '每次随机施展一宝：破蒲扇吹散妖雾 / 紫金葫芦醉仙瀑 / 降龙罗汉金印与檀木佛珠环',
    variants: [
      { label: '破蒲扇吹雾', desc: '巨型破蒲扇扇散妖雾，飞出金叶与伸腿瞪眼丸' },
      { label: '紫金葫芦瀑', desc: '紫金酒葫芦悬空倾斜倾泻金光仙酒与祥云' },
      { label: '罗汉金印', desc: '红金佛字大印与 18 颗檀木佛珠环普照全屏' }
    ]
  },
  yuchengdong: {
    hatId: 'yuchengdong',
    name: '余大嘴 · 遥遥领先',
    nameEn: 'Yu Chengdong Double Memes',
    icon: '📢',
    durationMs: 5600,
    accentColor: '#F59E0B',
    desc: '每次随机施展一绝：嘴知了狂叫「哇哇哇！」+ 这么好的车 / 讽刺鬼畜异形字发布会连环暴击，最后当场「牛皮吹爆」震裂屏幕',
    variants: [
      { label: '知了哇哇哇', desc: '嘴知了狂叫「哇哇哇」+ 这么好的车怎么不早点告诉我！' },
      { label: '领先不止一点点', desc: '异形字三连暴击 + 显微镜找友商 + 当场吹爆裂屏！' }
    ]
  },
  leibusi: {
    hatId: 'leibusi',
    name: '200km 瞬间刹停',
    nameEn: '200km Instant Brake',
    icon: '🏎️',
    durationMs: 3800,
    accentColor: '#38BDF8',
    desc: '海湾蓝超跑仪表盘狂飙至 200 km/h → 爆闪红灯轮胎冒烟瞬间归零刹停 → 弹出「连夜说服物理定律！」'
  },
  saudi_prince: {
    hatId: 'saudi_prince',
    name: '钞能力喷泉',
    nameEn: 'Money Power Fountain',
    icon: '🛢️',
    durationMs: 4200,
    accentColor: '#FACC15',
    desc: '地面钻出黑色石油喷泉，漫天洒下金条、美金与黄金超跑，弹出「这题太贵，我用钞能力解决！」'
  },
  gege: {
    hatId: 'gege',
    name: '清宫双绝 · 一丈红',
    nameEn: 'Imperial Harem Memes',
    icon: '🌺',
    durationMs: 5200,
    accentColor: '#F43F5E',
    desc: '每次随机施展一绝：明黄圣旨凌空展开「赏你一丈红！」 / 漫天雪夜红梅「臣妾做不到啊！」',
    variants: [
      {
        label: '赏你一丈红',
        desc: '明黄圣旨展开 + 绯红锦绸团扇横扫 + 朱红烫金「赏你一丈红！本宫乏了！」'
      },
      {
        label: '臣妾做不到',
        desc: '宫夜飞雪红梅 + 朝珠断线飞散 + 经典弹幕暴击「臣妾做不到啊！翠果打嘴！」'
      }
    ]
  },
  officer_cap: {
    hatId: 'officer_cap',
    name: '港警五绝 · 阿 Sir 报到',
    nameEn: 'HK Police Quintet Memes',
    icon: '🫡',
    durationMs: 4800,
    accentColor: '#3B82F6',
    desc: '每次随机施展一绝：PTU 队列敬礼 / 无间道天台对峙 / 收队饮茶 / 行街查身份证 / 寒战双大佬互飙吃瓜',
    variants: [
      {
        label: '队列敬礼 YES, SIR',
        desc: '一排白衫长官与蓝衫伙计咔哒靠脚立正敬礼，齐声高呼「YES, SIR!!」'
      },
      {
        label: '无间道 · 天台对峙',
        desc: '天台冷风对峙：「我以前没得选择，现在我想做一个好人」vs 亮证「对不起，我是警察！」'
      },
      {
        label: '收队！饮茶先啦',
        desc: '严肃立正后长官吹哨收队，全员瞬间破功掏出丝袜奶茶、菠萝油与咖喱鱼蛋！'
      },
      {
        label: '行街查身份证',
        desc: '双伙计手电筒照亮Q版香港身份证，激光扫描出「摸鱼实锤 · 罚请饮茶！」'
      },
      {
        label: '寒战 · 非常时期',
        desc: '两位白衫大佬互飙「非常时期用非常方法！」，旁边蓝衫小警员疯狂左右转头吃瓜！'
      }
    ]
  },
  bamboo_hat: {
    hatId: 'bamboo_hat',
    name: '侠客五绝 · 剑气化龙',
    nameEn: 'Wuxia Quintet Arts',
    icon: '🎋',
    durationMs: 4600,
    accentColor: '#10B981',
    desc: '每次随机施展一绝：万剑归宗剑阵 / 踏雪无痕水上漂 / 十面埋伏仙人指路 / 笑傲江湖醉剑独酌 / 剑气化龙御剑凌空',
    variants: [
      {
        label: '万剑归宗',
        desc: '竹叶狂舞，背后升起 24 把青霜飞剑组成旋转剑阵，万剑齐发剑气穿屏！'
      },
      {
        label: '踏雪无痕',
        desc: '月夜竹林静湖倒影，侠客足踏翠竹轻功凌波掠过水面，激起涟漪与残影跃上竹梢！'
      },
      {
        label: '十面埋伏',
        desc: '八方战鼓齐鸣与漫天寒光飞刀袭来，侠客听风辨位甩出绯红长袖击落千军！'
      },
      {
        label: '醉剑独酌',
        desc: '仰首畅饮朱漆酒葫芦，微醺醉步拔剑连斩三道剑花削平石桌酒碗，反手收剑入鞘！'
      },
      {
        label: '剑气化龙',
        desc: '脚踏发光巨剑御剑冲霄，万千翠金剑气凝成百丈盘旋神龙破空长啸，镇压九霄！'
      }
    ]
  },
  trump: {
    hatId: 'trump',
    name: '懂王三绝 · TREMENDOUS',
    nameEn: 'Tremendous Triple Arts',
    icon: '👌',
    durationMs: 4400,
    accentColor: '#FACC15',
    desc: '每次随机施展一绝：金发狂风 TREMENDOUS! / 报纸飞舞红印盖章 FAKE NEWS! / 金色礼花 GREAT DEAL!',
    variants: [
      { label: '金发狂风', desc: '狂风吹起飘逸金发，弹出 HUGE / TREMENDOUS! 弹幕' },
      { label: 'FAKE NEWS', desc: '报纸飞舞，红印重重砸下盖出 FAKE NEWS!' },
      { label: 'GREAT DEAL', desc: '金色公文包与礼花雨，弹出 GREAT DEAL!' }
    ]
  },
  musk: {
    hatId: 'musk',
    name: '马斯克四绝 · TO MARS',
    nameEn: 'Musk Quartet Memes',
    icon: '🚀',
    durationMs: 7400,
    accentColor: '#38BDF8',
    desc: '每次随机施展一绝：Mechazilla 双臂接星舰 / 双猎鹰同步压水花 / 特斯拉冷气起飞 / C环倒开空翻落地',
    variants: [
      { label: '筷子夹火箭', desc: '星舰减速悬停矢量稳姿，Mechazilla 双臂毫米级精准接回' },
      { label: '陆地回收猎鹰', desc: '双枚猎鹰同步减速摆尾压水花，CTRL+C 原地立正' },
      { label: '特斯拉能飞', desc: '遇堵车直接弹出底盘冷气火箭，悬停摆尾音爆飞上天' },
      { label: 'C环倒开空翻', desc: '冲上竖直 C 型回环贴顶倒开飞出，底盘喷蓝焰空中翻身稳稳落地!' }
    ]
  },
  jensen_huang: {
    hatId: 'jensen_huang',
    name: '老黄三绝 · 买多省多',
    nameEn: 'Jensen Triple Arts',
    icon: '💚',
    durationMs: 3800,
    accentColor: '#76B900',
    desc: '每次随机施展一绝：皮衣精准刀法切芯片 / The More You Buy The More You Save! / 光追 AI 算力矩阵',
    variants: [
      { label: '皮衣刀法', desc: '翠绿激光精准切割晶圆，切出公版显卡阵列' },
      { label: '买多省多', desc: '算力柱狂飙，弹出 THE MORE YOU BUY, THE MORE YOU SAVE!' },
      { label: '光追矩阵', desc: '旋转涡轮显卡展开翠绿光追蜂巢矩阵' }
    ]
  },
  darth_vader_helm: {
    hatId: 'darth_vader_helm',
    name: '原力碎屏 · 猩红光剑',
    nameEn: 'Force Crush & Saber',
    icon: '⚔️',
    durationMs: 3800,
    accentColor: '#EF4444',
    desc: '暗黑原力引力坍缩 → 猩红光剑全屏十字暴斩 → 帝国徽记与原力碎裂冲击消散'
  },
  optimus_crest: {
    hatId: 'optimus_crest',
    name: '领导模块 · 能源巨斧',
    nameEn: 'Matrix & Energon Axe',
    icon: '🪓',
    durationMs: 3800,
    accentColor: '#38BDF8',
    desc: '领导模块开启绽放天蓝圣光 → 挥舞炽橙能源巨斧重劈全屏 → 汽车人徽记与双色冲击波消散'
  },
  doraemon_copter: {
    hatId: 'doraemon_copter',
    name: '四次元口袋 · 随机秘宝',
    nameEn: '4D Pocket Random Gadgets',
    icon: '🔔',
    durationMs: 6400,
    accentColor: '#38BDF8',
    desc: '每次从四次元口袋随机掏出一件经典道具：时空之门竹蜻蜓 / 双门穿梭任意门 / 空气炮三连音爆 / 放大灯巨化铜锣烧 / 次元拉链躲藏 / 四次元口袋掏宝 / 黑洞吞吐 / 透明隐身斗篷',
    variants: [
      { label: '时空之门', desc: '竹蜻蜓蓝金时空穿梭' },
      { label: '任意门', desc: '冰晶天蓝双门空间穿梭' },
      { label: '空气炮', desc: 'NOMI 旁三连音爆气环' },
      { label: '放大灯', desc: '红黄放大灯巨化铜锣烧' },
      { label: '次元拉链', desc: '拉开空间拉链躲藏并自己拉上' },
      { label: '口袋掏宝', desc: '扎进四次元口袋手忙脚乱翻出秘宝' },
      { label: '黑洞吞吐', desc: '四次元口袋漩涡吸入后嘭地吐出全屏星宝' },
      { label: '隐身斗篷', desc: '透明折光隐身斗篷鬼祟溜达后掀帘现身' }
    ]
  },
  gundam_rx78_helm: {
    hatId: 'gundam_rx78_helm',
    name: '新人类觉醒 · 光束斩击',
    nameEn: 'Newtype Beam Overdrive',
    icon: '🤖',
    durationMs: 4000,
    accentColor: '#EC4899',
    desc: '新人类闪电共鸣与元祖高达金目亮起 → 粉红光束军刀 Z 字三连斩 → 贯穿全屏的巨型光束步枪粒子炮爆发'
  },
  gengar_ears: {
    hatId: 'gengar_ears',
    name: '黑夜魔影 · 暗影球',
    nameEn: 'Night Shade & Shadow Ball',
    icon: '👻',
    durationMs: 4000,
    accentColor: '#9333EA',
    desc: '幽灵黑雾中亮起猩红邪魅双眼与锯齿咧嘴大笑 → 鬼火环绕掷出巨型紫黑暗影球 → 暗影魔爪吞噬爆裂'
  },
  joker_hair: {
    hatId: 'joker_hair',
    name: '哥谭鬼牌 · 狂笑狂潮',
    nameEn: 'Gotham Wildcard Mania',
    icon: '🃏',
    durationMs: 4000,
    accentColor: '#22C55E',
    desc: '甩出高速旋转的哥谭王牌扑克阵 → 全屏炸开荧光绿 HAHAHA 狂笑涂鸦 → 紫绿礼花与猩红微笑冲击消散'
  },
  megatron_cannon: {
    hatId: 'megatron_cannon',
    name: '暗物质聚变炮',
    nameEn: 'Fusion Cannon Overdrive',
    icon: '🟣',
    durationMs: 4000,
    accentColor: '#A855F7',
    desc: '立体金属紫霸天虎徽记降临 → 右转蓄力发射贯穿全屏的超巨型暗物质聚变炮 → 紫红奇点与闪电轰爆'
  },
  mario_cap: {
    hatId: 'mario_cap',
    name: '超级顶砖块 · 蘑菇变大',
    nameEn: 'Pixel Mario Power-Up',
    icon: '🍄',
    durationMs: 6200,
    accentColor: '#EF4444',
    desc: '经典全像素风演出 → 小马里奥跳顶像素问号砖顶出超级蘑菇 → 吃蘑菇闪烁变大 → 超级马里奥一跃顶碎像素红砖'
  },
  link_cap: {
    hatId: 'link_cap',
    name: '三角力量 · 大师之剑',
    nameEn: 'Triforce & Master Sword',
    icon: '🗡️',
    durationMs: 4400,
    accentColor: '#22C55E',
    desc: '黄金三角力量三瓣聚合共鸣 → 召唤紫蓝展翼大师之剑充盈圣光 → 横扫贯穿全屏的月牙剑气波与海拉鲁星尘'
  },
  squirtle_squad: {
    hatId: 'squirtle_squad',
    name: '墨镜队长 · 高压水炮',
    nameEn: 'Squirtle Hydro Pump',
    icon: '🕶️',
    durationMs: 4200,
    accentColor: '#0EA5E9',
    desc: '杰尼龟军团尖角黑墨镜炫酷反光登场 → 右转深吸发射贯穿全屏的高压螺旋水炮 → 巨浪水花与晶莹泡沫雨爆发'
  },
  yoda_ears: {
    hatId: 'yoda_ears',
    name: '原力觉醒 · 翠绿光剑',
    nameEn: 'Jedi Force & Emerald Saber',
    icon: '🟢',
    durationMs: 4200,
    accentColor: '#22C55E',
    desc: '达戈巴原力浮石凌空盘旋 → 敏捷翠绿光剑回旋连斩全屏 → 绝地武士团展翼徽记与原力星尘脉冲消散'
  },
  bumblebee_helm: {
    hatId: 'bumblebee_helm',
    name: '科迈罗变形 · 极速出击',
    nameEn: 'Camaro Transformation',
    icon: '🚗',
    durationMs: 5200,
    accentColor: '#FACC15',
    desc: '黑黄科迈罗跑车漂移入场急停 → 引擎盖胸甲、双翼车门与双臂机械拆解变形 → 大黄蜂合体亮眼爆发蜂巢冲击'
  },
  bainiangzi: {
    hatId: 'bainiangzi',
    name: '千年白蛇 · 三绝仙法',
    nameEn: 'White Snake Triple Arts',
    icon: '🐍',
    durationMs: 4400,
    accentColor: '#67E8F9',
    desc: '每次随机施展一招：水漫金山御浪冲击雷峰塔 / 西湖断桥许仙撑伞相会 / 青白双姝剑舞飞霞',
    variants: [
      { label: '水漫金山', desc: '白娘子御浪漫过雷峰塔' },
      { label: '西湖断桥', desc: '断桥雷峰远影与许仙撑伞相会' },
      { label: '青白双姝', desc: '小青助阵，双剑交鸣激起青白剑气与竹叶飞舞' }
    ]
  },
  charizard_horns: {
    hatId: 'charizard_horns',
    name: '喷射火焰',
    nameEn: 'Flamethrower',
    icon: '🔥',
    durationMs: 3800,
    accentColor: '#F97316',
    desc: '右转仰首蓄焰 → 炽橙红莲火柱向右破空喷射 → 漫天余烬火星消散'
  },
  thor_helm: {
    hatId: 'thor_helm',
    name: '雷神之锤碎屏',
    nameEn: 'Mjölnir Smash',
    icon: '🔨',
    durationMs: 3800,
    accentColor: '#60A5FA',
    desc: '甩出雷神之锤 → 伴随电弧连环乱砸屏面 → 砸出逼真蜘蛛网碎屏裂纹与雷光余震'
  },
  spiderman_mask: {
    hatId: 'spiderman_mask',
    name: '蜘蛛感应 · 蛛网封锁',
    nameEn: 'Spider-Sense & Web-Shot',
    icon: '🕸️',
    durationMs: 3800,
    accentColor: '#EF4444',
    desc: '头顶红黄蜘蛛感应锯齿警戒 → 射出高韧洁白蛛丝 → 炸开覆盖全屏的立体蛛网'
  },
  captain_america_helm: {
    hatId: 'captain_america_helm',
    name: '振金星盾连环弹射',
    nameEn: 'Vibranium Shield Ricochet',
    icon: '🛡️',
    durationMs: 3800,
    accentColor: '#3B82F6',
    desc: '侧身蓄力掷出振金星盾 → 全屏连环弹射带出蓝白星芒残影 → 凌空回旋接盾收招'
  },
  thanos_helm: {
    hatId: 'thanos_helm',
    name: '无限响指',
    nameEn: 'Infinity Snap',
    icon: '🫰',
    durationMs: 3800,
    accentColor: '#A855F7',
    desc: '六颗无限宝石依次点亮过载 → 响指瞬间金紫冲击波爆发 → 全屏飘散灰飞烟灭余烬粒子'
  },
  wolverine_cowl: {
    hatId: 'wolverine_cowl',
    name: '艾德曼十字斩',
    nameEn: 'Adamantium X-Slash',
    icon: '🐺',
    durationMs: 3600,
    accentColor: '#FACC15',
    desc: '艾德曼钢爪寒光出鞘 → 凌空疾挥划出交叉金属三爪斩痕 → 爆裂金银火花消散'
  },
  naruto_headband: {
    hatId: 'naruto_headband',
    name: '木叶三绝 · 忍道奥义',
    nameEn: 'Naruto Triple Arts',
    icon: '🌀',
    durationMs: 3600,
    accentColor: '#38BDF8',
    desc: '每次随机施展一绝：风遁螺旋手里剑 / 多重影分身手里剑齐射 / 九尾仙狐尾兽玉',
    variants: [
      { label: '螺旋手里剑', desc: '风遁查克拉风刃穹顶炸裂' },
      { label: '多重影分身', desc: '6 名鸣人影分身齐现投掷手里剑' },
      { label: '九尾尾兽玉', desc: '九尾查克拉金焰九尾展开 + 尾兽玉轰爆' }
    ]
  },
  black_panther_helm: {
    hatId: 'black_panther_helm',
    name: '振金动能脉冲',
    nameEn: 'Vibranium Kinetic Pulse',
    icon: '🐾',
    durationMs: 3600,
    accentColor: '#A855F7',
    desc: '瓦坎达振金纹路吸能过载 → 蓄势释放全屏紫银振金冲击波 → 三道振金豹爪裂痕消散'
  },
  flash_helm: {
    hatId: 'flash_helm',
    name: '神速力绕屏闪电',
    nameEn: 'Speed Force Blitz',
    icon: '⚡',
    durationMs: 3600,
    accentColor: '#FACC15',
    desc: '神速力金电震颤充能 → 化作高速金色闪电残影绕屏疾驰折跃 → 音爆金电冲击消散'
  },
  superman_cape: {
    hatId: 'superman_cape',
    name: '氪星热视线',
    nameEn: 'Kryptonian Heat Vision',
    icon: '🔴',
    durationMs: 3400,
    accentColor: '#EF4444',
    desc: '屏幕惊现爬行小强 → 超人右转头双眼聚能 → 射出双道热视线精准灼烧化灰冒烟'
  },
  green_lantern_mask: {
    hatId: 'green_lantern_mask',
    name: '翡翠灯戒具象',
    nameEn: 'Emerald Construct',
    icon: '💚',
    durationMs: 3600,
    accentColor: '#22C55E',
    desc: '翡翠灯戒意志蓄能 → 投影绿色硬光束至屏幕中心 → 具象出巨型翡翠能量重拳轰击全屏'
  },
  batman_cowl: {
    hatId: 'batman_cowl',
    name: '哥谭蝙蝠信号',
    nameEn: 'Bat-Signal & Batarangs',
    icon: '🦇',
    durationMs: 3600,
    accentColor: '#EAB308',
    desc: '暗夜探照灯投射哥谭蝙蝠信号 → 甩出成群高速旋转金属蝙蝠镖破夜掠过全屏'
  },
  deadpool_mask: {
    hatId: 'deadpool_mask',
    name: '双刀乱斩 · 第四面墙',
    nameEn: 'Katana Blitz',
    icon: '⚔️',
    durationMs: 3600,
    accentColor: '#EF4444',
    desc: '背后抽出双武士刀 → 全屏四连疾风交叉剑气乱斩 → 打破第四面墙弹出美漫气泡特效'
  },
  luffy_strawhat: {
    hatId: 'luffy_strawhat',
    name: '橡胶机关枪',
    nameEn: 'Gomu Gomu Gatling',
    icon: '👊',
    durationMs: 3600,
    accentColor: '#F43F5E',
    desc: '二档蒸汽热气腾起 → 狂风暴雨般挥出残影橡胶拳雨连打 → 终结三档巨拳重击全屏'
  },
  loki_horns: {
    hatId: 'loki_horns',
    name: '翡翠幻象 · 权杖冲击',
    nameEn: 'Asgardian Illusions',
    icon: '🦌',
    durationMs: 3600,
    accentColor: '#10B981',
    desc: '翡翠幻雾分化鎏金幻象分身 → 宇宙魔方权杖射出心灵蓝光束 → 幻象碎裂化作翡翠流光消散'
  },
  wonder_woman_tiara: {
    hatId: 'wonder_woman_tiara',
    name: '守护银镯冲击波',
    nameEn: 'Divine Bracelets Blast',
    icon: '🌟',
    durationMs: 3600,
    accentColor: '#FACC15',
    desc: '双臂交叉撞击守护银镯 → 爆发金白神力冲击波横扫全屏 → 真言套索金光盘旋消散'
  }
}

export type NomiFaceChangeStyle = 'head_whip' | 'fan_swipe' | 'blink_morph' | 'transform_snap'

export interface NomiFaceChangeTransition {
  fromExpression: NomiAvatarExpressionId
  toExpression: NomiAvatarExpressionId
  /** 0 ~ 1 归一化变脸进度 */
  progress: number
  style: NomiFaceChangeStyle
  /** 动作左右方向：1 或 -1 */
  direction?: 1 | -1
}

export interface NomiFaceChangeStyleMeta {
  id: NomiFaceChangeStyle
  name: string
  icon: string
  desc: string
}

export const NOMI_FACE_CHANGE_STYLES: NomiFaceChangeStyleMeta[] = [
  { id: 'head_whip', name: '甩头瞬变', icon: '🌪️', desc: '云台急转甩头 + 残影换脸' },
  { id: 'fan_swipe', name: '挥扇变脸', icon: '🪭', desc: '流光折扇掩面一扫瞬间换脸' },
  { id: 'blink_morph', name: '眨眼Q弹', icon: '😉', desc: '蓄力压扁闭眼 + 弹性回弹睁眼' },
  {
    id: 'transform_snap',
    name: '机甲变形',
    icon: '⚙️',
    desc: '赛博坦机械百叶窗咬合闭合 + 火种电弧弹开变身'
  }
]

export const NOMI_CELEBRATE_DURATION_MS = 2400

export function getNomiExpressionDurationMs(expression: NomiAvatarExpressionId): number | null {
  if (expression === 'celebrate_sparkle') {
    return NOMI_CELEBRATE_DURATION_MS
  }
  return null
}

export const NOMI_EXPRESSIONS: NomiExpressionMeta[] = [
  // 🌟 快乐与礼赞
  {
    id: 'jubilation',
    name: '欢欣雀跃',
    nameEn: 'Jubilation',
    category: 'joy',
    icon: '🙌',
    desc: '月牙微笑眼 + 扬起双手欢呼庆祝'
  },
  {
    id: 'ok_gesture',
    name: '好的/收到',
    nameEn: 'OK Gesture',
    category: 'joy',
    icon: '👌',
    desc: '官方量产车机招牌表情：月牙笑眼 + 软萌白手 OK 手势'
  },
  {
    id: 'proud',
    name: '自豪点赞',
    nameEn: 'Proud',
    category: 'joy',
    icon: '👍',
    desc: '月牙笑眼 + 双手竖起大拇指'
  },
  {
    id: 'gratitude',
    name: '感恩合十',
    nameEn: 'Gratitude',
    category: 'joy',
    icon: '🙏',
    desc: '月牙笑眼 + 双手虔诚合十致谢'
  },
  {
    id: 'triumph',
    name: '凯旋之冠',
    nameEn: 'Triumph',
    category: 'joy',
    icon: '👑',
    desc: '单眼眨眼 + 迷你小皇冠 + 竖起大拇指'
  },
  {
    id: 'admiration',
    name: '崇敬捧脸',
    nameEn: 'Admiration',
    category: 'joy',
    icon: '✨',
    desc: '双眼笑意盈盈 + 双手捧在脸庞崇敬仰望'
  },
  {
    id: 'pleased',
    name: '心满意足',
    nameEn: 'Pleased',
    category: 'joy',
    icon: '😊',
    desc: '温润圆润的双眼，流露由衷的舒心'
  },
  {
    id: 'amused',
    name: '喜笑颜开',
    nameEn: 'Amused',
    category: 'joy',
    icon: '😆',
    desc: '带点调皮的弧形弯眼，充满幽默感'
  },
  {
    id: 'excitement',
    name: '兴奋雀跃',
    nameEn: 'Excitement',
    category: 'joy',
    icon: '⚡',
    desc: '明亮饱满的双瞳，对新旅程充满期待'
  },
  {
    id: 'celebrate_sparkle',
    name: '轻盈礼花',
    nameEn: 'Celebrate Sparkle',
    category: 'joy',
    icon: '🎉',
    desc: '弯月笑眼搭配轻盈星芒彩带，单次 2.4s 庆祝 PR 合并或 Checks 全绿'
  },

  // ☕ 惬意与休眠
  {
    id: 'relaxed',
    name: '惬意度假',
    nameEn: 'Relaxed',
    category: 'relax',
    icon: '🕶️',
    desc: '戴上复古圆框墨镜 + 头顶飘散清爽小星光'
  },
  {
    id: 'shy',
    name: '害羞捂脸',
    nameEn: 'Shy',
    category: 'relax',
    icon: '🙈',
    desc: '双颊微微粉红晕染 + 小手轻轻遮挡羞涩双眸'
  },
  {
    id: 'acceptance',
    name: '坦然欣诺',
    nameEn: 'Acceptance',
    category: 'relax',
    icon: '😌',
    desc: '温柔向下的安详弧线，让人瞬间平静下来'
  },
  {
    id: 'sleeping',
    name: '香甜沉睡',
    nameEn: 'Sleeping',
    category: 'relax',
    icon: '💤',
    desc: '闭目养神 + 慢悠悠向上漂浮的 Zzz 气泡'
  },
  {
    id: 'sleepy',
    name: '打哈欠困倦',
    nameEn: 'Sleepy',
    category: 'relax',
    icon: '🥱',
    desc: '半耷拉的沉重眼睑，快要睡着的呆萌模样'
  },
  {
    id: 'tired',
    name: '电量不足',
    nameEn: 'Tired',
    category: 'relax',
    icon: '🔋',
    desc: '斜向下的疲惫小眼神，快带它去换电吧'
  },

  // 💡 思考与探索
  {
    id: 'dreamy',
    name: '托腮遐想',
    nameEn: 'Dreamy',
    category: 'think',
    icon: '🤔',
    desc: '小手轻托脸颊 + 眼神俏皮地望向右上方'
  },
  {
    id: 'doubt',
    name: '疑惑挑眉',
    nameEn: 'Doubt',
    category: 'think',
    icon: '🧐',
    desc: '左眼眯成一横线 + 右眼睁得圆溜溜 + 微微歪头'
  },
  {
    id: 'concerned',
    name: '关切思索',
    nameEn: 'Concerned',
    category: 'think',
    icon: '☝️',
    desc: '食指轻抵脸颊沉思，专注倾听车主指令'
  },
  {
    id: 'concentration',
    name: '全神贯注',
    nameEn: 'Concentration',
    category: 'think',
    icon: '🎯',
    desc: '垂直胶囊双眸凝聚中央，主智能体正在决策'
  },
  {
    id: 'interest',
    name: '好奇打量',
    nameEn: 'Interest',
    category: 'think',
    icon: '👀',
    desc: '两颗小瞳孔略微聚拢，对周围环境充满兴趣'
  },
  {
    id: 'desire',
    name: '心生向往',
    nameEn: 'Desire',
    category: 'think',
    icon: '🌟',
    desc: '纯真清澈地仰望着星空与远方'
  },
  {
    id: 'attraction',
    name: '目光吸引',
    nameEn: 'Attraction',
    category: 'think',
    icon: '🧲',
    desc: '平行倾斜的萌系双眸，被你的一举一动吸引'
  },
  {
    id: 'surprise',
    name: '意外惊喜',
    nameEn: 'Surprise',
    category: 'think',
    icon: '😲',
    desc: '惊讶地睁大双眼，发现座舱新彩蛋'
  },
  {
    id: 'astonishment',
    name: '目瞪口呆',
    nameEn: 'Astonishment',
    category: 'think',
    icon: '🤯',
    desc: '超级大圆眼！被震撼的智驾科技惊呆了'
  },
  {
    id: 'complicity',
    name: '心领神会',
    nameEn: 'Complicity',
    category: 'think',
    icon: '😉',
    desc: '九年底蕴的心照不宣，一句话就全明白'
  },
  {
    id: 'impressed',
    name: '刮目相看',
    nameEn: 'Impressed',
    category: 'think',
    icon: '👏',
    desc: '深邃真诚的目光，由衷佩服车主的精彩操作'
  },
  {
    id: 'raise_hand',
    name: '举手期盼',
    nameEn: 'Raise Hand',
    category: 'think',
    icon: '🙋',
    desc: '圆润明亮的双眸满怀期待地仰望，同时举起小手示意，等待主人确认'
  },
  {
    id: 'wipe_sweat',
    name: '擦汗窘迫',
    nameEn: 'Wipe Sweat',
    category: 'think',
    icon: '😅',
    desc: '八字窘迫眼搭配滑落汗滴与擦汗小手，提示任务出错'
  },

  // 🎵 官方音乐季 / 乐队与交响乐团 (Music & Band Edition)
  // === 1. 🎸 弦乐家族 (Strings - 8款) ===
  {
    id: 'music_guitar_acoustic',
    name: '沉醉木吉他',
    nameEn: 'Acoustic Guitar (Serene)',
    category: 'music',
    musicGroup: 'strings',
    icon: '🎸',
    desc: '沉醉闭目眼 + 民谣木吉他横抱弹唱'
  },
  {
    id: 'music_guitar_joy',
    name: '欢快吉他',
    nameEn: 'Acoustic Guitar (Joy)',
    category: 'music',
    musicGroup: 'strings',
    icon: '🎶',
    desc: '经典月牙笑眼 + 木吉他弹奏 + 飘浮彩色音符'
  },
  {
    id: 'music_guitar_deep',
    name: '民谣吉他弹唱',
    nameEn: 'Folk Guitar (Deep)',
    category: 'music',
    musicGroup: 'strings',
    icon: '✨',
    desc: '安详闭目沉醉 + 木吉他 + 底部极光星尘音波'
  },
  {
    id: 'music_electric_guitar',
    name: '电吉他 Solo',
    nameEn: 'Electric Guitar Solo',
    category: 'music',
    musicGroup: 'strings',
    icon: '⚡',
    desc: '月牙笑眼 + 双切角电吉他斜挎弹奏 + 闪电音芒'
  },
  {
    id: 'music_rock_star',
    name: '摇滚之星',
    nameEn: 'Rock Star',
    category: 'music',
    musicGroup: 'strings',
    icon: '⭐',
    desc: '月牙笑眼 + 经典星形极速电吉他 + 双重闪电'
  },
  {
    id: 'music_violin_joy',
    name: '欢快小提琴',
    nameEn: 'Violin (Joy)',
    category: 'music',
    musicGroup: 'strings',
    icon: '🎻',
    desc: '月牙笑眼 + 经典小提琴与倾斜琴弓拉奏'
  },
  {
    id: 'music_violin_deep',
    name: '深情小提琴',
    nameEn: 'Violin (Deep)',
    category: 'music',
    musicGroup: 'strings',
    icon: '🌌',
    desc: '沉醉闭目眼 + 小提琴与琴弓 + 极光蓝色星尘'
  },
  {
    id: 'music_violin_serene',
    name: '悠扬小提琴',
    nameEn: 'Violin (Serene)',
    category: 'music',
    musicGroup: 'strings',
    icon: '🎼',
    desc: '安详闭目眼 + 纯净小提琴悠扬拉奏'
  },
  {
    id: 'music_cello',
    name: '悠扬大提琴',
    nameEn: 'Cello Solo',
    category: 'music',
    musicGroup: 'strings',
    icon: '🎻',
    desc: '月牙笑眼 + 斜抱大提琴与沉稳琴弓演奏'
  },

  // === 2. 🎹 打击与键盘 (Percussion & Keys - 5款) ===
  {
    id: 'music_snare_drum',
    name: '俏皮敲军鼓',
    nameEn: 'Snare Drum',
    category: 'music',
    musicGroup: 'percussion',
    icon: '🥁',
    desc: '笑眼挑眉 + 鼓棒轻敲小军鼓 + 飘荡音符'
  },
  {
    id: 'music_keyboard',
    name: '电子琴弹奏',
    nameEn: 'Keyboard / Piano',
    category: 'music',
    musicGroup: 'percussion',
    icon: '🎹',
    desc: '月牙笑眼 + 双手轻按黑白键盘演奏'
  },
  {
    id: 'music_maracas',
    name: '节奏双沙锤',
    nameEn: 'Maracas Shake',
    category: 'music',
    musicGroup: 'percussion',
    icon: '🪇',
    desc: '月牙笑眼 + 双手握沙锤欢快摇奏'
  },
  {
    id: 'music_tambourine',
    name: '手摇铃鼓',
    nameEn: 'Tambourine',
    category: 'music',
    musicGroup: 'percussion',
    icon: '🔔',
    desc: '月牙笑眼 + 单手举铃鼓敲击 + 双色跳跃音符'
  },
  {
    id: 'music_dj_dual',
    name: '双手 DJ 搓盘',
    nameEn: 'Dual-Hand DJ Scratch',
    category: 'music',
    musicGroup: 'percussion',
    icon: '🎛️',
    desc: '月牙笑眼 + 双手在黑胶两侧搓盘 + 动感跳跃音符'
  },

  // === 3. 🎷 管乐与主唱 (Winds & Vocal - 8款) ===
  {
    id: 'music_saxophone_joy',
    name: '欢快萨克斯',
    nameEn: 'Saxophone (Joy)',
    category: 'music',
    musicGroup: 'winds',
    icon: '🎷',
    desc: '月牙笑眼 + 爵士萨克斯风吹奏'
  },
  {
    id: 'music_saxophone_deep',
    name: '深情萨克斯',
    nameEn: 'Saxophone (Deep)',
    category: 'music',
    musicGroup: 'winds',
    icon: '🌙',
    desc: '沉醉闭目眼 + 萨克斯风吹奏 + 蓝色星尘音波'
  },
  {
    id: 'music_vocal_joy',
    name: '欢快领唱',
    nameEn: 'Vocal (Joy)',
    category: 'music',
    musicGroup: 'winds',
    icon: '🎙️',
    desc: '月牙笑眼 + 单手握复古麦克风热情领唱'
  },
  {
    id: 'music_vocal_deep',
    name: '深情主唱',
    nameEn: 'Vocal (Deep)',
    category: 'music',
    musicGroup: 'winds',
    icon: '🎤',
    desc: '沉醉闭目眼 + 手握麦克风 + 蓝色星尘音波'
  },
  {
    id: 'music_vocal_serene',
    name: '闭目清唱',
    nameEn: 'Vocal (Serene)',
    category: 'music',
    musicGroup: 'winds',
    icon: '🎵',
    desc: '安详闭目沉醉 + 纯净握麦克风清唱'
  },
  {
    id: 'music_conductor',
    name: '乐队指挥家',
    nameEn: 'Orchestra Conductor',
    category: 'music',
    musicGroup: 'winds',
    icon: '🪄',
    desc: '月牙笑眼 + 右手轻挥指挥棒 + 优雅领结 + 红色音符'
  },

  // === 4. 🎧 电音与舞台 (Electronic & Stage - 6款) ===
  {
    id: 'music_dj_single',
    name: '单手 DJ 打碟',
    nameEn: 'Single DJ Scratch',
    category: 'music',
    musicGroup: 'stage',
    icon: '💿',
    desc: '月牙笑眼 + 单手按黑胶唱盘 + 闪电音芒'
  },
  {
    id: 'music_lightsticks',
    name: '双色应援棒',
    nameEn: 'Lightsticks Sway',
    category: 'music',
    musicGroup: 'stage',
    icon: '🪄',
    desc: '月牙笑眼 + 双手挥舞红蓝双色荧光棒'
  },
  {
    id: 'music_nio_speaker',
    name: 'NIO 车载音响',
    nameEn: 'NIO Boombox Speaker',
    category: 'music',
    musicGroup: 'stage',
    icon: '📻',
    desc: '月牙笑眼 + NIO 经典音响 + 动态跳跃均衡器频谱柱'
  },
  {
    id: 'music_radio',
    name: '复古收音机',
    nameEn: 'Retro Radio',
    category: 'music',
    musicGroup: 'stage',
    icon: '📻',
    desc: '月牙笑眼 + 手提天线收音机 + 播放音波星光'
  },
  {
    id: 'music_dancing_notes',
    name: '沉醉律动音符',
    nameEn: 'Dancing Music Notes',
    category: 'music',
    musicGroup: 'stage',
    icon: '🎶',
    desc: '月牙笑眼 + 红色与天青色多重跳跃音符 ♪ ♫'
  },
  {
    id: 'music_confetti',
    name: '派对音浪礼花',
    nameEn: 'Stage Confetti',
    category: 'music',
    musicGroup: 'stage',
    icon: '🎉',
    desc: '月牙笑眼 + 舞台金字塔喷射礼花星光'
  },
  {
    id: 'music_peace_v',
    name: '胜利电音 V',
    nameEn: 'Peace & Beats',
    category: 'music',
    musicGroup: 'stage',
    icon: '✌️',
    desc: '空心胶囊眼 + 软萌剪刀手 ✌️ + 金色璀璨星芒'
  }
]

export const NOMI_HATS: NomiHatMeta[] = [
  {
    id: 'libin',
    name: '斌哥 · 蔚来换电',
    nameEn: 'William Li NIO Power',
    category: 'classic',
    icon: '🔋',
    desc: '高顶蔚来蓝官方地平线徽标帽 + 卫衣立领 + 左下角发光满电换电电池包'
  },
  {
    id: 'zhuge_liang',
    name: '诸葛亮 · 卧龙羽扇',
    nameEn: 'Zhuge Liang Feather Fan',
    category: 'guofeng',
    icon: '🪶',
    desc: '94版经典灰蓝高耸七瓣百褶诸葛巾 + 两侧螺旋卷耳与圆润宽帽箍 + 加大号摇曳白鹅毛羽扇'
  },
  {
    id: 'guanyu',
    name: '关羽 · 武圣青龙',
    nameEn: 'Guan Yu Martial Saint',
    category: 'guofeng',
    icon: '🐉',
    desc: '经典双层墨绿夫子巾软帽 + 朱红蝴蝶结与圆金框翡翠额珠 + 八字长髭美髯 + 弯月双钩青龙偃月刀'
  },
  {
    id: 'lvbu',
    name: '吕布 · 魔神无双',
    nameEn: 'Lu Bu Demon Halberd',
    category: 'guofeng',
    icon: '🔱',
    desc: '紫金束发战冠 + 双叉长雉翎羽 + 暗紫绯红战袍 + 雕金月牙方天画戟'
  },
  {
    id: 'none',
    name: '极简原装',
    nameEn: 'Pure Original',
    category: 'classic',
    icon: '⚪',
    desc: '无配饰，还原极简纯粹的圆形 AMOLED 屏幕美学'
  },
  {
    id: 'sprout',
    name: '治愈小豆芽',
    nameEn: 'Lucky Sprout',
    category: 'classic',
    icon: '🌱',
    desc: '蔚来车主社区最风靡的硅胶头顶双叶小绿芽，随风摇曳'
  },
  {
    id: 'detective',
    name: '名侦探福尔摩斯',
    nameEn: 'Sherlock Holmes',
    category: 'career',
    icon: '🔍',
    desc: '英伦千鸟格猎鹿帽 + 发光侦探放大镜'
  },
  {
    id: 'santa',
    name: '欢乐圣诞帽',
    nameEn: 'Santa Hat',
    category: 'classic',
    icon: '🎅',
    desc: '经典红白毛绒斜垂圣诞帽 + 摇曳雪白绒球'
  },
  {
    id: 'beanie',
    name: 'NIO Day 暖冬帽',
    nameEn: 'Winter Beanie',
    category: 'classic',
    icon: '🧶',
    desc: '红色毛线织花暖冬帽 + 软糯蓬松白绒球'
  },
  {
    id: 'neko',
    name: '赛博萌猫耳',
    nameEn: 'Cyber Neko',
    category: 'fantasy',
    icon: '🐱',
    desc: '贴合头型的软萌猫耳发箍 + 樱花粉内耳微光'
  },
  {
    id: 'beret',
    name: '法式星光贝雷帽',
    nameEn: 'Artist Beret',
    category: 'classic',
    icon: '🎨',
    desc: '复古酒红绒面斜戴贝雷帽 + 鎏金星芒徽章'
  },
  {
    id: 'zhuangyuan',
    name: '明制状元新郎帽',
    nameEn: 'Zhuangyuan Groom',
    category: 'guofeng',
    icon: '🏮',
    desc: '大红鎏金明制双阶状元官帽 + 灵动颤翅 + 宫花红流苏'
  },
  {
    id: 'bainiangzi',
    name: '白娘子仙气发髻',
    nameEn: 'Lady White Snake',
    category: 'guofeng',
    icon: '🤍',
    desc: '经典对称双环飞仙云髻 + 飘逸白纱头纱 + 白玉莲花步摇'
  },
  {
    id: 'doraemon_copter',
    name: '哆啦A梦 · 竹蜻蜓',
    nameEn: 'Doraemon Take-copter',
    category: 'fantasy',
    icon: '🚁',
    desc: '经典天蓝黑线全包机器猫头套 + 纯白内颊边与左右三根黑色猫胡须 + 底缘鲜红项圈金色大铃铛 + 头顶高速旋转竹蜻蜓'
  },
  {
    id: 'veiled_goddess',
    name: '蒙面女神白纱',
    nameEn: 'Veiled Goddess',
    category: 'guofeng',
    icon: '🎐',
    desc: '双眸之下轻盈蒙覆的半透明仙气白纱面纱，随微风柔美轻荡'
  },
  {
    id: 'tiger',
    name: '福气小老虎帽',
    nameEn: 'Lucky Tiger Hat',
    category: 'guofeng',
    icon: '🐯',
    desc: '软萌毛绒国风虎头帽 + 额心「王」字纹 + 虎耳红绳与摇摆小虎尾'
  },
  {
    id: 'officer_cap',
    name: '港警 PTU 蓝帽子',
    nameEn: 'HK PTU Beret',
    category: 'career',
    icon: '👮',
    desc: '经典斜戴藏青蓝港警机动部队贝雷帽 + 黑色皮边 + 亮银盾形警徽'
  },
  {
    id: 'nezha',
    name: '哪吒双丸子混天绫',
    nameEn: 'Nezha Twin Buns',
    category: 'guofeng',
    icon: '🔥',
    desc: '经典红丝带双丸子头 + 眉心炽焰印 + 翻飞混天绫与脚踏风火轮'
  },
  {
    id: 'jigong',
    name: '活佛济公破僧帽',
    nameEn: 'Ji Gong Monk Hat',
    category: 'guofeng',
    icon: '🪭',
    desc: '斜戴做旧青灰破僧帽 + 趣味布补丁与红底金字「佛」印 + 轻摇破蒲扇'
  },
  {
    id: 'yuchengdong',
    name: '嘴知了 · 遥遥领先',
    nameEn: 'Cicada Meme',
    category: 'classic',
    icon: '📢',
    desc: '头顶趴着一只戴方框眼镜与小背头的震翅大嘴知了，不停向外冒出金色声波'
  },
  {
    id: 'leibusi',
    name: '雷布斯 · 米兔雷锋帽',
    nameEn: 'Lei Busi Mitu',
    category: 'classic',
    icon: '🏎️',
    desc: '经典毛绒雷锋帽 + 头顶系红领巾白米兔 + 细黑框眼镜'
  },
  {
    id: 'trump',
    name: '懂王 · 招牌金发',
    nameEn: 'Golden Comb-Over',
    category: 'classic',
    icon: '👌',
    desc: '多层精雕蓬松金色大背头 + 精工丝绸温莎结红领带与金色领带夹'
  },
  {
    id: 'musk',
    name: '马斯克 · 特斯拉星舰',
    nameEn: 'Musk Tesla & Starship',
    category: 'classic',
    icon: '🚀',
    desc: '经典黑色「特斯拉 T 标」棒球帽 + 左侧喷火不锈钢星舰 + 右侧红色火星轨道环'
  },
  {
    id: 'jensen_huang',
    name: '老黄 · 黑皮衣显卡',
    nameEn: 'Jensen Huang Leather',
    category: 'classic',
    icon: '💚',
    desc: '经典三七分银发 + 黑眉半框眼镜 + 黑皮衣拉链领 + 左下角高细节公版显卡'
  },
  {
    id: 'bamboo_hat',
    name: '江湖侠客竹斗笠',
    nameEn: 'Wuxia Bamboo Hat',
    category: 'guofeng',
    icon: '🎋',
    desc: '飞檐压眉竹斗笠 + 玄墨侠客披风与斜背青霜古剑 + 交领劲装与飘逸红剑穗'
  },
  {
    id: 'caishen',
    name: '喜庆财神招财帽',
    nameEn: 'God of Wealth Hat',
    category: 'guofeng',
    icon: '🧧',
    desc: '大红鎏金上翘如意财神帽 + 帽顶发光大金元宝 + 摇摆金铜钱穗'
  },
  {
    id: 'bamboo_copter',
    name: '旋转竹蜻蜓',
    nameEn: 'Bamboo Copter',
    category: 'fantasy',
    icon: '🚁',
    desc: '经典明黄头顶吸盘竹蜻蜓 + 高速旋转 3D 桨叶残影与起飞气流'
  },
  {
    id: 'rubber_duck',
    name: '头顶趴趴小黄鸭',
    nameEn: 'Headtop Duck',
    category: 'fantasy',
    icon: '🐤',
    desc: '圆滚滚呆萌车载趴头小黄鸭 + Q 弹呼吸 + 自然眨眼与小翅膀'
  },
  {
    id: 'cyber_devil',
    name: '赛博小恶魔套装',
    nameEn: 'Cyber Devil',
    category: 'fantasy',
    icon: '😈',
    desc: '微光暗红小恶魔双角 + 轻扇小蝙蝠翼 + 摇摆桃心尖恶魔尾'
  },
  {
    id: 'wizard',
    name: '星空魔法师帽',
    nameEn: 'Starry Wizard Hat',
    category: 'fantasy',
    icon: '🧙',
    desc: '深紫丝绒弯尖魔法师帽 + 金色弯月星辰 + 绕帽尖公转魔法金星'
  },
  {
    id: 'flame_grimoire',
    name: '炎灵魔导 · 烈焰魔典',
    nameEn: 'Flame Grimoire Mage',
    category: 'fantasy',
    icon: '🔥',
    desc: '金丝细冠托起五枚跃动火舌炎晶 + 琥珀火心宝石 + 身侧悬浮翻页的绯红烈焰魔典 + 环绕公转小火种'
  },
  {
    id: 'angela',
    name: '安琪拉 · 炽热光辉',
    nameEn: 'Angela · Blazing Brilliance',
    category: 'hero',
    icon: '🔥',
    desc: '樱花粉至烈焰橙黄渐变双马尾 + 黑色恶魔翼发饰 + 细框小眼镜 + 粉黑哥特领结 + 三只暗黑恶魔眼火球 + 暗银十字恶魔眼魔法大典'
  },
  {
    id: 'luban7',
    name: '鲁班七号 · 智商二百五',
    nameEn: 'Luban No.7',
    category: 'hero',
    icon: '🦈',
    desc: '机械木偶圆耳 + 红黄工装护目镜帽 + 弹簧呆毛天线 + 迷你小书包背带 + 身侧悬浮机关枪与小河豚手雷；三技能全屏轰炸'
  },
  {
    id: 'houyi',
    name: '后羿 · 半神之弓',
    nameEn: 'Hou Yi · Sun God Bow',
    category: 'hero',
    icon: '🏹',
    desc: '鎏金日轮太阳神冠 + 银白侧发鬓角 + 红金神谕披肩领 + 悬浮逐日圣金长弓与蓄能日炎光箭；三技能射日神鸟'
  },
  {
    id: 'diaochan',
    name: '貂蝉 · 绝世舞姬',
    nameEn: 'Diao Chan · Lotus Dancer',
    category: 'hero',
    icon: '🪷',
    desc: '紫粉渐变双环仙髻 + 金莲步摇发簪 + 额心花钿 + 粉紫水袖飘带 + 环绕盛放莲花；三技能绽·风华莲阵'
  },
  {
    id: 'apollo_eva',
    name: '阿波罗 · 金面罩宇航员',
    nameEn: 'Apollo EVA Astronaut',
    category: 'fantasy',
    icon: '🧑‍🚀',
    desc: '纯白航天硬壳头盔 + 流金防眩遮阳面罩（地球倒影）+ NASA通信天线 + 气密红蓝颈环 + 失重微型登月舱'
  },
  {
    id: 'voyager_1',
    name: '旅行者 1 号 · 暗淡蓝点',
    nameEn: 'Voyager 1 · Pale Blue Dot',
    category: 'fantasy',
    icon: '🛰️',
    desc: '3.7米纯白抛物面高增益天线碟 + 深空光学扫描镜组 + RTG核电池三脚支架 + 身侧悬浮旅行者镀金唱片'
  },
  {
    id: 'pirate',
    name: '海盗船长帽',
    nameEn: 'Pirate Captain',
    category: 'career',
    icon: '🏴‍☠️',
    desc: '黑金翻沿船长帽 + 骷髅徽章 + 绯红头巾羽翎与酷帅独眼眼罩'
  },
  {
    id: 'angel_halo',
    name: '悬浮天使光环',
    nameEn: 'Cyber Angel Halo',
    category: 'fantasy',
    icon: '👼',
    desc: '头顶悬空漂浮的流金天使光环 + 流转星芒 + 头后轻扇纯白小羽翼'
  },
  {
    id: 'chef',
    name: '米其林主厨帽',
    nameEn: 'Michelin Chef Toque',
    category: 'career',
    icon: '👨‍🍳',
    desc: '高耸蓬松的雪白褶皱主厨高帽 + 红星徽章 + 袅袅升腾的美味热气'
  },
  {
    id: 'pilot',
    name: '蓝天机长制服帽',
    nameEn: 'Airline Captain Cap',
    category: 'career',
    icon: '✈️',
    desc: '挺括藏青航空大檐帽 + 亮黑漆皮檐 + 金色双绞绳与展翅机长徽章'
  },
  {
    id: 'doctor',
    name: '仁心医生额镜帽',
    nameEn: 'Doctor Head Mirror',
    category: 'career',
    icon: '🩺',
    desc: '挺括纯白红十字医护帽 + 复古银色头带与流光反光额镜'
  },
  {
    id: 'straw_hat',
    name: '航海王红带草帽',
    nameEn: 'Grand Line Straw Hat',
    category: 'fantasy',
    icon: '👒',
    desc: '动漫经典暖金编织大草帽 + 标志性炽红宽缎带 + 随风微晃帽绳'
  },
  {
    id: 'cowboy',
    name: '西部警长牛仔帽',
    nameEn: 'Sheriff Cowboy Hat',
    category: 'career',
    icon: '🤠',
    desc: '复古栗棕翻卷阔檐牛仔帽 + 编织牛皮带 + 闪耀金色西部警长星徽'
  },
  {
    id: 'gege',
    name: '清宫格格旗头',
    nameEn: 'Imperial Princess Crown',
    category: 'guofeng',
    icon: '🌺',
    desc: '古装剧经典玄黑大拉翅旗头 + 盛放粉嫩宫花珠钗 + 双侧飘逸红流苏'
  },
  {
    id: 'barrister',
    name: '英国大律师假发',
    nameEn: 'British Barrister Wig',
    category: 'career',
    icon: '⚖️',
    desc: '英伦律政经典象牙白马尾卷发假发 + 两侧阶梯圆卷 + 黑丝结小辫尾'
  },
  {
    id: 'kippah',
    name: '犹太经典小白帽',
    nameEn: 'Classic White Kippah',
    category: 'classic',
    icon: '✡️',
    desc: '贴合头顶的纯白钩织圆顶小圆帽 + 宝蓝银丝刺绣滚边与大卫之星'
  },
  {
    id: 'baseball_cap',
    name: '潮流街头棒球帽',
    nameEn: 'Street Baseball Cap',
    category: 'classic',
    icon: '🧢',
    desc: '经典学院蓝六片立体棒球帽 + 酷帅斜伸弯帽檐 + 帽冠正前雪白立体刺绣蔚来 NIO Logo'
  },
  {
    id: 'bucket_hat',
    name: '日系潮流渔夫帽',
    nameEn: 'Outdoor Bucket Hat',
    category: 'classic',
    icon: '🪣',
    desc: '奶油卡其微垂软檐渔夫帽 + 多圈同心车缝线 + 复古森系织带小标'
  },
  {
    id: 'graduation',
    name: '荣誉毕业学士帽',
    nameEn: 'Graduation Cap',
    category: 'career',
    icon: '🎓',
    desc: '棱角分明的经典玄黑菱形学士方帽 + 鎏金顶扣与随风摇曳金穗流苏'
  },
  {
    id: 'doctoral',
    name: '荣耀博士丝绒帽',
    nameEn: 'Doctoral Velvet Tam',
    category: 'career',
    icon: '📜',
    desc: '经典酒红褶皱丝绒八角博士软帽 + 黑金学位箍边 + 标志性红金博士大流苏'
  },
  {
    id: 'saudi_prince',
    name: '迪拜王子白头巾',
    nameEn: 'Dubai Prince Ghutra',
    category: 'classic',
    icon: '🕌',
    desc: '经典挺括纯白阿拉伯长头巾（Ghutra）+ 粗厚哑光纯黑双圈 Agal 头箍 + 优雅垂坠褶皱披巾'
  },
  {
    id: 'tan_beret',
    name: '特种兵沙色贝雷帽',
    nameEn: 'Desert Tan Beret',
    category: 'career',
    icon: '🪖',
    desc: '经典沙漠卡其毛呢军用贝雷帽 + 右挺左垂立体斜折 + 油亮黑皮缝线帽边'
  },
  {
    id: 'newsboy',
    name: '复古英伦报童帽',
    nameEn: 'Vintage Newsboy Cap',
    category: 'classic',
    icon: '🗞️',
    desc: '浴血黑帮经典煤灰粗花呢八片蓬松帽冠 + 帽顶圆扣 + 挺括短弧鸭舌帽檐'
  },
  {
    id: 'captain',
    name: '远洋白顶船长帽',
    nameEn: 'Sea Captain Cap',
    category: 'career',
    icon: '⚓',
    desc: '经典挺括雪白远洋船长大檐帽 + 深海蓝金绞绳帽墙 + 金色船锚月桂徽章'
  },
  {
    id: 'hiphop',
    name: '街头嘻哈平檐帽',
    nameEn: 'Hip-Hop Snapback',
    category: 'classic',
    icon: '🎤',
    desc: '水泥灰高挺帽冠 + 碳黑平檐与冰薄荷青底檐 + 蔚来 NIO 立体刺绣标与镭射银圆贴纸'
  },
  {
    id: 'panama',
    name: '绅士巴拿马帽',
    nameEn: 'Montecristi Panama',
    category: 'classic',
    icon: '🎩',
    desc: '象牙米白精编捏顶礼帽 + 前压后翘优雅弧檐 + 经典玄黑罗纹缎带结'
  },
  {
    id: 'mini_drone',
    name: '伴飞迷你无人机',
    nameEn: 'Companion Drone',
    category: 'fantasy',
    icon: '🛸',
    desc: '斜上方悬浮双旋翼迷你无人机 + 高速残影桨叶 + 同色系发光小眼随行伴飞'
  },
  {
    id: 'orbit_ring',
    name: '行星轨道光环',
    nameEn: 'Orbital Halo Ring',
    category: 'fantasy',
    icon: '🪐',
    desc: '轻透土星式多重薄纱环带 + 卡西尼环缝（前后球壳真实遮挡）+ 微光牧羊卫星'
  },
  {
    id: 'bowtie',
    name: '绅士礼服领结',
    nameEn: 'Tuxedo Bowtie',
    category: 'classic',
    icon: '🤵',
    desc: '经典黑领结燕尾服造型：硬挺纯白翼领片 + 手工双层玄黑真丝缎面蝴蝶结'
  },
  {
    id: 'winter_scarf',
    name: '暖冬针织围巾',
    nameEn: 'Cozy Winter Scarf',
    category: 'classic',
    icon: '🧣',
    desc: '围绕球体下缘的暖红罗纹针织围巾 + 奶油撞色条纹 + 随风轻摆流苏围巾尾'
  },
  {
    id: 'bumblebee_helm',
    name: '大黄蜂 · 机械双角盔',
    nameEn: 'Bumblebee Mecha Helm',
    category: 'mecha',
    icon: '🤖',
    desc: '赛博坦明黄分层机甲头盔 + 斜切机械双角耳甲 + 专属多瓣冰蓝光学圆眼'
  },
  {
    id: 'optimus_crest',
    name: '擎天柱 · 领袖战盔',
    nameEn: 'Optimus Commander Helm',
    category: 'mecha',
    icon: '🛡️',
    desc: '经典红蓝撞色：钴蓝银冠双天线头盔 + 炽红卡车胸甲双蓝窗与镀铬前格栅'
  },
  {
    id: 'megatron_cannon',
    name: '威震天 · 融合炮盔',
    nameEn: 'Megatron Fusion Helm',
    category: 'mecha',
    icon: '🟣',
    desc: '哑光枪铁灰梯形战盔 + 暗紫霸天虎额徽 + 右肩黑色融合炮与绯红机械圆眼'
  },
  {
    id: 'seeker_wings',
    name: '红蜘蛛 · 战机双翼',
    nameEn: 'Starscream Jet Wings',
    category: 'mecha',
    icon: '✈️',
    desc: '球后对称后掠钛银三角战机翼 + 经典红蓝涂装斜条纹 + 双喷口蓝色推进焰'
  },
  {
    id: 'matrix_pendant',
    name: '领导模块 · 火种吊坠',
    nameEn: 'Matrix of Leadership',
    category: 'mecha',
    icon: '💠',
    desc: '系于领口正中的古铜双握把护架 + 联动眼神配色呼吸的棱形火种矩阵核'
  },
  {
    id: 'comms_visor',
    name: '声波 · 通讯耳麦',
    nameEn: 'Soundwave Comms',
    category: 'mecha',
    icon: '📡',
    desc: '深海蓝钛银几何方耳罩 + 律动频谱灯条 + 左侧银灰伸缩通讯天线与绯红目镜条'
  },
  {
    id: 'cybertron_ring',
    name: '赛博坦 · 齿轮星环',
    nameEn: 'Cybertron Mech Ring',
    category: 'mecha',
    icon: '⚙️',
    desc: '硬朗八角机械轨 + 精密金属齿痕断弧（真实前后球壳遮挡）+ 双数据节点公转'
  },
  {
    id: 'shockwave_optic',
    name: '震荡波 · 逻辑独眼盔',
    nameEn: 'Shockwave Cyclops',
    category: 'mecha',
    icon: '👁️',
    desc: '深紫六角霸天虎战盔 + 对称折角耳翼 + 居中炽黄六角逻辑机械独眼'
  },
  {
    id: 'jazz_visor',
    name: '爵士 · 跑车护目镜',
    nameEn: 'Jazz Sport Visor',
    category: 'mecha',
    icon: '🕶️',
    desc: '超跑银白流线头盔与双耳翼 + 半透明跨眼冰蓝全景全息护目镜'
  },
  {
    id: 'drift_samurai',
    name: '漂移 · 武士双刀盔',
    nameEn: 'Cyber Samurai Drift',
    category: 'mecha',
    icon: '⚔️',
    desc: '亮银珍珠白机甲武士兜盔 + 昂扬展翼鎏金双锹形大角前立 + 两侧吹返护颊 + 球后交叉负背双热能武士刀'
  },
  {
    id: 'laserbeak_drone',
    name: '激光鸟 · 伴飞机械鹰',
    nameEn: 'Laserbeak Drone',
    category: 'mecha',
    icon: '🦅',
    desc: '红黑碳纤维扑翼机械鹰 + 双肩加农炮 + 绕球体上方前后景深盘旋伴飞'
  },
  {
    id: 'grimlock_helm',
    name: '钢索 · 霸王龙战盔',
    nameEn: 'Grimlock Dinobot Helm',
    category: 'mecha',
    icon: '🦖',
    desc: '机器恐龙领袖半幅黑银鎏金战盔 + 斜挑银金双耳翼与霸王龙金翼背甲 + 博派冰蓝金环光学圆眼'
  },
  {
    id: 'arcee_helm',
    name: '阿尔茜 · 赛博双髻盔',
    nameEn: 'Arcee Cyber Helm',
    category: 'mecha',
    icon: '🌸',
    desc: '樱花粉与珍珠白半幅流线头盔 + 标志性双侧机械丸子耳包与背翼推进舱 + 冰蓝粉环光学圆眼'
  },
  {
    id: 'ratchet_helm',
    name: '救护车 · 医官战盔',
    nameEn: 'Ratchet Medic Helm',
    category: 'mecha',
    icon: '🚑',
    desc: '陶瓷白半幅机甲战盔 + 标志性鲜红 V 字医官冠角 + 交替闪烁救护警灯与医疗十字额标 + 博派冰蓝光学圆眼'
  },
  {
    id: 'hotrod_helm',
    name: '热破 · 烈焰尾翼盔',
    nameEn: 'Hot Rod Flame Spoiler',
    category: 'mecha',
    icon: '🔥',
    desc: '炽红烈焰拉花半幅战盔 + 双侧镀铬排气管 + 背部巨大鎏金双尖赛车尾翼 + 电蓝金环圆眼'
  },
  {
    id: 'devastator_helm',
    name: '大力神 · 挖地虎重甲',
    nameEn: 'Devastator Combiner',
    category: 'mecha',
    icon: '💚',
    desc: '招牌工程荧光绿与狂派暗紫半幅重装战盔 + 背部工程肩塔与半透绯红战术目镜'
  },
  {
    id: 'wheeljack_helm',
    name: '千斤顶 · 电光耳翼盔',
    nameEn: 'Wheeljack Inventor',
    category: 'mecha',
    icon: '⚡',
    desc: '经典绿红白拉力涂装半幅战盔 + 双侧律动闪烁电光蓝发光大耳翼与赛车背翼 + 冰蓝绿环光学圆眼'
  },
  {
    id: 'ironman_helm',
    name: '钢铁侠 · 马克战盔',
    nameEn: 'Iron Man Mark Helm',
    category: 'hero',
    icon: '🦾',
    desc: '经典 Mark 深烤漆红与拉丝香槟金半幅战盔 + 中央红额梯形顶板与微铆钉 + 钢铁侠锐利炽白发光眼'
  },
  {
    id: 'captain_america_helm',
    name: '美国队长 · 振金星盾',
    nameEn: 'Captain America Shield',
    category: 'hero',
    icon: '🛡️',
    desc: '藏青 MCU 战术半幅头盔 + 额心醒目银白 A 徽标与双侧小飞翼 + 右下前景持握红白蓝振金五角星圆盾'
  },
  {
    id: 'thor_helm',
    name: '雷神 · 金发雷神锤',
    nameEn: 'Thor Mjölnir & Mane',
    category: 'hero',
    icon: '⚡',
    desc: '漫威电影经典微卷飘逸金发 + 球后绯红王者披风 + 左侧前景放大版带皮革腕带与跃动闪电弧的雷神之锤'
  },
  {
    id: 'spiderman_mask',
    name: '蜘蛛侠 · 蛛网战罩',
    nameEn: 'Spider-Man Web Mask',
    category: 'hero',
    icon: '🕷️',
    desc: '经典猩红黑色放射蛛网纹半幅战罩 + 标志性灵动大白蜘蛛眼 + 右侧飘逸蛛丝与轻摆迷你小黑蜘蛛'
  },
  {
    id: 'black_panther_helm',
    name: '黑豹 · 瓦坎达振金盔',
    nameEn: 'Black Panther Vibranium',
    category: 'hero',
    icon: '🐾',
    desc: '黑曜石振金冷峻尖耳半幅战盔 + 瓦坎达银色部落刻线与吸能紫光脉冲纹 + 右下前景紫银振金三爪痕与锐利白豹眼'
  },
  {
    id: 'doctor_strange_cloak',
    name: '奇异博士 · 魔浮斗篷',
    nameEn: 'Doctor Strange Cloak',
    category: 'hero',
    icon: '🌀',
    desc: '标志性高立红金刺绣魔浮斗篷 + 古铜阿戈摩托之眼（翠绿时间宝石）+ 左下前景持续旋转的炽金卡玛泰姬魔法阵'
  },
  {
    id: 'batman_cowl',
    name: '蝙蝠侠 · 暗夜战盔',
    nameEn: 'Batman Dark Cowl',
    category: 'hero',
    icon: '🦇',
    desc: '哑光黑曜石尖耳蝙蝠半幅战盔 + 球后哥特锯齿蝠翼披风 + 右下前景金属蝙蝠镖 + 锐利纯白侦探眼'
  },
  {
    id: 'superman_cape',
    name: '超人 · 钢铁之躯',
    nameEn: 'Superman Man of Steel',
    category: 'hero',
    icon: '🦸',
    desc: '经典蓝黑层次短发与标志性额前 S 卷发 + 球后飘扬炽红氪星披风 + 右下前景红金 S 菱形盾徽'
  },
  {
    id: 'flash_helm',
    name: '闪电侠 · 神速力盔',
    nameEn: 'The Flash Speed Force',
    category: 'hero',
    icon: '⚡',
    desc: '烤漆绯红流线半幅战盔 + 双侧鎏金立体闪电耳翼 + 跃动双层金白神速力电弧 + 闪电金白光学眼'
  },
  {
    id: 'green_lantern_mask',
    name: '绿灯侠 · 翡翠灯戒',
    nameEn: 'Green Lantern Ring',
    category: 'hero',
    icon: '💍',
    desc: '经典后梳深栗棕短发与翡翠能量轮廓光 + 飞翼翡翠绿眼罩 + 左下前景高能翡翠灯戒光束与绿灯团徽章 + 翡翠意志发光眼'
  },
  {
    id: 'wonder_woman_tiara',
    name: '神奇女侠 · 星辉皇冠',
    nameEn: 'Wonder Woman Tiara',
    category: 'hero',
    icon: '👑',
    desc: '丰盈偏分大波浪深栗长发 + 银金双层亚马逊八角星芒皇冠 + 左下前景古铜鎏金太阳圆盾'
  },
  {
    id: 'joker_hair',
    name: '小丑 · 哥谭鬼牌',
    nameEn: 'Joker Wild Card',
    category: 'hero',
    icon: '🃏',
    desc: '经典油头后梳深翠绿发与鲜明 M 字美人尖 + 球后深紫礼服翻领 + 左下前景悬浮哥谭鬼牌扑克 + 毒绿狡黠专属眼'
  },
  {
    id: 'pikachu_ears',
    name: '皮卡丘 · 十万伏特',
    nameEn: 'Pikachu Thunderbolt',
    category: 'fantasy',
    icon: '⚡',
    desc: '经典黑尖灵动长黄耳 + 左下前景锯齿闪电尾与跃动十万伏特金白电火花'
  },
  {
    id: 'gengar_ears',
    name: '耿鬼 · 暗影尖耳',
    nameEn: 'Gengar Shadow',
    category: 'fantasy',
    icon: '👻',
    desc: '暗紫双尖耳与头顶三排锯齿背刺 + 球后飘荡幽灵紫雾 + 专属猩红邪魅半月光学眼'
  },
  {
    id: 'charizard_horns',
    name: '喷火龙 · 炽焰龙翼',
    nameEn: 'Charizard Flame',
    category: 'fantasy',
    icon: '🔥',
    desc: '漫画粗描边亮橙钝圆双龙角顶冠 + 球后高拱橙骨青绿大龙翼（带翼肘小尖爪）+ 左后方探出红黄双色尾焰'
  },
  {
    id: 'squirtle_squad',
    name: '杰尼龟 · 墨镜队长',
    nameEn: 'Squirtle Squad',
    category: 'fantasy',
    icon: '🕶️',
    desc: '水蓝萌系圆帽 + 动画经典消防队超尖角反光黑墨镜 + 左下前景漂浮水花泡泡'
  },
  {
    id: 'snorlax_hood',
    name: '卡比兽 · 酣睡头套',
    nameEn: 'Snorlax Nap',
    category: 'fantasy',
    icon: '😴',
    desc: '藏青毛绒双尖耳头套与奶油色花边额线 + 左下前景轻盈悬浮经典红白精灵球'
  },
  {
    id: 'eevee_ears',
    name: '伊布 · 绒耳进化',
    nameEn: 'Eevee Fluffy',
    category: 'fantasy',
    icon: '🦊',
    desc: '焦糖棕毛绒大长耳 + 球后奶油色蓬松大围领 + 左下前景流光溢彩的神秘进化石'
  },
  {
    id: 'darth_vader_helm',
    name: '达斯·维达 · 黑武士盔',
    nameEn: 'Darth Vader Helm',
    category: 'mecha',
    icon: '⚫',
    desc: '镜面亮黑招牌宽檐黑武士半幅战盔 + 左侧嗡鸣绯红光剑 + 西斯猩红锐利光学眼'
  },
  {
    id: 'mandalorian_helm',
    name: '曼达洛人 · 贝斯卡盔',
    nameEn: 'Mandalorian Beskar',
    category: 'mecha',
    icon: '🪖',
    desc: '对称拉丝贝斯卡灰银半幅战盔（立体中央纵脊 + 方形护耳 + T 型暗黑护目眉条）+ 左侧悬浮摇篮迷你古古（Grogu）'
  },
  {
    id: 'stormtrooper_helm',
    name: '暴风兵 · 帝国冲锋盔',
    nameEn: 'Stormtrooper Helm',
    category: 'mecha',
    icon: '🤍',
    desc: '陶瓷亮白帝国冲锋队半幅头盔 + 招牌粗黑眉带与双侧蓝纹透气槽 + 左侧前景帝国齿轮徽章'
  },
  {
    id: 'yoda_ears',
    name: '尤达大师 · 原力尖耳',
    nameEn: 'Master Yoda Force',
    category: 'fantasy',
    icon: '🟢',
    desc: '招牌超大翠绿长尖耳与几缕银白发丝 + 左侧发光翡翠绝地光剑与原力悬浮小石子'
  },
  {
    id: 'r2d2_dome',
    name: 'R2-D2 · 宇航圆顶',
    nameEn: 'R2-D2 Astromech',
    category: 'mecha',
    icon: '🤖',
    desc: '银白皇室蓝经典宇航机器人圆顶 + 闪烁红蓝全息探头 + 左侧淡蓝全息投影光束'
  },
  {
    id: 'eva01_helm',
    name: 'EVA初号机 · 暴走独角',
    nameEn: 'EVA-01 Berserk',
    category: 'mecha',
    icon: '🟣',
    desc: '招牌深紫荧光绿独角半幅战盔 + 球后拘束器肩甲 + 左侧前景旋转橙金八角 A.T. 力场 + 荧光黄绿初号机光学眼'
  },
  {
    id: 'gundam_rx78_helm',
    name: '元祖高达 · RX-78-2',
    nameEn: 'RX-78-2 Gundam',
    category: 'mecha',
    icon: '🤖',
    desc: '经典陶瓷白高达半幅头盔 + 顶部翡翠绿主监视器 + 招牌白色 V 字天线与绯红额心 + 球后双肩光束剑柄 + 左侧粉红光束军刀 + 金黄高达双目'
  },
  {
    id: 'goku_ssj_hair',
    name: '超级赛亚人 · 悟空',
    nameEn: 'Super Saiyan Goku',
    category: 'hero',
    icon: '🔥',
    desc: '经典鸟山明冲天分层赛亚人金发 + 球后翻涌金色气焰 + 左侧前景蓄力蓝白龟派气功波 + 赛亚人碧绿青瞳'
  },
  {
    id: 'naruto_headband',
    name: '漩涡鸣人 · 木叶护额',
    nameEn: 'Naruto Konoha',
    category: 'hero',
    icon: '🌀',
    desc: '阳光金黄蓬松刺发 + 藏青拉丝银木叶金属护额与飘逸双带 + 左侧前景高速旋转冰蓝查克拉螺旋丸'
  },
  {
    id: 'ultraman_tiga_helm',
    name: '迪迦奥特曼 · 光之巨人',
    nameEn: 'Ultraman Tiga',
    category: 'hero',
    icon: '✨',
    desc: '月光银经典头脊半幅头盔 + 额心发光菱形迪迦水晶 + 红紫金三色饰纹 + 左侧前景脉动彩色计时器 + 暖白菱形奥特曼发光眼'
  },
  {
    id: 'mario_cap',
    name: '马里奥 · 超级红帽',
    nameEn: 'Super Mario Cap',
    category: 'fantasy',
    icon: '🍄',
    desc: '经典饱满炽红管道工帽 + 纯白圆徽粗体红 M + 双侧暖棕卷鬓 + 左侧前景 3D 旋转闪烁超级金币'
  },
  {
    id: 'link_cap',
    name: '塞尔达 · 林克',
    nameEn: 'Link Triforce',
    category: 'fantasy',
    icon: '🗡️',
    desc: '经典海拉鲁森林绿垂尾尖帽 + 金黄中分刘海与双侧海利亚精灵尖耳 + 左侧前景散发圣光的黄金三角力量'
  },
  {
    id: 'minecraft_diamond_helm',
    name: '我的世界 · 钻石附魔盔',
    nameEn: 'Minecraft Diamond',
    category: 'fantasy',
    icon: '💎',
    desc: '经典像素方块冰青钻石头盔 + 动态扫掠紫色附魔流光 + 左侧前景悬浮像素附魔钻石镐'
  },
  {
    id: 'deadpool_mask',
    name: '死侍 · 双刀红罩',
    nameEn: 'Deadpool Katanas',
    category: 'hero',
    icon: '⚔️',
    desc: '经典绯红战术织纹半幅头罩 + 球后标志性交叉双武士刀柄 + 死侍红黑圆徽 + 标志性俏皮死侍白眼'
  },
  {
    id: 'thanos_helm',
    name: '灭霸 · 无限手套',
    nameEn: 'Thanos Gauntlet',
    category: 'hero',
    icon: '🧤',
    desc: '深蓝钢暗甲底盔与雕塑感鎏金双 U 战盔 + 左侧前景镶满 6 颗脉动发光无限宝石的无限手套'
  },
  {
    id: 'wolverine_cowl',
    name: '金刚狼 · 艾德曼钢爪',
    nameEn: 'Wolverine Claws',
    category: 'hero',
    icon: '🐾',
    desc: '经典鲜黄战术面罩与标志性高扬漆黑双耳翼 + 左侧前景三根泛着寒光的艾德曼合金钢爪 + 锐利纯白战罩眼'
  },
  {
    id: 'loki_horns',
    name: '洛基 · 鎏金双角冠',
    nameEn: 'Loki Horned Crown',
    category: 'hero',
    icon: '👑',
    desc: '阿斯加德标志性高耸弧形鎏金双角王冠 + 乌黑微卷层次发丝 + 左侧前景悬浮发光的冰蓝宇宙魔方'
  },
  {
    id: 'groot_crown',
    name: '格鲁特 · 树人幼苗',
    nameEn: 'Baby Groot Crown',
    category: 'hero',
    icon: '🌱',
    desc: '立体暖木纹参差树皮头冠 + 头顶微风摇曳的翠绿嫩芽新叶 + 左侧前景银河护卫队复古劲歌金曲卡带'
  },
  {
    id: 'luffy_strawhat',
    name: '路飞 · 海贼草帽',
    nameEn: 'Luffy Straw Hat',
    category: 'hero',
    icon: '👒',
    desc: '经典金黄编织纹理红绸带草帽 + 帽檐下蓬松黑色碎刘海 + 左侧前景螺旋唐草纹紫色橡胶恶魔果实'
  },
  {
    id: 'chopper_hat',
    name: '乔巴 · 驯鹿粉帽',
    nameEn: 'Chopper Pink Hat',
    category: 'hero',
    icon: '🦌',
    desc: '经典珊瑚粉高筒礼帽与纯白大 X 徽章 + 双侧分叉棕色小鹿角与毛绒鹿耳 + 左侧前景暖金蓝波球与磁鼓岛樱花瓣'
  }
]

export const NOMI_BEZELS: NomiBezelMeta[] = [
  {
    id: 'titanium',
    name: '原厂钛灰金属',
    color: '#8E9096',
    outerRing: ['#A0A4AB', '#5A5C63', '#25262B']
  },
  {
    id: 'silver',
    name: '高光镜面铝银',
    color: '#D8DDE6',
    outerRing: ['#FFFFFF', '#B8BFCB', '#636A78']
  },
  {
    id: 'space_black',
    name: '深空曜黑金属',
    color: '#282A30',
    outerRing: ['#444752', '#222329', '#0D0E12']
  },
  {
    id: 'rose_gold',
    name: '晨曦玫瑰流金',
    color: '#E8B2A2',
    outerRing: ['#FBE2DB', '#D69482', '#69372B']
  },
  {
    id: 'cybertron_red',
    name: '汽车人炽红烤漆',
    color: '#DC2626',
    outerRing: ['#FCA5A5', '#DC2626', '#450A0A']
  },
  {
    id: 'cybertron_gold',
    name: '赛博坦火种鎏金',
    color: '#EAB308',
    outerRing: ['#FEF08A', '#CA8A04', '#422006']
  },
  {
    id: 'decepticon_purple',
    name: '霸天虎暗紫枪铁',
    color: '#9333EA',
    outerRing: ['#D8B4FE', '#6B21A8', '#1E1B4B']
  }
]

export const NOMI_EYE_GLOWS: NomiEyeGlowMeta[] = [
  {
    id: 'white',
    name: '原厂冷白',
    color: '#FFFFFF',
    glow: 'rgba(255, 255, 255, 0.45)'
  },
  {
    id: 'amber',
    name: '暖阳琉金',
    color: '#FFE27A',
    glow: 'rgba(255, 226, 122, 0.5)'
  },
  {
    id: 'sakura',
    name: '浪漫落樱粉',
    color: '#FFA8C2',
    glow: 'rgba(255, 168, 194, 0.5)'
  }
]
