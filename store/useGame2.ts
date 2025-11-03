import create from 'zustand';
import { generateMap } from '../lib/procgen';
import { performCheck, CheckInput, CheckResult } from '../lib/checks';
import { rngFromSeed } from '../lib/rng';
import { Arc, calculateArcStage, calculateArcPassiveEffects, checkArcConclusion } from '../lib/arcs';
import { Friend, weeklyFriendUpdate, applyFriendInteraction, FriendInteraction } from '../lib/friends';
import { pickArcEvent, ArcEvent } from '../lib/arcEvents';

type Player = {
  intelligence: number;
  social: number;
  health: number;
  wealth: number;
  happiness: number;
  talents?: string[];
  artifacts?: string[];
  curses?: string[];
  // 新增數值
  MH?: number;        // Mental Health 心理健康 (-50 ~ 50)
  N?: number;         // Neuroticism 神經質 (0 ~ 100)
  S?: number;         // Stigma 污名 (0 ~ 100)
  P?: number;         // Progress 學業/職業進度 (0 ~ 100)
  R?: number;         // Resources 資源 (-50 ~ 50)
  attendance?: number; // 出席率 (0 ~ 100)
};

type Node = any;

type GameState = {
  seed?: string;
  map?: any;
  player?: Player;
  turn: number;
  selectedNodeId?: string | null;
  selectedNode?: Node | null;
  rng?: () => number; // returns float [0,1)
  history?: Array<any>;

  // Arc 系統
  activeArcs: Arc[];
  currentArcEvent?: ArcEvent | null;

  // 好友系統
  friends: Record<string, Friend>;

  // 環境屬性（影響 Arc 成功率）
  context: {
    teacherReliability: 0 | 1 | 2;
    familySupport: number;
    schoolSupport: number;
    transferredClass: boolean;
    newClassAcceptance: number;
  };

  runCheck: (nodeId?: string) => CheckResult | null;
  initGame: (seed: string) => void;
  moveTo: (nodeId: string) => void;
  applyCheckResult: (res: any) => void;
  weeklyTick: () => void;
  addFriend: (friend: Friend) => void;
  updateFriend: (friendId: string, interaction: FriendInteraction) => void;
  addArc: (arc: Arc) => void;
};

export const useGameStore = create<GameState>((set: any, get: any) => ({
  turn: 0,
  selectedNodeId: null,
  selectedNode: null,
  activeArcs: [],
  friends: {},
  context: {
    teacherReliability: 1,
    familySupport: 1,
    schoolSupport: 1,
    transferredClass: false,
    newClassAcceptance: 50
  },
  currentArcEvent: null,

  initGame(seed: string){
    const rng = rngFromSeed(seed);
    const player = {
      intelligence: Math.floor(rng() * 70 + 30), // 30-100
      social: Math.floor(rng() * 70 + 30),
      health: Math.floor(rng() * 70 + 30),
      wealth: Math.floor(rng() * 50), // 0-50
      happiness: 50,
      talents: [],
      artifacts: [],
      curses: [],
      // 新數值初始化
      MH: 0,
      N: 30,
      S: 20,
      P: 50,
      R: 0,
      attendance: 100
    };
    set({
      seed,
      player,
      turn: 0,
      rng,
      activeArcs: [],
      friends: {},
      currentArcEvent: null
    });
  },

  moveTo(nodeId: string){
    const { map, player } = get();
    if (!map) return;
    // find node
    let found: Node | null = null;
    for (const f of map.floors) {
      for (const n of f.grid) {
        if (n.id === nodeId) { found = n; break; }
      }
      if (found) break;
    }
    if (!found) return;
    set({ selectedNodeId: nodeId, selectedNode: found });
  },

  applyCheckResult(res: { index: number }){
    const { player, currentArcEvent, activeArcs } = get();
    if (!player) return;

    // 如果有活躍的 Arc 事件，優先處理
    if (currentArcEvent) {
      const choice = currentArcEvent.choices[res.index];
      if (!choice) return;

      const newPlayer = { ...player };
      const newArcs = [...activeArcs];

      // 應用數值變化
      if (choice.effects.stats) {
        Object.entries(choice.effects.stats).forEach(([stat, change]) => {
          if (stat in newPlayer) {
            const currentValue = (newPlayer as any)[stat] || 0;
            (newPlayer as any)[stat] = Math.max(-50, Math.min(100, currentValue + change));
          }
        });
      }

      // 應用 Arc 變化
      if (choice.effects.arcChanges) {
        const arcIndex = newArcs.findIndex(a => a.type === currentArcEvent.arcType);
        if (arcIndex !== -1) {
          const arc = { ...newArcs[arcIndex] };
          const changes = choice.effects.arcChanges;

          if (changes.intensity !== undefined) {
            arc.intensity = Math.max(0, Math.min(5, arc.intensity + changes.intensity));
          }
          if (changes.evidence !== undefined) {
            arc.evidence = Math.max(0, Math.min(10, arc.evidence + changes.evidence));
          }
          if (changes.visibility !== undefined) {
            arc.visibility = Math.max(0, Math.min(10, arc.visibility + changes.visibility));
          }
          if (changes.ruptureScore !== undefined) {
            arc.ruptureScore = Math.max(0, arc.ruptureScore + changes.ruptureScore);
          }
          if (changes.flags) {
            arc.flags = { ...arc.flags, ...changes.flags };
          }

          newArcs[arcIndex] = arc;
        }
      }

      set({
        player: newPlayer,
        activeArcs: newArcs,
        currentArcEvent: null
      });

      // 觸發週期更新
      get().weeklyTick();
      return;
    }

    // 一般事件處理（原有邏輯）
    const weeklyEvents = [
      {
        choices: [
          {
            effects: {
              intelligence: 5,
              health: -2,
              happiness: -1
            }
          },
          {
            effects: {
              intelligence: 2,
              happiness: 1
            }
          }
        ]
      },
      {
        choices: [
          {
            effects: {
              wealth: 3,
              social: 2,
              health: -1
            }
          },
          {
            effects: {
              happiness: -1
            }
          }
        ]
      }
    ];

    const eventIndex = get().turn % weeklyEvents.length;
    const currentEvent = weeklyEvents[eventIndex];
    const choice = currentEvent.choices[res.index];

    if (!choice) return;

    const newPlayer = { ...player };
    Object.entries(choice.effects).forEach(([stat, change]) => {
      if (stat in newPlayer) {
        newPlayer[stat] = Math.max(0, Math.min(100, newPlayer[stat] + change));
      }
    });

    set({ player: newPlayer });
    get().weeklyTick();
  },

  weeklyTick(){
    const { player, activeArcs, friends, rng, context } = get();
    if (!player || !rng) return;

    const newPlayer = { ...player };
    const newArcs: Arc[] = [];

    // 1) 處理每個 Arc 的被動效果
    activeArcs.forEach(arc => {
      const updatedArc = { ...arc };
      updatedArc.weeksLeft -= 1;

      // 更新階段
      updatedArc.stage = calculateArcStage(updatedArc);

      // 應用被動效果
      const passiveEffects = calculateArcPassiveEffects(updatedArc);
      passiveEffects.forEach(effect => {
        const currentValue = (newPlayer as any)[effect.stat] || 0;
        (newPlayer as any)[effect.stat] = Math.max(-50, Math.min(100, currentValue + effect.change));
      });

      // 檢查 Arc 是否應該結束
      const conclusion = checkArcConclusion(updatedArc, newPlayer, context);
      if (conclusion.concluded) {
        // Arc 結束，不加入新列表
        console.log(`Arc ${updatedArc.type} concluded: ${conclusion.outcome} - ${conclusion.reason}`);

        // 根據結果應用最終效果
        if (conclusion.outcome === 'failure' && updatedArc.type === 'bullying') {
          if (updatedArc.flags.stigmaFixed) {
            newPlayer.S = Math.min(100, (newPlayer.S || 0) + 6);
          }
        }
      } else {
        newArcs.push(updatedArc);
      }
    });

    // 2) 抽取本週事件（從優先 Arc）
    let weekEvent: ArcEvent | null = null;
    if (newArcs.length > 0) {
      const priorityArc = newArcs[0]; // 可改為優先級邏輯
      weekEvent = pickArcEvent(priorityArc, newPlayer, rng);
    }

    // 3) 好友被動更新
    const newFriends = { ...friends };
    Object.keys(newFriends).forEach(friendId => {
      const friend = newFriends[friendId];
      // 簡化版：假設正常互動
      const updated = weeklyFriendUpdate(friend, {
        keptPromises: true,
        hungOut: false,
        ignored: false
      });
      newFriends[friendId] = updated;
    });

    // 4) 更新狀態
    set({
      player: newPlayer,
      activeArcs: newArcs,
      friends: newFriends,
      currentArcEvent: weekEvent,
      turn: (get().turn || 0) + 1
    });
  },

  addFriend(friend: Friend){
    const { friends } = get();
    set({
      friends: {
        ...friends,
        [friend.id]: friend
      }
    });
  },

  updateFriend(friendId: string, interaction: FriendInteraction){
    const { friends } = get();
    const friend = friends[friendId];
    if (!friend) return;

    const updated = applyFriendInteraction(friend, interaction);
    set({
      friends: {
        ...friends,
        [friendId]: updated
      }
    });
  },

  addArc(arc: Arc){
    const { activeArcs } = get();
    set({
      activeArcs: [...activeArcs, arc]
    });
  },

  runCheck(nodeId?: string){
    const state = get();
    const selected = nodeId ? (() => {
      // find node
      for (const f of state.map.floors) {
        for (const n of f.grid) {
          if (n.id === nodeId) return n;
        }
      }
      return null;
    })() : state.selectedNode;

    const player = state.player;
    if (!selected || !player) return null;

    // base input
    let talentMod = 0;
    let itemSum = 0;
    let habit = 0;
    let advantage = false;
    let disadvantage = false;

    // parse mods from selected.checks if present
    try {
      const checks = selected.checks || [];
      for (const ch of checks) {
        const mods: string[] = ch.mods || [];
        for (const m of mods) {
          // study:match:+8 -> if player has talent 'study' add +8 to talentMod
          const matchTalent = m.match(/^([a-zA-Z0-9_-]+):match:([+-]?\d+)$/);
          if (matchTalent) {
            const key = matchTalent[1];
            const val = parseInt(matchTalent[2], 10);
            if (player.talents && player.talents.includes(key)) talentMod += val;
            continue;
          }

          // habit:+(stacks*2) -> compute stacks as player.Focus
          const matchHabit = m.match(/^habit:\+\(stacks\*(\d+)\)$/);
          if (matchHabit) {
            const mul = parseInt(matchHabit[1], 10);
            habit += (player.Focus || 0) * mul;
            continue;
          }

          // curse:insomnia:-10 -> if player has curse apply
          const matchCurse = m.match(/^curse:([a-zA-Z0-9_-]+):([+-]?\d+)$/);
          if (matchCurse) {
            const cid = matchCurse[1];
            const val = parseInt(matchCurse[2], 10);
            if (player.curses && player.curses.includes(cid)) {
              talentMod += val;
            }
            continue;
          }

          // direct numeric mods e.g. 'item:+3' or 'item:-2'
          const matchItem = m.match(/item:([+-]?\d+)/);
          if (matchItem) {
            itemSum += parseInt(matchItem[1], 10);
            continue;
          }

          // advantage/disadvantage tokens
          if (m === 'adv') advantage = true;
          if (m === 'dis') disadvantage = true;
        }
      }
    } catch (e) {
      // parsing best-effort; ignore errors
    }

    const inp: CheckInput = {
      base: selected.difficulty ?? 50,
      talentMod,
      MH: player.MH,
      N: player.N,
      itemSum,
      habit,
      advantage,
      disadvantage
    };

  if (!state.rng) throw new Error('RNG not initialized');
  const res = performCheck(inp, state.rng);

    // record history for replayability
    const hist = state.history ? [...state.history] : [];
    hist.push({ turn: state.turn, nodeId: selected.id, result: res });
    set({ history: hist });

    // apply result via existing handler
    get().applyCheckResult(res);
    return res;
  }

}));
