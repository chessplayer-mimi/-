import { create } from 'zustand';
import { generateMap } from '../lib/procgen';
import { performCheck, CheckInput, CheckResult } from '../lib/checks';
import { rngFromSeed } from '../lib/rng';

type Player = {
  N: number;
  MH: number;
  R: number;
  P: number;
  S: number;
  T: number;
  Sleep: number;
  Debt: number;
  Focus: number;
  talents?: string[];
  artifacts?: string[];
  curses?: string[];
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
  runCheck: (nodeId?: string) => CheckResult | null;
  initGame: (seed: string) => void;
  moveTo: (nodeId: string) => void;
  applyCheckResult: (res: any) => void;
};

export const useGameStore = create<GameState>((set, get) => ({
  turn: 0,
  selectedNodeId: null,
  selectedNode: null,

  initGame(seed: string) {
    const map = generateMap(seed);
    const player = {
      N: 40,
      MH: 0,
      R: 10,
      P: 0,
      S: 0,
      T: 0,
      Sleep: 0,
      Debt: 0,
      Focus: 0,
      talents: [],
      artifacts: [],
      curses: []
    };
    set({ seed, map, player, turn: 1, rng: rngFromSeed(seed), history: [] });
  },

  moveTo(nodeId: string) {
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

  applyCheckResult(res: any) {
    const { player } = get();
    if (!player) return;
    const deltaMH = res.success ? 4 : -6;
    const deltaP = res.success ? 1 : 0;
    set({
      player: { ...player, MH: player.MH + deltaMH, P: player.P + deltaP },
      turn: (get().turn || 0) + 1
    });
  },

  runCheck(nodeId?: string) {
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

    const rollFn = state.rng;
    const res = performCheck(inp, rollFn);

    // record history for replayability
    const hist = state.history ? [...state.history] : [];
    hist.push({ turn: state.turn, nodeId: selected.id, result: res });
    set({ history: hist });

    // apply result via existing handler
    get().applyCheckResult(res);
    return res;
  }
}));
