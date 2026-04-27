import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { 
  Sword, Shield, Coins, Sparkles, Plus, 
  Check, Trash2, Zap, Heart, RotateCcw,
  Star, Bone, Brain, Skull
} from 'lucide-react';
import type { 
  Category, ShopItem, VirtualGear, Task
} from './data';
import { 
  SHOP_ITEMS, generateDailyQuests, VIRTUAL_GEAR, SKILL_TREE 
} from './data';
import './App.css';

interface Notification {
  id: string;
  message: string;
  icon: React.ReactNode;
}

interface Boss {
  name: string;
  maxHp: number;
  hp: number;
  level: number;
  icon: React.ReactNode;
}

const loadState = () => {
  const saved = localStorage.getItem('life_rpg_save');
  if (saved) {
    try { return JSON.parse(saved); } 
    catch (e) { console.error("Failed to parse save", e); }
  }
  return null;
};

function App() {
  const savedState = loadState();
  const today = new Date().toDateString();

  // Basic Stats
  const [level, setLevel] = useState<number>(savedState?.level ?? 1);
  const [xp, setXp] = useState<number>(savedState?.xp ?? 0);
  const [maxXp, setMaxXp] = useState<number>(savedState?.maxXp ?? 100);
  const [hp, setHp] = useState<number>(savedState?.hp ?? 100);
  const [maxHp, setMaxHp] = useState<number>(savedState?.maxHp ?? 100);
  const [gold, setGold] = useState<number>(savedState?.gold ?? 0);
  const [stats, setStats] = useState<any>(savedState?.stats ?? { strength: 0, intelligence: 0, charisma: 0 });

  // New RPG Mechanics
  const [skillPoints, setSkillPoints] = useState<number>(savedState?.skillPoints ?? 0);
  const [skills, setSkills] = useState<any>(savedState?.skills ?? { bargain: 0, heavyStriker: 0, petWhisperer: 0, ironStomach: 0 });
  const [inventory, setInventory] = useState<string[]>(savedState?.inventory ?? []);
  const [equippedGear, setEquippedGear] = useState<string | null>(savedState?.equippedGear ?? null);
  const [petHunger, setPetHunger] = useState<number>(savedState?.petHunger ?? 100);
  const [hasSeenTutorial, setHasSeenTutorial] = useState<boolean>(savedState?.hasSeenTutorial ?? false);
  const [tutorialStep, setTutorialStep] = useState(0);

  // Quests & UI
  const [lastLoginDate, setLastLoginDate] = useState(savedState?.lastLoginDate ?? today);
  const [tasks, setTasks] = useState<Task[]>(savedState?.tasks ?? generateDailyQuests());
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskCategory, setNewTaskCategory] = useState<Category>('strength');
  const [newTaskType, setNewTaskType] = useState<'good' | 'bad'>('good');
  const [activeTab, setActiveTab] = useState<'quests' | 'shop' | 'gear' | 'skills'>('quests');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isResetting, setIsResetting] = useState(false);
  const [resetCount, setResetCount] = useState(savedState?.resetCount ?? 0);

  // Boss
  const [bossIndex, setBossIndex] = useState(savedState?.bossIndex ?? 0);
  const [boss, setBoss] = useState<Boss>(savedState?.boss ?? {
    name: 'The Procrastination Dragon',
    maxHp: 300,
    hp: 300,
    level: 1,
    icon: null
  });

  // Calculate Active Multipliers based on interactions
  const equippedItem = VIRTUAL_GEAR.find(g => g.id === equippedGear);
  
  const getPetMultiplier = () => {
    let mult = 0;
    const petWhispererBonus = skills.petWhisperer * 0.1;
    if (petHunger > 80) mult = 0.5 + petWhispererBonus;
    else if (petHunger > 50) mult = 0.2 + petWhispererBonus;
    return mult;
  };

  const xpMultiplier = 1 + getPetMultiplier() + (equippedItem?.effect.type === 'xp_mult' ? equippedItem.effect.value : 0);
  const goldMultiplier = 1 + getPetMultiplier() + (equippedItem?.effect.type === 'gold_mult' ? equippedItem.effect.value : 0);
  const damageMultiplier = 1 + (skills.heavyStriker * 0.15) + (equippedItem?.effect.type === 'damage_mult' ? equippedItem.effect.value : 0);
  const shopDiscount = 1 - (skills.bargain * 0.10);

  // Daily quest generation & Missed Quests Penalty
  useEffect(() => {
    if (lastLoginDate !== today) {
      setTasks(prevTasks => {
        const missedQuests = prevTasks.filter(t => !t.completed && t.type !== 'bad').length;
        if (missedQuests > 0) {
          const damage = missedQuests * 15;
          setHp(h => h - damage);
          addNotification(`The Boss attacked while you rested! Lost ${damage} HP from ${missedQuests} missed quests.`, <Skull className="text-danger" />);
        }

        // Preserve bad habits, refresh good ones
        const badHabits = prevTasks.filter(t => t.type === 'bad');
        const resetBadHabits = badHabits.map(t => ({ ...t, completed: false }));
        
        return [...resetBadHabits, ...generateDailyQuests()];
      });
      setLastLoginDate(today);
      addNotification("A new day! Fresh quests have arrived.", <Sparkles className="text-gradient" />);
    }
  }, [lastLoginDate, today]);

  // Save State
  useEffect(() => {
    const stateToSave = {
      level, xp, maxXp, hp, maxHp, gold, stats, bossIndex, 
      boss: { ...boss, icon: null }, tasks, resetCount, lastLoginDate,
      skillPoints, skills, inventory, equippedGear, petHunger, hasSeenTutorial
    };
    localStorage.setItem('life_rpg_save', JSON.stringify(stateToSave));
  }, [level, xp, maxXp, hp, maxHp, gold, stats, bossIndex, boss, tasks, resetCount, lastLoginDate, skillPoints, skills, inventory, equippedGear, petHunger, hasSeenTutorial]);

  // Level up logic
  useEffect(() => {
    if (xp >= maxXp) {
      setLevel(l => l + 1);
      setXp(x => x - maxXp);
      setMaxXp(m => Math.floor(m * 1.5));
      setMaxHp(m => m + 20);
      setHp(maxHp + 20);
      setSkillPoints(sp => sp + 1);
      addNotification('Level Up! You gained 1 Skill Point.', <Sparkles className="text-gradient" />);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  }, [xp, maxXp, maxHp]);

  // Boss defeated logic
  useEffect(() => {
    if (boss.hp <= 0 && boss.maxHp > 0) { // Check maxHp > 0 to prevent ghost triggering
      confetti({ particleCount: 150, spread: 80, origin: { y: 0.6 }, colors: ['#ff4565', '#ffd700'] });
      addNotification(`Defeated ${boss.name}!`, <Sword className="text-gradient" />);
      setGold(g => g + Math.floor(100 * boss.level * goldMultiplier));
      setXp(x => x + Math.floor(200 * boss.level * xpMultiplier));
      
      setTimeout(() => {
        const nextIndex = bossIndex === -1 ? 0 : bossIndex + 1; // Return to normal boss if it was the curse
        const newLevel = boss.level + 1;
        setBossIndex(nextIndex);
        setBoss({
          name: `Boss Lvl ${newLevel}`,
          maxHp: 300 * newLevel,
          hp: 300 * newLevel,
          level: newLevel,
          icon: <Sword size={48} />
        });
      }, 1500);
    }
  }, [boss.hp, boss.name, boss.level, bossIndex, goldMultiplier, xpMultiplier]);

  // Fainting Logic
  useEffect(() => {
    if (hp <= 0 && maxHp > 0) {
      addNotification("You fainted! Lost 20% Gold and current XP.", <Skull className="text-danger" />);
      setHp(maxHp);
      setGold(g => Math.floor(g * 0.8));
      setXp(0);
    }
  }, [hp, maxHp]);

  const addNotification = (message: string, icon: React.ReactNode) => {
    const id = Math.random().toString(36).substring(7);
    setNotifications(prev => [...prev, { id, message, icon }]);
    setTimeout(() => { setNotifications(prev => prev.filter(n => n.id !== id)); }, 3000);
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    setTasks(prev => [{
      id: Math.random().toString(36).substring(7),
      title: newTaskTitle,
      completed: false,
      category: newTaskCategory,
      type: newTaskType,
      xpReward: newTaskType === 'bad' ? 0 : Math.floor(Math.random() * 30) + 10,
      goldReward: newTaskType === 'bad' ? 0 : Math.floor(Math.random() * 10) + 5
    }, ...prev]);
    setNewTaskTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(task => {
      if (task.id === id) {
        if (task.type === 'bad') {
          if (!task.completed) {
            const damage = 20;
            setHp(h => h - damage);
            addNotification(`Bad habit triggered! You took ${damage} damage.`, <Skull className="text-danger" />);
          }
          return { ...task, completed: !task.completed };
        }

        if (!task.completed) {
          // Completing task
          const earnedXp = Math.floor(task.xpReward * xpMultiplier);
          const earnedGold = Math.floor(task.goldReward * goldMultiplier);
          
          setXp(x => x + earnedXp);
          setGold(g => g + earnedGold);
          setStats((s: any) => ({ ...s, [task.category]: s[task.category] + 1 }));
          
          // Pet Hunger drops
          const hungerDrop = 10 * (1 - (skills.ironStomach * 0.25));
          setPetHunger(p => Math.max(0, p - hungerDrop));
          
          // Damage Boss
          const damage = Math.floor((task.xpReward * 2) * damageMultiplier);
          setBoss(b => ({ ...b, hp: Math.max(0, b.hp - damage) }));
          
          addNotification(`+${earnedXp} XP, -${damage} Boss HP`, <Zap className="reward-xp" />);
        } else {
          // Reverting task (ignores multipliers for simplicity)
          setXp(x => Math.max(0, x - task.xpReward));
          setGold(g => Math.max(0, g - task.goldReward));
          setStats((s: any) => ({ ...s, [task.category]: Math.max(0, s[task.category] - 1) }));
          setBoss(b => ({ ...b, hp: Math.min(b.maxHp, b.hp + task.xpReward * 2) }));
        }
        return { ...task, completed: !task.completed };
      }
      return task;
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const feedPet = () => {
    if (gold >= 10 && petHunger < 100) {
      setGold(g => g - 10);
      setPetHunger(p => Math.min(100, p + 20));
      addNotification("Pet fed! +20 Hunger", <Heart className="text-danger" />);
    }
  };

  const buyItem = (item: ShopItem | VirtualGear, isGear: boolean = false) => {
    const actualCost = Math.floor(item.cost * shopDiscount);
    if (gold >= actualCost) {
      setGold(g => g - actualCost);
      if (isGear) {
        setInventory(prev => [...prev, item.id]);
        addNotification(`Obtained ${'title' in item ? item.title : item.name}`, <Star className="text-gradient" />);
      } else {
        addNotification(`Purchased ${'title' in item ? item.title : item.name}`, <Coins className="reward-gold" />);
      }
    }
  };

  const upgradeSkill = (skillId: keyof typeof skills, cost: number) => {
    if (skillPoints >= cost) {
      setSkillPoints(sp => sp - cost);
      setSkills((s: any) => ({ ...s, [skillId]: s[skillId] + 1 }));
      addNotification("Skill Upgraded!", <Brain className="text-gradient" />);
    }
  };

  const toggleEquip = (gearId: string) => {
    if (equippedGear === gearId) setEquippedGear(null);
    else setEquippedGear(gearId);
  };

  const resetGame = () => {
    if (!isResetting) {
      setIsResetting(true);
      setTimeout(() => setIsResetting(false), 3000);
      return;
    }
    setIsResetting(false);
    const newResetCount = resetCount + 1;
    setResetCount(newResetCount);
    
    setLevel(1); setXp(0); setMaxXp(100); setHp(100); setMaxHp(100);
    setStats({ strength: 0, intelligence: 0, charisma: 0 });
    setSkillPoints(0); setSkills({ bargain: 0, heavyStriker: 0, petWhisperer: 0, ironStomach: 0 });
    setInventory([]); setEquippedGear(null); setPetHunger(100);
    setTasks(generateDailyQuests());
    
    if (newResetCount >= 3) {
      setGold(-100); setBossIndex(-1);
      setBoss({ name: 'The Demon of Regret', maxHp: 999, hp: 999, level: 99, icon: <Skull size={48} /> });
      addNotification(`Timeline ${newResetCount}: The universe remembers. You start in debt.`, <Skull className="text-secondary" />);
    } else {
      setGold(0); setBossIndex(0);
      setBoss({ name: 'Tutorial Boss', maxHp: 300, hp: 300, level: 1, icon: <Sword size={48} /> });
      addNotification(`Timeline reset. (${3 - newResetCount} safe resets left)`, <RotateCcw className="text-secondary" />);
    }
  };

  const TUTORIAL_STEPS = [
    { title: 'Welcome, Agent', desc: 'Welcome to Nexus Protocol. Your daily life is now an RPG. Complete real-world tasks to earn XP and Gold.', icon: <Sword size={40} /> },
    { title: 'Defeat the Boss', desc: 'Every task you complete deals damage to the current Boss. Defeat them to earn massive rewards!', icon: <Skull size={40} /> },
    { title: 'Feed Your Pet', desc: 'Don\'t let your virtual pet starve! A well-fed pet multiplies your XP and Gold gains by up to 50%.', icon: <Heart size={40} /> },
    { title: 'Level Up & Skills', desc: 'Leveling up grants you Skill Points (SP). Spend them in the Skill Tree to unlock powerful perks.', icon: <Brain size={40} /> },
    { title: 'Treat Yourself', desc: 'Spend your hard-earned Gold in the Shop on real-life rewards or permanent Virtual Gear. Good luck!', icon: <Coins size={40} /> }
  ];

  return (
    <>
    <div className="app-container">
      
      {/* Tutorial Modal */}
      <AnimatePresence>
        {!hasSeenTutorial && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="modal-overlay"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="modal-content"
            >
              <div className="tutorial-icon">
                {TUTORIAL_STEPS[tutorialStep].icon}
              </div>
              <h2 className="text-gradient" style={{fontSize: '2rem'}}>{TUTORIAL_STEPS[tutorialStep].title}</h2>
              <p style={{fontSize: '1.1rem', color: 'var(--text-secondary)', lineHeight: '1.5'}}>
                {TUTORIAL_STEPS[tutorialStep].desc}
              </p>
              
              <div className="tutorial-dots">
                {TUTORIAL_STEPS.map((_, i) => (
                  <div key={i} className={`tutorial-dot ${i === tutorialStep ? 'active' : ''}`} />
                ))}
              </div>

              <div className="modal-btn-row">
                {tutorialStep > 0 ? (
                  <button className="btn-primary" style={{background: 'var(--surface-color)', border: '1px solid var(--surface-border)'}} onClick={() => setTutorialStep(s => s - 1)}>
                    Back
                  </button>
                ) : <div />}
                
                {tutorialStep < TUTORIAL_STEPS.length - 1 ? (
                  <button className="btn-primary" onClick={() => setTutorialStep(s => s + 1)}>
                    Next
                  </button>
                ) : (
                  <button className="btn-primary" onClick={() => setHasSeenTutorial(true)}>
                    Start Playing
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Panel: Character Stats */}
      <motion.aside initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} className="glass stats-panel">
        <div className="avatar-container">
          <motion.div whileHover={{ scale: 1.05 }} className="avatar">
            <Sword size={48} className="text-gradient" />
          </motion.div>
          <div className="level-badge">Level {level}</div>
          <h2>Nexus Agent</h2>
        </div>

        <div className="stat-bar-container">
          <div className="stat-label"><span>HP</span><span>{hp} / {maxHp}</span></div>
          <div className="stat-bar"><div className="stat-fill hp" style={{ width: `${(hp / maxHp) * 100}%` }}></div></div>
        </div>
        <div className="stat-bar-container">
          <div className="stat-label"><span>XP</span><span>{xp} / {maxXp}</span></div>
          <div className="stat-bar"><div className="stat-fill xp" style={{ width: `${(xp / maxXp) * 100}%` }}></div></div>
        </div>

        {/* Pet System */}
        <div className="pet-container">
          <div className="pet-avatar">
            <Bone size={32} />
          </div>
          <div style={{ width: '100%' }}>
            <div className="stat-label" style={{ fontSize: '0.8rem' }}>
              <span>Pet Hunger</span>
              <span>{Math.round(petHunger)}%</span>
            </div>
            <div className="stat-bar"><div className="stat-fill" style={{ background: 'var(--gold-color)', width: `${petHunger}%` }}></div></div>
          </div>
          <button className="pet-feed-btn" onClick={feedPet} disabled={gold < 10 || petHunger >= 100}>
            Feed Pet (10 Gold)
          </button>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            Bonus: +{Math.round(getPetMultiplier() * 100)}% XP/Gold
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-secondary" style={{fontSize: '0.8rem', marginTop: 'auto'}}>
          <Shield size={14} /> Defense: {level * 2 + stats.strength}
        </div>
        <button className="reset-btn" onClick={resetGame} style={{ background: isResetting ? 'var(--accent-danger)' : '', color: isResetting ? 'var(--bg-color)' : '' }}>
          <RotateCcw size={16} /> {isResetting ? "Are you sure? Click again!" : "Reset Progress"}
        </button>
      </motion.aside>

      {/* Right Panel: Main Content */}
      <main className="main-content">
        <motion.header initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="header">
          <h1 className="text-gradient">Nexus Protocol</h1>
          <div className="flex gap-4">
            <div className="glass currency-display sp-display" title="Skill Points">
              <Brain size={24} /> <span>{skillPoints} SP</span>
            </div>
            <div className="glass currency-display" title="Gold">
              <Coins size={24} /> <span>{gold}</span>
            </div>
          </div>
        </motion.header>

        {/* Active Boss Battle */}
        <AnimatePresence mode="popLayout">
          {boss.hp > 0 && (
            <motion.div key={boss.name} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 1.1, opacity: 0, filter: 'blur(10px)' }} className="glass boss-container">
              <div className="boss-avatar">{boss.icon || <Sword size={48}/>}</div>
              <div className="boss-info">
                <div className="boss-title">{boss.name} <span>Lvl {boss.level}</span></div>
                <div className="stat-bar-container">
                  <div className="stat-bar"><div className="stat-fill hp" style={{ width: `${(boss.hp / boss.maxHp) * 100}%` }}></div></div>
                </div>
                <div className="boss-hp-text">{Math.round(boss.hp)} / {boss.maxHp} HP</div>
                {bossIndex === -1 && (
                  <div style={{ color: 'var(--accent-danger)', fontWeight: 'bold', fontSize: '0.9rem', marginTop: '0.25rem' }}>
                    "Running away again? Pathetic. Your debts carry over to this life."
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="tabs">
          <button className={`tab ${activeTab === 'quests' ? 'active' : ''}`} onClick={() => setActiveTab('quests')}>
            Quests {activeTab === 'quests' && <motion.div layoutId="indicator" className="tab-indicator" />}
          </button>
          <button className={`tab ${activeTab === 'shop' ? 'active' : ''}`} onClick={() => setActiveTab('shop')}>
            Shop {activeTab === 'shop' && <motion.div layoutId="indicator" className="tab-indicator" />}
          </button>
          <button className={`tab ${activeTab === 'gear' ? 'active' : ''}`} onClick={() => setActiveTab('gear')}>
            Gear & Inventory {activeTab === 'gear' && <motion.div layoutId="indicator" className="tab-indicator" />}
          </button>
          <button className={`tab ${activeTab === 'skills' ? 'active' : ''}`} onClick={() => setActiveTab('skills')}>
            Skill Tree {activeTab === 'skills' && <motion.div layoutId="indicator" className="tab-indicator" />}
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'quests' && (
            <motion.div key="quests" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <form onSubmit={addTask} className="add-task-form mb-6">
                <input type="text" className="task-input" placeholder="New custom quest or habit..." value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} />
                <select className="category-select" value={newTaskCategory} onChange={(e) => setNewTaskCategory(e.target.value as Category)}>
                  <option value="strength">Strength</option>
                  <option value="intelligence">Intelligence</option>
                  <option value="charisma">Charisma</option>
                </select>
                <select className="category-select" value={newTaskType} onChange={(e) => setNewTaskType(e.target.value as 'good' | 'bad')}>
                  <option value="good">Good Habit</option>
                  <option value="bad">Bad Habit</option>
                </select>
                <button type="submit" className="btn-primary"><Plus size={20} /> Add</button>
              </form>

              <div className="task-list">
                {tasks.map(task => (
                  <motion.div key={task.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9, height: 0 }} className="task-item">
                    <div className="task-content">
                      <div className={`task-checkbox ${task.completed ? 'completed' : ''}`} onClick={() => toggleTask(task.id)}>
                        <Check size={16} />
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className={`task-title ${task.completed ? 'completed' : ''}`} style={task.type === 'bad' ? { color: 'var(--accent-danger)' } : {}}>{task.title}</span>
                        <span className={`task-category-badge ${task.category}`}>{task.category} {task.type === 'bad' && '(Penalty)'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {task.type === 'bad' ? (
                        <div className="task-rewards" style={{ color: 'var(--accent-danger)' }}>
                           <Skull size={14} /> -20 HP
                        </div>
                      ) : (
                        <div className="task-rewards">
                          <span className="reward-xp"><Zap size={14} /> {Math.floor(task.xpReward * xpMultiplier)}</span>
                          <span className="reward-gold"><Coins size={14} /> {Math.floor(task.goldReward * goldMultiplier)}</span>
                        </div>
                      )}
                      <button className="delete-btn" onClick={() => deleteTask(task.id)}><Trash2 size={18} /></button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'shop' && (
            <motion.div key="shop" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="shop-grid">
              {SHOP_ITEMS.map(item => (
                <div key={item.id} className={`glass shop-item ${item.rarity}`}>
                  <div className={`rarity-badge ${item.rarity}`}>{item.rarity}</div>
                  <div className="shop-icon">{item.icon}</div>
                  <h3 style={{fontSize: '1.1rem'}}>{item.title}</h3>
                  <button className="shop-buy-btn" onClick={() => buyItem(item)} disabled={gold < Math.floor(item.cost * shopDiscount)}>
                    <Coins size={18} className="reward-gold" /> {Math.floor(item.cost * shopDiscount)} Gold
                  </button>
                </div>
              ))}
            </motion.div>
          )}

          {activeTab === 'gear' && (
            <motion.div key="gear" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <h2 className="mb-6">Virtual Gear Shop</h2>
              <div className="shop-grid mb-6">
                {VIRTUAL_GEAR.map(gear => {
                  const isOwned = inventory.includes(gear.id);
                  return (
                    <div key={gear.id} className={`glass shop-item ${gear.rarity}`}>
                      <div className={`rarity-badge ${gear.rarity}`}>{gear.rarity}</div>
                      <div className="shop-icon">{gear.icon}</div>
                      <h3 style={{fontSize: '1.1rem', marginBottom: '0'}}>{gear.name}</h3>
                      <p style={{fontSize: '0.8rem', color: 'var(--text-secondary)', minHeight: '40px'}}>{gear.description}</p>
                      
                      {isOwned ? (
                        <button 
                          className={`inventory-equip-btn ${equippedGear === gear.id ? 'equipped' : ''}`}
                          onClick={() => toggleEquip(gear.id)}
                        >
                          {equippedGear === gear.id ? 'Equipped' : 'Equip'}
                        </button>
                      ) : (
                        <button className="shop-buy-btn" onClick={() => buyItem(gear, true)} disabled={gold < Math.floor(gear.cost * shopDiscount)}>
                          <Coins size={18} className="reward-gold" /> {Math.floor(gear.cost * shopDiscount)} Gold
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === 'skills' && (
            <motion.div key="skills" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="skill-grid">
                {SKILL_TREE.map(skill => {
                  const currentLevel = skills[skill.id as keyof typeof skills];
                  const isMaxed = currentLevel >= skill.maxLevel;
                  return (
                    <div key={skill.id} className={`glass skill-node ${isMaxed ? 'maxed' : ''}`}>
                      <div className="skill-icon">{skill.icon}</div>
                      <h3>{skill.name}</h3>
                      <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>{skill.description}</p>
                      <div className="skill-progress">Level {currentLevel} / {skill.maxLevel}</div>
                      <button 
                        className="skill-buy-btn" 
                        onClick={() => upgradeSkill(skill.id as keyof typeof skills, 1)}
                        disabled={isMaxed || skillPoints < 1}
                      >
                        {isMaxed ? 'Max Level' : 'Upgrade (1 SP)'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <div className="notifications-container">
        <AnimatePresence>
          {notifications.map(note => (
            <motion.div key={note.id} initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 100 }} className="notification">
              {note.icon} <span>{note.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>

    <footer className="app-footer">
      <p>&copy; {new Date().getFullYear()} Nexus Protocol. All Rights Reserved.</p>
      <p>Developed by Rishabh S</p>
    </footer>
    </>
  );
}

export default App;
