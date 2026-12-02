export type Char = {
  id: string;
  hanzi: string;
  pinyin: string;
  word: string;
  sentence: string;
  memoryHint: string;
  isPictographic: boolean;
};

export type Level = { id: number; islandId: number; title: string; charIds: string[] };
export type Island = { id: number; name: string; emoji: string; levelIds: number[]; open: boolean };

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'hidden';

// Sentences deliberately contain no other character from the same level,
// so "listen to the sentence, find the character" always has one right answer.
export const CHARS: Record<string, Char> = {
  da: { id: 'da', hanzi: '大', pinyin: 'dà', word: '大恐龙', sentence: '大恐龙走路咚咚响。', memoryHint: '一个人张开双手双脚，变得好大好大！', isPictographic: true },
  xiao: { id: 'xiao', hanzi: '小', pinyin: 'xiǎo', word: '小恐龙', sentence: '小恐龙从蛋里钻出来。', memoryHint: '中间一竖，两边两点，像小小的水滴。', isPictographic: false },
  ren: { id: 'ren', hanzi: '人', pinyin: 'rén', word: '人们', sentence: '一个人在路上走呀走。', memoryHint: '像一个人迈开两条腿在走路。', isPictographic: true },
  kou: { id: 'kou', hanzi: '口', pinyin: 'kǒu', word: '张口', sentence: '霸王龙张口吃果子。', memoryHint: '方方的，像张开的嘴巴。', isPictographic: true },
  shou: { id: 'shou', hanzi: '手', pinyin: 'shǒu', word: '拍手', sentence: '伸出手和恐龙击个掌。', memoryHint: '像一只手，上面是手指，下面是手腕。', isPictographic: true },

  shan: { id: 'shan', hanzi: '山', pinyin: 'shān', word: '高山', sentence: '恐龙爬上了高高的山。', memoryHint: '像三座连在一起的山峰。', isPictographic: true },
  shui: { id: 'shui', hanzi: '水', pinyin: 'shuǐ', word: '喝水', sentence: '恐龙在河边喝水。', memoryHint: '中间是长长的水流，两边溅起小水花。', isPictographic: true },
  mu: { id: 'mu', hanzi: '木', pinyin: 'mù', word: '树木', sentence: '长脖子恐龙吃树木的叶子。', memoryHint: '像一棵树，上面是树枝，下面是树根。', isPictographic: true },
  huo: { id: 'huo', hanzi: '火', pinyin: 'huǒ', word: '火苗', sentence: '红红的火苗跳呀跳。', memoryHint: '像一团跳动的火苗，两边冒出小火星。', isPictographic: true },
  tu: { id: 'tu', hanzi: '土', pinyin: 'tǔ', word: '泥土', sentence: '恐龙在泥土里挖宝藏。', memoryHint: '下面一横是地面，上面冒出一棵小芽。', isPictographic: true },

  ri: { id: 'ri', hanzi: '日', pinyin: 'rì', word: '日出', sentence: '早上太阳升起来，日出啦。', memoryHint: '圆圆的太阳，后来变成了方方的日。', isPictographic: true },
  yue: { id: 'yue', hanzi: '月', pinyin: 'yuè', word: '月亮', sentence: '晚上，弯弯的月亮出来了。', memoryHint: '像一弯月牙挂在天上。', isPictographic: true },
  tian: { id: 'tian', hanzi: '天', pinyin: 'tiān', word: '天空', sentence: '翼龙在天空中飞。', memoryHint: '一个人头顶上面那一横，就是天。', isPictographic: false },
  di: { id: 'di', hanzi: '地', pinyin: 'dì', word: '大地', sentence: '恐龙在大地上奔跑。', memoryHint: '左边是土，大地上到处都是泥土。', isPictographic: false },
  yun: { id: 'yun', hanzi: '云', pinyin: 'yún', word: '白云', sentence: '白云像软软的棉花糖。', memoryHint: '上面两横像天上飘着的云朵。', isPictographic: true },

  ba: { id: 'ba', hanzi: '爸', pinyin: 'bà', word: '爸爸', sentence: '恐龙爸爸留着黑胡子，系着红领带。', memoryHint: '上面是"父"字，爸爸就是父亲。', isPictographic: false },
  ma: { id: 'ma', hanzi: '妈', pinyin: 'mā', word: '妈妈', sentence: '恐龙妈妈戴着蝴蝶结和项链。', memoryHint: '左边是"女"，妈妈是女的。', isPictographic: false },
  wo: { id: 'wo', hanzi: '我', pinyin: 'wǒ', word: '我们', sentence: '我是一只快乐的小恐龙。', memoryHint: '说"我"的时候，用手指指自己。', isPictographic: false },
  jia: { id: 'jia', hanzi: '家', pinyin: 'jiā', word: '回家', sentence: '天黑了，小恐龙回家啦。', memoryHint: '上面的宝盖头像屋顶，有屋顶才有家。', isPictographic: false },
  ni: { id: 'ni', hanzi: '你', pinyin: 'nǐ', word: '你好', sentence: '你好呀，一起做朋友吧！', memoryHint: '左边单人旁是一个人，"你"就是对面那个人。', isPictographic: false },

  tou: { id: 'tou', hanzi: '头', pinyin: 'tóu', word: '点头', sentence: '小恐龙点点头。', memoryHint: '上面两点像眼睛，下面像个大字，大大的脑袋就是头。', isPictographic: false },
  er3: { id: 'er3', hanzi: '耳', pinyin: 'ěr', word: '耳朵', sentence: '竖起小耳朵，听一听。', memoryHint: '像一只耳朵，里面两横是弯弯的耳洞。', isPictographic: true },
  ya: { id: 'ya', hanzi: '牙', pinyin: 'yá', word: '刷牙', sentence: '小恐龙张大口刷牙。', memoryHint: '像一颗大牙齿，下面长长的是牙根。', isPictographic: true },
  zu: { id: 'zu', hanzi: '足', pinyin: 'zú', word: '足球', sentence: '小恐龙最爱踢足球。', memoryHint: '上面的口像膝盖，下面像一只脚，足就是脚。', isPictographic: true },
  xin: { id: 'xin', hanzi: '心', pinyin: 'xīn', word: '爱心', sentence: '我画了一颗爱心送给妈妈。', memoryHint: '弯弯的卧钩像碗，三个点是心在扑通扑通跳。', isPictographic: true },

  yu3: { id: 'yu3', hanzi: '雨', pinyin: 'yǔ', word: '下雨', sentence: '下雨啦，小恐龙躲在大树下。', memoryHint: '上面一横是天，下面的小点点是雨滴。', isPictographic: true },
  feng: { id: 'feng', hanzi: '风', pinyin: 'fēng', word: '大风', sentence: '大风吹跑了小恐龙的帽子。', memoryHint: '外面像鼓起来的风帆，里面的叉是转呀转的风车。', isPictographic: false },
  hua: { id: 'hua', hanzi: '花', pinyin: 'huā', word: '小花', sentence: '山坡上开满了小花。', memoryHint: '上面草字头是叶子，花朵就开在叶子上。', isPictographic: false },
  niao: { id: 'niao', hanzi: '鸟', pinyin: 'niǎo', word: '小鸟', sentence: '小鸟落在恐龙的头上。', memoryHint: '上面一点是鸟的眼睛，最下面一横是鸟的小爪子。', isPictographic: true },
  chong: { id: 'chong', hanzi: '虫', pinyin: 'chóng', word: '虫子', sentence: '一只小虫在叶子上爬。', memoryHint: '上面的口是虫子的头，下面弯弯的是身子。', isPictographic: true },

  xue: { id: 'xue', hanzi: '雪', pinyin: 'xuě', word: '雪花', sentence: '天上飘下白白的雪花。', memoryHint: '上面是雨字头，下面像小扫帚，下雪了来扫雪。', isPictographic: false },
  bing: { id: 'bing', hanzi: '冰', pinyin: 'bīng', word: '冰块', sentence: '水冷了，就会变成冰。', memoryHint: '水字边上加两点，水冻住了就是冰。', isPictographic: false },
  yu2: { id: 'yu2', hanzi: '鱼', pinyin: 'yú', word: '小鱼', sentence: '小鱼在水里游来游去。', memoryHint: '上面是鱼头，中间的田是鱼鳞，下面一横是鱼尾巴。', isPictographic: true },
  bei: { id: 'bei', hanzi: '贝', pinyin: 'bèi', word: '贝壳', sentence: '小恐龙在水边捡贝壳。', memoryHint: '像一个张开的贝壳，下面两点是贝壳的小脚。', isPictographic: true },
  shi: { id: 'shi', hanzi: '石', pinyin: 'shí', word: '石头', sentence: '海边有很多大石头。', memoryHint: '山崖下面掉下来一块石头，那个口就是石头。', isPictographic: true },

  fei: { id: 'fei', hanzi: '飞', pinyin: 'fēi', word: '飞机', sentence: '小翼龙飞上天。', memoryHint: '像小鸟张开翅膀，扑扇扑扇往上飞。', isPictographic: true },
  zhan: { id: 'zhan', hanzi: '站', pinyin: 'zhàn', word: '站好', sentence: '小恐龙站得直直的。', memoryHint: '左边是立，一个人稳稳地站在地上。', isPictographic: false },
  zuo: { id: 'zuo', hanzi: '坐', pinyin: 'zuò', word: '坐下', sentence: '小恐龙坐在石头上。', memoryHint: '两个人坐在土堆上，面对面说悄悄话。', isPictographic: false },
  chi: { id: 'chi', hanzi: '吃', pinyin: 'chī', word: '吃饭', sentence: '海豹大口吃小鱼。', memoryHint: '左边是口，吃东西要用口。', isPictographic: false },
  kan: { id: 'kan', hanzi: '看', pinyin: 'kàn', word: '看见', sentence: '小恐龙爬上山，看大海。', memoryHint: '上面是手，下面是眼睛，把手搭在眼睛上看远方。', isPictographic: false },

  ma3: { id: 'ma3', hanzi: '马', pinyin: 'mǎ', word: '小马', sentence: '小马跑得真快。', memoryHint: '折来折去像马的头和背，最下面一横是地面。妈妈的妈，右边就是马。', isPictographic: true },
  yang: { id: 'yang', hanzi: '羊', pinyin: 'yáng', word: '山羊', sentence: '山羊咩咩叫。', memoryHint: '上面两点是弯弯的羊角，下面是羊的身子和腿。', isPictographic: true },
  cao: { id: 'cao', hanzi: '草', pinyin: 'cǎo', word: '小草', sentence: '春天，小草绿了。', memoryHint: '上面草字头像两棵小草，下面是早，早上的小草挂着露珠。', isPictographic: false },
  xing: { id: 'xing', hanzi: '星', pinyin: 'xīng', word: '星星', sentence: '晚上，天上有好多星星。', memoryHint: '上面一个日是亮亮的光，下面是生，星星一闪一闪发光。', isPictographic: false },
  tian2: { id: 'tian2', hanzi: '田', pinyin: 'tián', word: '田地', sentence: '爸爸在田里种菜。', memoryHint: '方方的田，中间一个十，把田分成四小块。', isPictographic: true },

  yi: { id: 'yi', hanzi: '一', pinyin: 'yī', word: '一个', sentence: '窝里只有一个大恐龙蛋。', memoryHint: '一根横线，就是一。', isPictographic: true },
  er4: { id: 'er4', hanzi: '二', pinyin: 'èr', word: '第二', sentence: '第二只小恐龙出来啦！', memoryHint: '两条横线，上面短，下面长，就是二。', isPictographic: true },
  san: { id: 'san', hanzi: '三', pinyin: 'sān', word: '三角龙', sentence: '三角龙头上有三只角。', memoryHint: '三条横线，就是三，中间那条最短。', isPictographic: true },
  si: { id: 'si', hanzi: '四', pinyin: 'sì', word: '四只脚', sentence: '大恐龙有四只脚。', memoryHint: '像一扇窗，四四方方有四个角。', isPictographic: false },
  wu: { id: 'wu', hanzi: '五', pinyin: 'wǔ', word: '五星', sentence: '天上亮起五颗星星。', memoryHint: '数一数一只手，正好五根手指。', isPictographic: false },
};

export const LEVELS: Level[] = [
  { id: 1, islandId: 1, title: '大小与身体', charIds: ['da', 'xiao', 'ren', 'kou', 'shou'] },
  { id: 2, islandId: 1, title: '山水与森林', charIds: ['shan', 'shui', 'mu', 'huo', 'tu'] },
  { id: 3, islandId: 2, title: '日月与天空', charIds: ['ri', 'yue', 'tian', 'di', 'yun'] },
  { id: 4, islandId: 2, title: '家人与我', charIds: ['ba', 'ma', 'wo', 'jia', 'ni'] },
  { id: 5, islandId: 3, title: '从头到脚', charIds: ['tou', 'er3', 'ya', 'zu', 'xin'] },
  { id: 6, islandId: 3, title: '风雨与花鸟', charIds: ['yu3', 'feng', 'hua', 'niao', 'chong'] },
  { id: 7, islandId: 4, title: '冰雪与海边', charIds: ['xue', 'bing', 'yu2', 'bei', 'shi'] },
  { id: 8, islandId: 4, title: '动一动', charIds: ['fei', 'zhan', 'zuo', 'chi', 'kan'] },
  { id: 9, islandId: 5, title: '草原与星星', charIds: ['ma3', 'yang', 'cao', 'xing', 'tian2'] },
  { id: 10, islandId: 5, title: '数一数', charIds: ['yi', 'er4', 'san', 'si', 'wu'] },
];

export const ISLANDS: Island[] = [
  { id: 1, name: '恐龙谷', emoji: '🦕', levelIds: [1, 2], open: true },
  { id: 2, name: '绿野森林', emoji: '🌳', levelIds: [3, 4], open: true },
  { id: 3, name: '火山湾', emoji: '🌋', levelIds: [5, 6], open: true },
  { id: 4, name: '冰雪海岸', emoji: '🧊', levelIds: [7, 8], open: true },
  { id: 5, name: '星空草原', emoji: '✨', levelIds: [9, 10], open: true },
];

export const levelById = (id: number) => LEVELS.find((l) => l.id === id);
export const levelOfChar = (charId: string) => LEVELS.find((l) => l.charIds.includes(charId));

export const RARITY_INFO: Record<Rarity, { label: string; stars: number; color: string; weight: number }> = {
  common: { label: '普通', stars: 1, color: '#5f9e4a', weight: 55 },
  rare: { label: '稀有', stars: 2, color: '#4a86c8', weight: 25 },
  epic: { label: '史诗', stars: 3, color: '#9b59c6', weight: 12 },
  legendary: { label: '传说', stars: 4, color: '#d49a12', weight: 6 },
  hidden: { label: '隐藏', stars: 5, color: '#b27be0', weight: 2 },
};

export const RARITY_ORDER: Rarity[] = ['common', 'rare', 'epic', 'legendary', 'hidden'];
