import { createContext, useContext, useReducer, useEffect } from 'react';
import { LUMINAE, getTodayMood } from '../data/luminae';
import { loadMatrix, saveMatrix, recordInteraction } from '../systems/personalityMatrix';

const GameContext = createContext(null);

const BONDED_KEY  = 'luma_bonded';
const JOURNAL_KEY = 'luma_journal';

function loadBonded() {
  try { return JSON.parse(localStorage.getItem(BONDED_KEY) || '[]'); } catch { return []; }
}
function saveBonded(b) {
  try { localStorage.setItem(BONDED_KEY, JSON.stringify(b)); } catch {}
}
function loadJournal() {
  try { return JSON.parse(localStorage.getItem(JOURNAL_KEY) || '[]'); } catch { return []; }
}
function saveJournal(j) {
  try { localStorage.setItem(JOURNAL_KEY, JSON.stringify(j)); } catch {}
}

function shuffle(arr, seed) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.abs(Math.sin(seed + i) * 10000)) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const initialState = {
  screen: 'atlas',
  variant: 'drift',
  worldMood: getTodayMood(),
  matrix: loadMatrix(),
  bonded: loadBonded(),
  journal: loadJournal(),
  atlasSignatures: [],
  encounter: null,     // { lumaId, waitStart }
  activeJournalLuma: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SCREEN':
      return { ...state, screen: action.screen };

    case 'INIT_ATLAS': {
      const seed = new Date().getDate() + new Date().getMonth() * 31;
      const pool = shuffle(LUMINAE, seed).slice(0, 4 + (state.bonded.length > 2 ? 1 : 0));
      const signatures = pool.map((l, i) => ({
        lumaId: l.id,
        x: 15 + (i % 2) * 50 + Math.sin(seed + i) * 18,
        y: 18 + Math.floor(i / 2) * 32 + Math.cos(seed * 2 + i) * 10,
        pulse: 0.6 + i * 0.1,
      }));
      return { ...state, atlasSignatures: signatures };
    }

    case 'START_ENCOUNTER':
      return {
        ...state,
        screen: 'encounter',
        encounter: { lumaId: action.lumaId, waitStart: Date.now() },
      };

    case 'RESOLVE_ENCOUNTER': {
      const { chord, success, reading } = action;
      const waitTime = Date.now() - (state.encounter?.waitStart ?? Date.now());
      const newMatrix = recordInteraction(state.matrix, {
        chord, lumaState: 'open', waitTime, success,
      });
      saveMatrix(newMatrix);

      const journalEntry = {
        id: Date.now(),
        lumaId: state.encounter.lumaId,
        chord,
        reading,
        success,
        ts: Date.now(),
      };
      const newJournal = [journalEntry, ...state.journal].slice(0, 50);
      saveJournal(newJournal);

      let newBonded = state.bonded;
      if (success) {
        const already = state.bonded.find(b => b.lumaId === state.encounter.lumaId);
        if (!already) {
          newBonded = [
            ...state.bonded,
            { lumaId: state.encounter.lumaId, bonds: 1, chords: [chord], firstBond: Date.now() },
          ];
        } else {
          newBonded = state.bonded.map(b =>
            b.lumaId === state.encounter.lumaId
              ? { ...b, bonds: b.bonds + 1, chords: [...b.chords, chord] }
              : b
          );
        }
        saveBonded(newBonded);
      }

      return {
        ...state,
        matrix: newMatrix,
        bonded: newBonded,
        journal: newJournal,
      };
    }

    case 'END_ENCOUNTER':
      return { ...state, screen: 'atlas', encounter: null };

    case 'SET_VARIANT':
      return { ...state, variant: action.variant };

    case 'SET_ACTIVE_JOURNAL_LUMA':
      return { ...state, activeJournalLuma: action.lumaId, screen: 'chamber' };

    default:
      return state;
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => { dispatch({ type: 'INIT_ATLAS' }); }, []);

  return (
    <GameContext.Provider value={{ state, dispatch }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
