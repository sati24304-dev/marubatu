import type { SavedStats } from './types';

const STORAGE_KEY = 'marubatsu_lab_stats_v1';
const memoryStore = new Map<string, string>();

const DEFAULT_STATS: SavedStats = {
  drawsMastered: 0,
  gamesPlayed: 0,
  muted: false,
  adviceEnabled: true,
  preferredSide: 'O',
};

function parseStats(raw: unknown): SavedStats {
  if (!raw) return { ...DEFAULT_STATS };
  try {
    const obj = typeof raw === 'string' ? JSON.parse(raw) : raw;
    if (obj && typeof obj === 'object') {
      const rec = obj as Record<string, unknown>;
      return {
        drawsMastered: typeof rec.drawsMastered === 'number' && Number.isFinite(rec.drawsMastered) ? rec.drawsMastered : 0,
        gamesPlayed: typeof rec.gamesPlayed === 'number' && Number.isFinite(rec.gamesPlayed) ? rec.gamesPlayed : 0,
        muted: typeof rec.muted === 'boolean' ? rec.muted : false,
        adviceEnabled: typeof rec.adviceEnabled === 'boolean' ? rec.adviceEnabled : true,
        preferredSide: rec.preferredSide === 'X' ? 'X' : 'O',
      };
    }
  } catch {
    // Ignore malformed stored payloads
  }
  return { ...DEFAULT_STATS };
}

export async function loadStats(): Promise<SavedStats> {
  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.get) {
    try {
      const timeout = new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), 600));
      const result = await Promise.race([pfStorage.get(STORAGE_KEY), timeout]);
      if (result !== undefined && result !== null) {
        return parseStats(result);
      }
    } catch {
      // Fallback to local/memory
    }
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return parseStats(raw);
  } catch {
    // Sandboxed iframe without localStorage access
  }

  const mem = memoryStore.get(STORAGE_KEY);
  return parseStats(mem);
}

export function saveStats(stats: SavedStats): void {
  const serialized = JSON.stringify(stats);
  memoryStore.set(STORAGE_KEY, serialized);

  const pfStorage = window.pillowfort?.storage;
  if (pfStorage?.set) {
    try {
      void pfStorage.set(STORAGE_KEY, stats);
      return;
    } catch {
      // Fallback below
    }
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota or SecurityError in sandboxed frames
  }
}

export function vibrateLight(ms = 12): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(ms);
    }
  } catch {
    // Ignore unsupported platforms
  }
}
