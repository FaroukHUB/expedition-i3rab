/* Progression locale : missions terminées, compétences, grades. Stockage injectable (tests). */
import { GRADES } from '../data/chapters';
import { SENTENCES } from '../data/sentences';
import { stars } from './grammar';
import type { SkillId } from './types';

export const STORE_KEY = 'i3rab-expedition-v1';

export interface StorageLike { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
export interface ProgressData {
  done: Record<string, { stars: number; errors: number }>;
  skills: Record<SkillId, string[]>;
  last?: string;
  /** Pièces d'or gagnées (cartes trésor et cartes bonus). */
  coins?: number;
}

const blank = (): ProgressData => ({ done: {}, skills: { island: [], cards: [], units: [], irab: [] } });

export function memoryStorage(): StorageLike {
  const m: Record<string, string> = {};
  return { getItem: k => m[k] ?? null, setItem: (k, v) => { m[k] = v; }, removeItem: k => { delete m[k]; } };
}

export function makeProgress(storage: StorageLike) {
  const read = (): ProgressData => {
    try {
      const d = JSON.parse(storage.getItem(STORE_KEY) ?? 'null') as ProgressData | null;
      if (!d) return blank();
      return { ...d, done: d.done ?? {}, skills: { ...blank().skills, ...(d.skills ?? {}) } };
    } catch { return blank(); }
  };
  const write = (d: ProgressData) => { try { storage.setItem(STORE_KEY, JSON.stringify(d)); } catch { /* stockage indisponible */ } };
  const gradesOf = (d: ProgressData) => GRADES.filter(g => d.skills[g.skill].length >= g.need).map(g => g.id);
  return {
    get: read,
    /** Enregistre une mission terminée ; renvoie les grades nouvellement obtenus. */
    complete(id: string, errors: number, perfect: Partial<Record<SkillId, boolean>> = {}) {
      const d = read(), before = gradesOf(d), prev = d.done[id];
      d.done[id] = { stars: Math.max(stars(errors), prev?.stars ?? 0), errors };
      (Object.keys(perfect) as SkillId[]).forEach(k => { if (perfect[k] && !d.skills[k].includes(id)) d.skills[k].push(id); });
      d.last = id; write(d);
      const after = gradesOf(read());
      return { data: read(), newGrades: after.filter(g => !before.includes(g)) };
    },
    grades: () => gradesOf(read()),
    coins: () => read().coins ?? 0,
    addCoins(n: number) { if (n <= 0) return; const d = read(); d.coins = (d.coins ?? 0) + n; write(d); },
    next: () => SENTENCES.find(s => !read().done[s.id])?.id ?? null,
    hasAny: () => Object.keys(read().done).length > 0,
    reset() { try { storage.removeItem(STORE_KEY); } catch { /* */ } }
  };
}
export type Progress = ReturnType<typeof makeProgress>;
