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
  ren: { id: 'ren', hanzi: '人', pinyin: 'rén', word: '人们', sentence: '一个人在和恐龙打招呼。', memoryHint: '像一个人迈开两条腿在走路。', isPictographic: true },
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

  ba: { id: 'ba', hanzi: '爸', pinyin: 'bà', word: '爸爸', sentence: '恐龙爸爸背着宝宝散步。', memoryHint: '上面是"父"字，爸爸就是父亲。', isPictographic: false },
  ma: { id: 'ma', hanzi: '妈', pinyin: 'mā', word: '妈妈', sentence: '恐龙妈妈抱着恐龙蛋。', memoryHint: '左边是"女"，妈妈是女的。', isPictographic: false },
  wo: { id: 'wo', hanzi: '我', pinyin: 'wǒ', word: '我们', sentence: '我是一只快乐的小恐龙。', memoryHint: '说"我"的时候，用手指指自己。', isPictographic: false },
  jia: { id: 'jia', hanzi: '家', pinyin: 'jiā', word: '回家', sentence: '天黑了，小恐龙回家啦。', memoryHint: '上面的宝盖头像屋顶，有屋顶才有家。', isPictographic: false },
  ni: { id: 'ni', hanzi: '你', pinyin: 'nǐ', word: '你好', sentence: '你好呀，一起做朋友吧！', memoryHint: '左边单人旁是一个人，"你"就是对面那个人。', isPictographic: false },
};

export const LEVELS: Level[] = [
  { id: 1, islandId: 1, title: '大小与身体', charIds: ['da', 'xiao', 'ren', 'kou', 'shou'] },
  { id: 2, islandId: 1, title: '山水与森林', charIds: ['shan', 'shui', 'mu', 'huo', 'tu'] },
  { id: 3, islandId: 2, title: '日月与天空', charIds: ['ri', 'yue', 'tian', 'di', 'yun'] },
  { id: 4, islandId: 2, title: '家人与我', charIds: ['ba', 'ma', 'wo', 'jia', 'ni'] },
];

export const ISLANDS: Island[] = [
  { id: 1, name: '恐龙谷', emoji: '🦕', levelIds: [1, 2], open: true },
  { id: 2, name: '绿野森林', emoji: '🌳', levelIds: [3, 4], open: true },
  { id: 3, name: '火山湾', emoji: '🌋', levelIds: [5, 6], open: false },
  { id: 4, name: '冰川海岸', emoji: '🧊', levelIds: [7, 8], open: false },
  { id: 5, name: '星空高原', emoji: '✨', levelIds: [9, 10], open: false },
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
