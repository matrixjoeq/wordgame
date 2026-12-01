import type { DinoLook } from '../art/Dino';
import type { Rarity } from './content';

export type DinoCard = { id: string; name: string; trait: string; rarity: Rarity; look: DinoLook };

export const CARDS: DinoCard[] = [
  { id: 'trex', name: '霸王龙', trait: '牙齿像小香蕉', rarity: 'common', look: { body: 'biped', color: '#f0924a', belly: '#ffe0b5', accent: '#d9702a', features: ['teeth', 'bigHead'], mouth: 'open' } },
  { id: 'trike', name: '三角龙', trait: '头上有三只小角', rarity: 'common', look: { body: 'quad', color: '#7cc576', belly: '#e6f5c9', accent: '#f2c75c', features: ['horns3', 'frill'] } },
  { id: 'stego', name: '剑龙', trait: '背板像一排小扇子', rarity: 'common', look: { body: 'quad', color: '#5fcf9a', belly: '#e0f7e6', accent: '#f4d36b', features: ['plates'] } },
  { id: 'brachio', name: '腕龙', trait: '伸长脖子够树叶', rarity: 'common', look: { body: 'longneck', color: '#d79bd0', belly: '#f8e6f4', accent: '#b56aae' } },
  { id: 'raptor', name: '迅猛龙', trait: '跑起来一蹦一跳', rarity: 'common', look: { body: 'biped', color: '#e8b54a', belly: '#fff0c8', accent: '#d47a3a', features: ['feathers', 'sickle'] } },
  { id: 'duck', name: '鸭嘴龙', trait: '嘴巴扁扁像小鸭子', rarity: 'common', look: { body: 'biped', color: '#8fb6e8', belly: '#e6f0ff', accent: '#f7c46c', features: ['bill'] } },
  { id: 'proto', name: '原角龙', trait: '爱在沙地里打滚', rarity: 'common', look: { body: 'quad', color: '#e4b98a', belly: '#fbecd8', accent: '#c98d5a', features: ['smallFrill'] } },
  { id: 'compy', name: '美颌龙', trait: '小得能站在手心', rarity: 'common', look: { body: 'biped', color: '#a7d36a', belly: '#effad9', accent: '#6fae3a', features: ['tiny'] } },
  { id: 'ovi', name: '窃蛋龙', trait: '其实是个好妈妈', rarity: 'common', look: { body: 'biped', color: '#f2a7a0', belly: '#ffe9e5', accent: '#e0605a', features: ['beakCrest', 'feathers'] } },

  { id: 'ankylo', name: '甲龙', trait: '尾巴像一把小锤子', rarity: 'rare', look: { body: 'quad', color: '#9cba6a', belly: '#edf3d8', accent: '#c8d98e', features: ['armor', 'club'] } },
  { id: 'para', name: '副栉龙', trait: '头顶有个小喇叭', rarity: 'rare', look: { body: 'biped', color: '#6fb8c9', belly: '#e2f5f8', accent: '#f08a5d', features: ['tubeCrest'] } },
  { id: 'pachy', name: '肿头龙', trait: '脑袋硬得像头盔', rarity: 'rare', look: { body: 'biped', color: '#c9a27a', belly: '#f6e9da', accent: '#8e6a4a', features: ['dome'] } },
  { id: 'iguano', name: '禽龙', trait: '大拇指上有尖刺', rarity: 'rare', look: { body: 'biped', color: '#86b06f', belly: '#eaf4dc', accent: '#5c8a48', features: ['thumb'] } },
  { id: 'cory', name: '冠龙', trait: '头上戴着小红冠', rarity: 'rare', look: { body: 'biped', color: '#f3c66a', belly: '#fff3d1', accent: '#e8574f', features: ['comb'] } },
  { id: 'plesio', name: '蛇颈龙', trait: '在海里游得飞快', rarity: 'rare', look: { body: 'plesio', color: '#5aa6d6', belly: '#dff1fb', accent: '#3a7fb0' } },

  { id: 'spino', name: '棘龙', trait: '背上有一面大帆', rarity: 'epic', look: { body: 'biped', color: '#4fa38c', belly: '#dff3ea', accent: '#f08c4a', features: ['sail', 'teeth'] } },
  { id: 'ptera', name: '无齿翼龙', trait: '张开翅膀去滑翔', rarity: 'epic', look: { body: 'flyer', color: '#8a9bd8', belly: '#e8ecfb', accent: '#b6c2ef' } },
  { id: 'diplo', name: '梁龙', trait: '尾巴像长长的鞭子', rarity: 'epic', look: { body: 'longneck', color: '#9fc46a', belly: '#eef6dc', accent: '#6d9a3c', features: ['longTail'] } },
  { id: 'mosa', name: '沧龙', trait: '大海里的大个子', rarity: 'epic', look: { body: 'mosa', color: '#3f7fb5', belly: '#d8eaf8', accent: '#2a5f8c' } },
  { id: 'therizino', name: '镰刀龙', trait: '爪子像三把大镰刀', rarity: 'epic', look: { body: 'biped', color: '#b49ad6', belly: '#f1eafa', accent: '#7f62b0', features: ['bigClaws', 'feathers'] } },

  { id: 'deino', name: '恐爪龙', trait: '脚上有一把弯弯爪', rarity: 'legendary', look: { body: 'biped', color: '#5d6fb8', belly: '#e3e7fa', accent: '#f2b84a', features: ['sickle', 'feathers', 'teeth'] } },
  { id: 'giga', name: '南方巨兽龙', trait: '比霸王龙还要大', rarity: 'legendary', look: { body: 'biped', color: '#c0564a', belly: '#fadcd4', accent: '#8a2f28', features: ['teeth', 'bigHead', 'armor'], mouth: 'open' } },
  { id: 'quetzal', name: '风神翼龙', trait: '翅膀比小飞机还宽', rarity: 'legendary', look: { body: 'flyer', color: '#e0a24a', belly: '#fff0d4', accent: '#e8664a' } },

  { id: 'rainbow', name: '彩虹小翼龙', trait: '翅膀闪着彩虹光', rarity: 'hidden', look: { body: 'flyer', color: '#f5a8c8', belly: '#fff0f6', accent: '#d68ab8', features: ['rainbow', 'sparkle'] } },
];

export const cardById = (id: string) => CARDS.find((c) => c.id === id)!;
