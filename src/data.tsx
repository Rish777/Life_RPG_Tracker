import { 
  Coffee, Gamepad2, Headphones, Flame, Book, Plane, Pizza, 
  Film, Music, Heart, Star, Sparkles, Zap, Gift, Target,
  Dumbbell, Brain, HeartHandshake, Sunrise, Moon, Cloud,
  Sword, Shield, Crown, Wand2, Hexagon, Coins
} from 'lucide-react';
import React from 'react';

export type Category = 'strength' | 'intelligence' | 'charisma';
export type Rarity = 'common' | 'rare' | 'unique';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  category: Category;
  xpReward: number;
  goldReward: number;
}

export interface ShopItem {
  id: string;
  title: string;
  cost: number;
  icon: React.ReactNode;
  rarity: Rarity;
}

export interface QuestTemplate {
  title: string;
  category: Category;
  xpReward: number;
  goldReward: number;
}

export interface VirtualGear {
  id: string;
  name: string;
  description: string;
  cost: number;
  icon: React.ReactNode;
  effect: { type: 'damage_mult' | 'xp_mult' | 'gold_mult'; value: number };
  rarity: Rarity;
}

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  maxLevel: number;
  icon: React.ReactNode;
}

// 50+ Random Quests
export const QUEST_POOL: QuestTemplate[] = [
  // STRENGTH
  { title: 'Drink 2L of water', category: 'strength', xpReward: 20, goldReward: 5 },
  { title: 'Do 50 pushups', category: 'strength', xpReward: 50, goldReward: 15 },
  { title: 'Go for a 30-min walk', category: 'strength', xpReward: 40, goldReward: 10 },
  { title: 'Stretch for 10 minutes', category: 'strength', xpReward: 25, goldReward: 5 },
  { title: 'Get 8 hours of sleep', category: 'strength', xpReward: 60, goldReward: 20 },
  { title: 'Eat a healthy breakfast', category: 'strength', xpReward: 30, goldReward: 10 },
  { title: 'No sugar for a day', category: 'strength', xpReward: 80, goldReward: 30 },
  { title: 'Meal prep for tomorrow', category: 'strength', xpReward: 45, goldReward: 15 },
  { title: 'Try a new workout', category: 'strength', xpReward: 70, goldReward: 25 },
  { title: 'Stand while working (1 hr)', category: 'strength', xpReward: 35, goldReward: 10 },
  { title: 'Run 5 kilometers', category: 'strength', xpReward: 100, goldReward: 40 },
  { title: 'Take a cold shower', category: 'strength', xpReward: 60, goldReward: 20 },
  { title: 'Do 100 squats', category: 'strength', xpReward: 80, goldReward: 30 },
  { title: 'Go to the gym', category: 'strength', xpReward: 90, goldReward: 35 },
  { title: 'Eat 3 servings of veggies', category: 'strength', xpReward: 40, goldReward: 15 },
  
  // INTELLIGENCE
  { title: 'Read 10 pages of a book', category: 'intelligence', xpReward: 40, goldReward: 15 },
  { title: 'Learn a new coding concept', category: 'intelligence', xpReward: 60, goldReward: 20 },
  { title: 'Meditate for 10 mins', category: 'intelligence', xpReward: 30, goldReward: 10 },
  { title: 'Listen to an educational podcast', category: 'intelligence', xpReward: 45, goldReward: 15 },
  { title: 'Review your weekly goals', category: 'intelligence', xpReward: 25, goldReward: 5 },
  { title: 'Solve a LeetCode problem', category: 'intelligence', xpReward: 80, goldReward: 30 },
  { title: 'Watch a tech documentary', category: 'intelligence', xpReward: 50, goldReward: 20 },
  { title: 'Write a journal entry', category: 'intelligence', xpReward: 35, goldReward: 10 },
  { title: 'Organize your workspace', category: 'intelligence', xpReward: 40, goldReward: 15 },
  { title: 'Plan tomorrow', category: 'intelligence', xpReward: 30, goldReward: 10 },
  { title: 'Deep work session (2 hrs)', category: 'intelligence', xpReward: 100, goldReward: 40 },
  { title: 'Read a tech article', category: 'intelligence', xpReward: 20, goldReward: 5 },
  { title: 'Update your resume', category: 'intelligence', xpReward: 70, goldReward: 25 },
  { title: 'Learn 5 new words', category: 'intelligence', xpReward: 25, goldReward: 10 },
  { title: 'Do a brain puzzle (Sudoku)', category: 'intelligence', xpReward: 30, goldReward: 10 },

  // CHARISMA
  { title: 'Call a family member', category: 'charisma', xpReward: 50, goldReward: 20 },
  { title: 'Compliment a stranger', category: 'charisma', xpReward: 60, goldReward: 25 },
  { title: 'Catch up with a friend', category: 'charisma', xpReward: 40, goldReward: 15 },
  { title: 'Post on LinkedIn', category: 'charisma', xpReward: 45, goldReward: 15 },
  { title: 'Smile at 5 people today', category: 'charisma', xpReward: 30, goldReward: 10 },
  { title: 'Help someone with a problem', category: 'charisma', xpReward: 80, goldReward: 30 },
  { title: 'Say thank you to a barista', category: 'charisma', xpReward: 20, goldReward: 5 },
  { title: 'Attend a social event/meetup', category: 'charisma', xpReward: 100, goldReward: 40 },
  { title: 'Leave a positive review online', category: 'charisma', xpReward: 25, goldReward: 10 },
  { title: 'Make small talk with a neighbor', category: 'charisma', xpReward: 35, goldReward: 15 },
  { title: 'Donate to a charity', category: 'charisma', xpReward: 90, goldReward: 35 },
  { title: 'Send an appreciation text', category: 'charisma', xpReward: 30, goldReward: 10 },
  { title: 'Listen actively without interrupting', category: 'charisma', xpReward: 50, goldReward: 20 },
  { title: 'Buy coffee for a coworker', category: 'charisma', xpReward: 60, goldReward: 25 },
  { title: 'Introduce two people you know', category: 'charisma', xpReward: 70, goldReward: 30 }
];

export const SHOP_ITEMS: ShopItem[] = [
  // COMMON
  { id: 'c1', title: 'Buy a Specialty Coffee', cost: 50, icon: <Coffee size={24} />, rarity: 'common' },
  { id: 'c2', title: '1 Hour Gaming', cost: 100, icon: <Gamepad2 size={24} />, rarity: 'common' },
  { id: 'c3', title: 'Watch 1 YouTube Video', cost: 30, icon: <Film size={24} />, rarity: 'common' },
  { id: 'c4', title: 'Eat a sweet treat', cost: 60, icon: <Pizza size={24} />, rarity: 'common' },
  { id: 'c5', title: 'Take a 20 min nap', cost: 40, icon: <Moon size={24} />, rarity: 'common' },
  // RARE
  { id: 'r1', title: 'New Spotify Playlist', cost: 300, icon: <Headphones size={24} />, rarity: 'rare' },
  { id: 'r2', title: 'Cheat Meal (Pizza!)', cost: 500, icon: <Pizza size={24} />, rarity: 'rare' },
  { id: 'r3', title: 'Go to the movies', cost: 600, icon: <Film size={24} />, rarity: 'rare' },
  { id: 'r4', title: 'Order takeout for dinner', cost: 700, icon: <Pizza size={24} />, rarity: 'rare' },
  { id: 'r5', title: 'Buy an indie video game', cost: 900, icon: <Gamepad2 size={24} />, rarity: 'rare' },
  // UNIQUE
  { id: 'u1', title: 'Take a Full Day Off', cost: 5000, icon: <Plane size={24} />, rarity: 'unique' },
  { id: 'u2', title: 'Buy a AAA Video Game', cost: 3500, icon: <Gamepad2 size={24} />, rarity: 'unique' },
  { id: 'u3', title: 'Fancy Dinner Date', cost: 4000, icon: <HeartHandshake size={24} />, rarity: 'unique' },
  { id: 'u4', title: 'Go on a weekend trip', cost: 10000, icon: <Plane size={24} />, rarity: 'unique' },
  { id: 'u5', title: 'Buy a new piece of tech', cost: 8000, icon: <Zap size={24} />, rarity: 'unique' }
];

export const VIRTUAL_GEAR: VirtualGear[] = [
  { id: 'g1', name: 'Iron Sword', description: '+20% Damage to Bosses', cost: 300, icon: <Sword size={24} />, effect: { type: 'damage_mult', value: 0.2 }, rarity: 'common' },
  { id: 'g2', name: 'Amulet of Focus', description: '+15% XP Gain', cost: 600, icon: <Hexagon size={24} />, effect: { type: 'xp_mult', value: 0.15 }, rarity: 'rare' },
  { id: 'g3', name: 'Midas Ring', description: '+20% Gold Gain', cost: 800, icon: <Crown size={24} />, effect: { type: 'gold_mult', value: 0.2 }, rarity: 'rare' },
  { id: 'g4', name: 'Demon Slayer Blade', description: '+50% Damage to Bosses', cost: 1500, icon: <Flame size={24} />, effect: { type: 'damage_mult', value: 0.5 }, rarity: 'unique' },
  { id: 'g5', name: 'Wand of Wisdom', description: '+30% XP Gain', cost: 2000, icon: <Wand2 size={24} />, effect: { type: 'xp_mult', value: 0.3 }, rarity: 'unique' }
];

export const SKILL_TREE: SkillNode[] = [
  { id: 'bargain', name: 'Haggler', description: 'Reduces shop and gear costs by 10% per level.', maxLevel: 3, icon: <Coins size={32} /> },
  { id: 'heavyStriker', name: 'Heavy Striker', description: 'Increases base damage to bosses by 15% per level.', maxLevel: 3, icon: <Sword size={32} /> },
  { id: 'petWhisperer', name: 'Pet Whisperer', description: 'Increases the max happiness multiplier of your pet by 10% per level.', maxLevel: 2, icon: <Heart size={32} /> },
  { id: 'ironStomach', name: 'Iron Stomach', description: 'Your pet loses hunger 25% slower per level.', maxLevel: 2, icon: <Shield size={32} /> }
];

export const generateDailyQuests = (): Task[] => {
  const shuffled = [...QUEST_POOL].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 5).map(q => ({
    id: Math.random().toString(36).substring(7),
    title: q.title,
    category: q.category,
    completed: false,
    xpReward: q.xpReward,
    goldReward: q.goldReward
  }));
};
