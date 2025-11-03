import { create } from 'zustand';
import { rngFromSeed } from '../lib/rng';
import {
  Event,
  EventChoice,
  Stats,
  Relationship,
  StatusEffect,
  EVENTS,
  getAvailableEvents,
  applyEventChoice
} from '../lib/events';

type GameState = {
  // 玩家狀態
  stats: Stats;
  relationships: Relationship[];
  statusEffects: StatusEffect[];
  
  // 遊戲進度
  age: number;
  week: number;
  isGameStarted: boolean;
  
  // 事件系統
  currentEvent?: Event;          // 當前主要事件
  ongoingEvent?: Event;         // 當前持續事件
  nextEventId?: string;
  recentEvents: string[];       // 最近發生的事件ID列表
  activeEventMode: 'main' | 'ongoing' | 'both'; // 當前活躍的事件模式
  
  // 遊戲系統
  rng?: () => number;
  
  // 動作
  initGame: () => void;
  handleEventChoice: (choiceIndex: number, eventType: 'main' | 'ongoing') => void;
  advanceWeek: () => void;      // 處理時間推進和狀態更新
};

export const useGame = create<GameState>((set, get) => ({
  stats: {
    intelligence: 0,
    social: 0,
    health: 0,
    wealth: 0,
    happiness: 50,
    mentalHealth: 100
  },
  relationships: [],
  statusEffects: [],
  age: 18,
  week: 0,
  isGameStarted: false,
  recentEvents: [],
  activeEventMode: 'main',
  
  initGame: () => {
    const seed = Date.now().toString();
    const rng = rngFromSeed(seed);
    
    // 生成初始屬性
    const stats = {
      intelligence: Math.floor(rng() * 70 + 30), // 30-100
      social: Math.floor(rng() * 70 + 30),
      health: Math.floor(rng() * 70 + 30),
      wealth: Math.floor(rng() * 50), // 0-50
      happiness: 50,
      mentalHealth: 100
    };

    // 獲取第一個可用事件
    const availableEvents = getAvailableEvents(18, stats, [], [], rng);
    
    set({
      stats,
      relationships: [],
      statusEffects: [],
      isGameStarted: true,
      age: 18,
      week: 0,
      rng,
      currentEvent: availableEvents[0]
    });
  },

  handleEventChoice: (choiceIndex: number, eventType: 'main' | 'ongoing') => {
    const state = get();
    const { currentEvent, ongoingEvent, stats, relationships, statusEffects, rng, recentEvents } = state;
    
    // 根據事件類型選擇要處理的事件
    const event = eventType === 'main' ? currentEvent : ongoingEvent;
    if (!event || !rng) return;

    const choice = event.choices[choiceIndex];
    if (!choice) return;

    // 應用選擇效果
    const result = applyEventChoice(choice, stats, relationships, statusEffects);

    // 更新最近事件列表（只有主事件才加入列表）
    const newRecentEvents = eventType === 'main' 
      ? [currentEvent!.id, ...recentEvents].slice(0, 5)
      : recentEvents;

    // 設置臨時狀態以等待另一個事件選擇
    if (state.activeEventMode === 'both') {
      if (eventType === 'main') {
        set({
          stats: result.newStats,
          relationships: result.newRelationships,
          statusEffects: result.newStatusEffects,
          recentEvents: newRecentEvents,
          activeEventMode: 'ongoing'
        });
        return;
      } else if (eventType === 'ongoing') {
        set({
          stats: result.newStats,
          statusEffects: result.newStatusEffects,
          activeEventMode: 'main'
        });
        return;
      }
    }

    // 如果不是等待另一個選擇，則推進時間
    get().advanceWeek();
  },

  advanceWeek: () => {
    const state = get();
    const { stats, statusEffects, rng, recentEvents } = state;
    
    // 更新時間
    const newWeek = state.week + 1;
    const newAge = Math.floor(newWeek / 52) + 18;

    // 檢查遊戲結束（30歲）
    if (newAge >= 30) {
      set({ isGameStarted: false });
      return;
    }

    // 更新狀態效果持續時間
    const updatedStatusEffects = statusEffects
      .map(effect => ({
        ...effect,
        duration: effect.duration - 1
      }))
      .filter(effect => effect.duration > 0);

    // 應用狀態效果
    const finalStats = { ...stats };
    updatedStatusEffects.forEach(effect => {
      Object.entries(effect.effects).forEach(([stat, change]) => {
        if (stat in finalStats) {
          finalStats[stat] = Math.max(0, Math.min(100, finalStats[stat] + change));
        }
      });
    });

    // 檢查持續事件
    const ongoingStatusEffect = updatedStatusEffects.find(effect => effect.duration > 1);
    let ongoingEvent: Event | undefined;
    if (ongoingStatusEffect) {
      ongoingEvent = {
        id: `ongoing_${ongoingStatusEffect.id}`,
        title: `持續中: ${ongoingStatusEffect.name}`,
        description: ongoingStatusEffect.description,
        type: 'recurring',
        weight: 100,
        choices: [
          {
            text: '努力應對',
            effects: [
              { stat: 'mentalHealth', change: 5 },
              { stat: 'happiness', change: -2 }
            ]
          },
          {
            text: '隨遇而安',
            effects: [
              { stat: 'mentalHealth', change: -2 },
              { stat: 'happiness', change: 2 }
            ]
          }
        ]
      };
    }

    // 獲取下一個事件
    let nextEvent: Event | undefined;
    if (state.nextEventId) {
      nextEvent = EVENTS.find(e => e.id === state.nextEventId);
    }
    if (!nextEvent) {
      // 從可用事件中排除最近發生過的事件
      const availableEvents = getAvailableEvents(
        newAge,
        finalStats,
        state.relationships,
        updatedStatusEffects,
        rng
      ).filter(event => !recentEvents.includes(event.id));
      
      if (availableEvents.length > 0) {
        nextEvent = availableEvents[0];
      } else {
        // 如果沒有新事件可用，則可以重用之前的事件
        const allAvailableEvents = getAvailableEvents(
          newAge,
          finalStats,
          state.relationships,
          updatedStatusEffects,
          rng
        );
        nextEvent = allAvailableEvents[0];
      }
    }

    // 確定新的事件模式
    const newEventMode = ongoingEvent && nextEvent ? 'both' : 'main';

    set({
      stats: finalStats,
      statusEffects: updatedStatusEffects,
      week: newWeek,
      age: newAge,
      currentEvent: nextEvent,
      ongoingEvent,
      activeEventMode: newEventMode
    });
  }
}));