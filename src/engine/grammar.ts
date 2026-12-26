/* ============================================================
   Moteur grammatical : fonctions pures et déterministes.
   Aucune analyse n'est inventée pendant la partie : tout découle
   des données (src/data) et des règles ci-dessous.
   ============================================================ */
import { BASE_SIGN, DECLENSIONS, FUNCS, LETTER_MARKS, MARKS, MARK_ORDER, SIGN_NAMES, STATES } from '../data/grammar';
import { SENTENCES } from '../data/sentences';
import { UNITS } from '../data/units';
import { CHAPTERS } from '../data/chapters';
import { RULES } from '../data/rules';
import { FR } from '../data/fr';
import type { Declension, FuncId, MarkAnswer, MarkId, Sentence, Sign, SkillId, StateId, Structure, Unit, Word } from './types';

const HARAKA_END = /[\u064B-\u0650\u0652]$/;

export const byId = (id: string): Sentence => {
  const s = SENTENCES.find(x => x.id === id);
  if (!s) throw new Error('Mission inconnue : ' + id);
  return s;
};
export const word = (s: Sentence, wid: string): Word => {
  const w = s.w.find(x => x.id === wid);
  if (!w) throw new Error('Mot inconnu : ' + wid);
  return w;
};
/** Retire toutes les harakât (comparaison, affichage court). */
export const plain = (t: string) => t.replace(/[\u064B-\u0652]/g, '');
/** Mot déclinable (مُعرَب). */
export const isDecl = (w: Word) => !!FUNCS[w.f].state && !w.mabni && !w.ghost;
export const stateOf = (w: Word): StateId | null => w.st ?? FUNCS[w.f].state ?? null;
export const declOf = (w: Word): Declension => DECLENSIONS[w.decl ?? FUNCS[w.f].decl ?? 'mufrad'];
/** La marque du mot est-elle une marque secondaire (lettre, ou kasra du pluriel féminin au nasb) ? */
export const isNiyaba = (w: Word) => { const st = stateOf(w), sg = signOf(w); return !!st && !!sg && sg !== BASE_SIGN[st]; };
const isLetter = (sg: Sign) => sg === 'alif' || sg === 'waw' || sg === 'ya';

/* ---------- Sujet caché ---------- */
const GHOST_FR: Record<string, [string, string]> = { 'أنت': ['anta', 'toi'], 'هو': ['houwa', 'lui'], 'هي': ['hiya', 'elle'] };
/** Sujet caché : [arabe, translittération, sens]. */
export const ghostOf = (w: Word): [string, string, string] => { const a = plain(w.t), f = GHOST_FR[a] ?? [a, '']; return [a, f[0], f[1]]; };

/* ---------- Noms des outils (إنّ، لعلّ، كان، أصبح) ---------- */
function govTool(s: Sentence) { return s.w.find(w => w.f === 'harfInna' || w.f === 'fiilNaqis'); }
export function toolName(s: Sentence) {
  const g = govTool(s);
  if (!g) return '';
  const p = plain(g.t);
  return ({ 'إن': 'إنّ', 'لعل': 'لعلّ' } as Record<string, string>)[p] ?? p;
}
export function toolTr(s: Sentence) { const g = govTool(s); return g ? FR.tools[plain(g.t)] ?? plain(g.t) : ''; }

/* ---------- Libellés ---------- */
export const label = (s: Sentence, f: FuncId) => FUNCS[f].ar.replace('{N}', toolName(s));
export const defLabel = (s: Sentence, f: FuncId) => (FUNCS[f].def ?? FUNCS[f].ar).replace('{N}', toolName(s));
export const seek = (s: Sentence, f: FuncId) => (FUNCS[f].seek ?? '').replace(/\{N\}/g, toolName(s));
export const wordLabel = (s: Sentence, w: Word) => w.lab ?? label(s, w.f);
export const labelFr = (s: Sentence, f: FuncId) => FR.funcs[f][0].replace('{N}', toolTr(s));
export const glossFn = (s: Sentence, f: FuncId) => FR.funcs[f][1].replace(/\{N\}/g, toolTr(s));
export const seekFr = (s: Sentence, f: FuncId) => FR.funcs[f][2].replace(/\{N\}/g, toolTr(s));
export const wordLabelFr = (s: Sentence, w: Word) => (w.lab ? FR.labs[w.lab] : undefined) ?? labelFr(s, w.f);
export const gloss = (w: Word) => FR.gloss[plain(w.t) + (w.decl ? '|' + w.decl : '')] ?? FR.gloss[plain(w.t)] ?? '';

/* ---------- Marques ---------- */
export function signOf(w: Word): Sign | null {
  if (!isDecl(w)) return null;
  return declOf(w).sign[stateOf(w)!] ?? null;
}
const SIGN_MARK: Record<Sign, MarkId> = { damma: 'u', fatha: 'a', kasra: 'i', sukun: 'sk', alif: 'aa', waw: 'ww', ya: 'yy' };
export function expectedMark(w: Word): MarkAnswer {
  const v = signOf(w);
  if (!v) return 'mabni';
  const base = SIGN_MARK[v];
  if (v === 'sukun' || isLetter(v) || w.def || FUNCS[w.f].verb || declOf(w).noTanwin) return base;
  return (base + 'n') as MarkId;
}
/** Boutons de marques proposés pour cette phrase (les lettres seulement s'il y a un duel ou un pluriel masculin). */
export function marksFor(s: Sentence): MarkId[] {
  return s.w.some(w => isDecl(w) && declOf(w).suffix) ? [...MARK_ORDER, ...LETTER_MARKS] : MARK_ORDER;
}
/** Texte affiché. mark : undefined → marque attendue ; null → marque masquée. */
export function render(w: Word, mark?: MarkAnswer | null): string {
  if (!isDecl(w)) return w.t;
  const m = mark === undefined ? expectedMark(w) : mark;
  if (!m || m === 'mabni') return w.t;
  const suf = declOf(w).suffix?.[m];
  if (suf) return w.t + suf;
  if (MARKS[m].vowel === 'alif' || MARKS[m].vowel === 'waw' || MARKS[m].vowel === 'ya') return w.t + (m === 'aa' ? 'َا' : m === 'ww' ? 'ُو' : 'ِي');
  let out = w.t + MARKS[m].ch;
  if (m === 'an' && !/[ةاى]$/.test(plain(w.t))) out += 'ا';     // tanwîn fath + alif
  return out;
}
export const sentenceText = (s: Sentence) => s.w.filter(w => !w.ghost).map(w => render(w)).join(' ');

/* ---------- I'rab (arabe + français) ---------- */
export function irab(s: Sentence, w: Word): string {
  const F = FUNCS[w.f];
  if (w.ghost) return 'فاعل: ضمير مستتر ' + (w.jawaz ? 'جوازًا' : 'وجوبًا') + ' تقديره «' + plain(w.t) + '»';
  if (w.mabni) return w.nat + ' مبني على ' + w.mabni + ' في محل ' + STATES[stateOf(w)!].mahall + ' ' + label(s, w.f);
  if (F.mabni) return wordLabel(s, w) + ' مبني على ' + F.mabni;
  const st = STATES[stateOf(w)!], sg = signOf(w)!;
  let head = label(s, w.f);
  if (w.f === 'majrur' && w.gov) head += ' بـ«' + plain(word(s, w.gov).t) + '»';
  if (w.f === 'naat' && w.of) head += ' لـ«' + plain(word(s, w.of).t) + '»';
  const stWord = head.includes(st.ar) ? '' : ' ' + st.ar;     // « اسم مجرور » contient déjà l'état
  const shown = isLetter(sg) ? '' : sg === 'sukun' ? ' الظاهر على آخره' : ' الظاهرة على آخره';   // « السكون » est masculin
  const niy = isNiyaba(w) ? ' نيابة عن ' + SIGN_NAMES[BASE_SIGN[stateOf(w)!]] + ' ' + declOf(w).why![0] : '';
  return head + stWord + ' وعلامة ' + st.sign + ' ' + SIGN_NAMES[sg] + shown + niy;
}
export function irabFr(s: Sentence, w: Word): string {
  const F = FUNCS[w.f];
  if (w.ghost) { const g = ghostOf(w); return 'fâ’il : pronom caché ' + (w.jawaz ? 'non obligatoire' : 'obligatoire') + ', sous-entendu « ' + g[1] + ' » (' + g[2] + ')'; }
  const stw = stateOf(w);
  if (w.mabni) return FR.nat[w.nat!] + ' mabnî sur ' + FR.bina[w.mabni] + ', en position de ' + FR.states[stw!][1] + ' (fî mahall ' + FR.states[stw!][1] + ') — ' + labelFr(s, w.f);
  if (F.mabni) return wordLabelFr(s, w) + ', mabnî (invariable) sur ' + FR.bina[F.mabni];
  const sg = signOf(w)!, where = isLetter(sg) ? '' : ' apparente à la fin du mot';
  const niy = isNiyaba(w) ? ', à la place de ' + FR.signs[BASE_SIGN[stw!]] + ' ' + declOf(w).why![1] : '';
  const head = labelFr(s, w.f);
  if (w.f === 'majrur' && w.gov) return head + ' par « ' + plain(word(s, w.gov).t) + ' » ; sa marque est ' + FR.signs[sg] + where + niy;
  const of = w.f === 'naat' && w.of ? ' de « ' + plain(word(s, w.of).t) + ' »' : '';
  return head + of + ', ' + FR.states[stw!][0] + (w.f === 'naat' ? ' comme lui' : '') + ' ; sa marque est ' + FR.signs[sg] + where + niy;
}

/** Phrase d'origine avant l'entrée de إنّ / كان (affichage avant → après). */
export function original(s: Sentence): Word[] | null {
  if (!s.nasikh) return null;
  const map: Partial<Record<FuncId, FuncId>> = s.nasikh === 'inna' ? { ismInna: 'mubtada', khabarInna: 'khabar' } : { ismKana: 'mubtada', khabarKana: 'khabar' };
  return s.w.filter(w => map[w.f]).map(w => ({ ...w, f: map[w.f]! }));
}

/* ---------- Étape 2 : îles ---------- */
export function natureOf(w: Word): string {
  if (w.nat) return w.nat;
  const F = FUNCS[w.f];
  if (F.verb) return F.ar.replace(' ناقص', '');
  if (F.mabni) return 'حرف';
  return 'اسم';
}
export type IslandKey = 'islandNominal' | 'islandVerbal' | 'islandParticle' | 'islandParticleWrong' | 'islandInna' | 'islandKana' | 'islandKanaVerbal' | 'islandWrongNominal' | 'islandWrongVerbal' | 'islandInnaWrong';
export interface IslandResult { ok: boolean; accepted?: boolean; key: IslandKey; first: string; nature: string }
export function checkIsland(s: Sentence, choice: Structure): IslandResult {
  const f = s.w[0], info = { first: plain(f.t), nature: natureOf(f) };
  const particle = s.structure === 'verbal' && !FUNCS[f.f].verb;     // لن، لم، لا + verbe
  if (choice === s.structure) {
    const key: IslandKey = s.nasikh === 'inna' ? 'islandInna' : s.nasikh === 'kana' ? 'islandKana' : particle ? 'islandParticle' : s.structure === 'nominal' ? 'islandNominal' : 'islandVerbal';
    return { ok: true, key, ...info };
  }
  if (s.ambiguous) return { ok: true, accepted: true, key: 'islandKanaVerbal', ...info };
  const key: IslandKey = s.nasikh === 'inna' ? 'islandInnaWrong' : particle ? 'islandParticleWrong' : s.structure === 'nominal' ? 'islandWrongNominal' : 'islandWrongVerbal';
  return { ok: false, key, ...info };
}

/* ---------- Étape 3 : cartes ---------- */
export function cardsFor(s: Sentence): FuncId[] {
  const need: FuncId[] = [];
  s.w.forEach(w => { if (!FUNCS[w.f].given && !need.includes(w.f)) need.push(w.f); });
  const all = need.concat(s.distractor && !need.includes(s.distractor) ? [s.distractor] : []);
  return shuffle(all, s.id + 'cards');
}
export type CardResult = { ok: true } | { ok: false; key: 'givenWord'; actual: FuncId } | { ok: false; key: 'wrongCard'; actual: FuncId; seek: FuncId };
export function checkCard(s: Sentence, func: FuncId, wid: string): CardResult {
  const w = word(s, wid);
  if (FUNCS[w.f].given) return { ok: false, key: 'givenWord', actual: w.f };
  if (w.f === func) return { ok: true };
  return { ok: false, key: 'wrongCard', actual: w.f, seek: func };
}

/* ---------- Étape 4 : capitaine → équipier → visée → tir ---------- */
export const unitById = (id: string): Unit => UNITS.find(u => u.id === id)!;
export const unitsFor = (s: Sentence) => UNITS.filter(u => s.w.some(w => w.f === u.target));
export const govWord = (s: Sentence, u: Unit) => (u.gov ? s.w.find(w => w.f === u.gov) : undefined);
export function checkVehicle(s: Sentence, unitId: string) { return { ok: unitsFor(s).some(u => u.id === unitId) }; }
export function checkCrew(s: Sentence, unitId: string, crew: string): { ok: boolean; key?: 'crewNotHere'; expected?: string } {
  const g = govWord(s, unitById(unitId));
  if (!g) return { ok: true };
  return plain(crew) === plain(g.t) ? { ok: true } : { ok: false, key: 'crewNotHere', expected: plain(g.t) };
}
export function checkUnit(s: Sentence, unitId: string, wid: string) {
  const u = unitById(unitId);
  if (!checkVehicle(s, unitId).ok) return { ok: false, key: 'unitNotHere' as const };
  const w = word(s, wid);
  if (w.f !== u.target) return { ok: false, key: 'unitWrongWord' as const, actual: w.f };
  return { ok: true, key: 'hit' as const, state: u.effect, mark: expectedMark(w) };
}

/* ---------- Étape 5 : harakât ---------- */
export const harakatTargets = (s: Sentence, revealed: Record<string, boolean> = {}) => s.w.filter(w => !w.ghost && !revealed[w.id]).map(w => w.id);
export type MarkKey = 'isMabni' | 'isMurab' | 'sukunNoun' | 'sukunVerb' | 'verbNoTanwin' | 'needTanwin' | 'noTanwinDef' | 'wrongState' | 'needLetter' | 'notLetter' | 'wrongLetter' | 'noTanwinDecl' | 'isJazm';
export function checkMark(s: Sentence, wid: string, mark: MarkAnswer): { ok: boolean; exp: MarkAnswer; key?: MarkKey } {
  const w = word(s, wid), exp = expectedMark(w), F = FUNCS[w.f];
  if (mark === exp) return { ok: true, exp };
  if (exp === 'mabni') return { ok: false, key: 'isMabni', exp };
  if (mark === 'mabni') return { ok: false, key: 'isMurab', exp };
  const M = MARKS[mark], E = MARKS[exp];
  if (isLetter(E.vowel)) return { ok: false, key: isLetter(M.vowel) ? 'wrongLetter' : 'needLetter', exp };
  if (isLetter(M.vowel)) return { ok: false, key: 'notLetter', exp };
  if (exp === 'sk') return { ok: false, key: 'isJazm', exp };
  if (mark === 'sk') return { ok: false, key: F.verb ? 'sukunVerb' : 'sukunNoun', exp };
  if (F.verb && M.tanwin) return { ok: false, key: 'verbNoTanwin', exp };
  if (M.vowel === E.vowel) return { ok: false, key: w.def ? 'noTanwinDef' : declOf(w).noTanwin ? 'noTanwinDecl' : 'needTanwin', exp };
  return { ok: false, key: 'wrongState', exp };
}

/* ---------- Étape 6 : justification ---------- */
export const justifyTargets = (s: Sentence) => s.w.filter(w => !FUNCS[w.f].given).map(w => w.id);
export function justifyOptions(s: Sentence, wid: string): { options: string[]; answer: string; fr: Record<string, string> } {
  const w = word(s, wid), F = FUNCS[w.f], st0 = stateOf(w);
  const stAr = (st: StateId) => ' ' + STATES[st].ar + ' وعلامة ' + STATES[st].sign + ' ' + SIGN_NAMES[BASE_SIGN[st]] + (st === 'jazm' ? ' الظاهر' : ' الظاهرة') + ' على آخره';
  const stFr = (st: StateId) => ', ' + FR.states[st][0] + ' ; sa marque est ' + FR.signs[BASE_SIGN[st]] + ' apparente à la fin du mot';
  const pairs: [string, string][] = [[irab(s, w), irabFr(s, w)]];
  if (w.ghost) {
    pairs.push(['فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره', 'fâ’il, marfoû’ ; sa marque est la damma apparente à la fin du mot']);
    pairs.push(['مفعول به: ضمير مستتر تقديره «' + plain(w.t) + '»', 'maf’oûl bihi : pronom caché « ' + ghostOf(w)[1] + ' »']);
  } else if (w.mabni) {
    const wrongPos: StateId = st0 === 'nasb' ? 'raf' : 'nasb';
    pairs.push([w.nat + stAr(st0!) + '، وهو ' + label(s, w.f), FR.nat[w.nat!] + stFr(st0!) + ' — ' + labelFr(s, w.f)]);
    pairs.push([w.nat + ' مبني على ' + w.mabni + ' في محل ' + STATES[wrongPos].mahall + ' ' + label(s, w.f), FR.nat[w.nat!] + ', mabnî sur ' + FR.bina[w.mabni] + ', en position de ' + FR.states[wrongPos][1] + ' — ' + labelFr(s, w.f)]);
  } else if (F.mabni) {
    const other = F.mabni === 'الفتح' ? 'السكون' : 'الفتح';
    pairs.push([wordLabel(s, w) + stAr('raf'), wordLabelFr(s, w) + stFr('raf')]);
    pairs.push([wordLabel(s, w) + ' مبني على ' + other, wordLabelFr(s, w) + ', mabnî sur ' + FR.bina[other]]);
  } else {
    const other: StateId = F.verb ? (st0 === 'raf' ? 'nasb' : 'raf') : st0 === 'raf' ? 'nasb' : 'raf';
    pairs.push([label(s, w.f) + stAr(other), labelFr(s, w.f) + stFr(other)]);
    if (isNiyaba(w)) {
      // même fonction et même état, mais avec la voyelle « normale » : l'enfant doit voir la marque secondaire
      pairs.push([label(s, w.f) + stAr(st0!), labelFr(s, w.f) + stFr(st0!)]);
    } else if (F.verb) {
      const third: StateId = st0 === 'jazm' ? 'nasb' : 'jazm';
      pairs.push([label(s, w.f) + stAr(third), labelFr(s, w.f) + stFr(third)]);
    } else {
      const alt = s.w.map(x => x.f).concat([s.distractor]).find(f => f !== w.f && FUNCS[f].state && !FUNCS[f].verb) ?? (st0 === 'raf' ? 'maful' : 'fail');
      pairs.push([label(s, alt) + stAr(st0!), labelFr(s, alt) + stFr(st0!)]);
    }
  }
  const uniq = pairs.filter((p, i) => pairs.findIndex(q => q[0] === p[0]) === i);
  const order = shuffle(uniq, s.id + wid);
  return { options: order.map(p => p[0]), answer: pairs[0][0], fr: Object.fromEntries(order) };
}

/* ---------- Score ---------- */
export type ErrBy = Partial<Record<'island' | 'cards' | 'units' | 'harakat' | 'justify', number>>;
export const stars = (errors: number) => (errors === 0 ? 3 : errors <= 2 ? 2 : 1);
const POINTS = { island: 1, cards: 2, units: 2, harakat: 2, justify: 3 } as const;
export function missionPoints(s: Sentence, errBy: ErrBy) {
  let p = 0;
  (Object.keys(POINTS) as (keyof typeof POINTS)[]).forEach(k => { if (k === 'units' && !unitsFor(s).length) return; if (!errBy[k]) p += POINTS[k]; });
  return p;
}
export function perfectSkills(s: Sentence, errBy: ErrBy): Record<SkillId, boolean> {
  return { island: !errBy.island, cards: !errBy.cards, units: unitsFor(s).length > 0 && !errBy.units, irab: !errBy.harakat && !errBy.justify };
}

/* ---------- Contrôle d'intégrité des données ---------- */
export function validateSentence(s: Sentence): string[] {
  const errs: string[] = [];
  if (!CHAPTERS.find(c => c.id === s.chapter)) errs.push('chapitre inconnu');
  s.w.forEach(w => {
    if (!FUNCS[w.f]) { errs.push(w.id + ': fonction inconnue ' + w.f); return; }
    if (isDecl(w) && HARAKA_END.test(w.t)) errs.push(w.id + ': mot déclinable écrit avec sa marque finale');
    if (isDecl(w) && !FUNCS[w.f].verb && typeof w.def !== 'boolean') errs.push(w.id + ': « def » manquant');
    if (w.mabni && !w.nat) errs.push(w.id + ': nom mabnî sans nature');
    if (w.f === 'majrur' && (!w.gov || s.w.find(x => x.id === w.gov)?.f !== 'harfJarr')) errs.push(w.id + ': majroûr sans préposition');
    if (!w.ghost && !gloss(w)) errs.push(w.id + ': traduction manquante dans FR.gloss');
    if (w.f === 'naat') {
      const m = w.of ? s.w.find(x => x.id === w.of) : undefined;
      if (!m) errs.push(w.id + ': نعت sans منعوت');
      else {
        if (stateOf(m) !== stateOf(w)) errs.push(w.id + ': نعت qui ne suit pas l’état de son منعوت');
        if (!!m.def !== !!w.def) errs.push(w.id + ': نعت qui ne suit pas la définition de son منعوت');
        if (s.w.indexOf(m) !== s.w.indexOf(w) - 1) errs.push(w.id + ': نعت pas juste après son منعوت');
      }
    }
    if (w.st && w.f !== 'naat') errs.push(w.id + ': état imposé hors نعت');
    if (w.decl && !DECLENSIONS[w.decl]) errs.push(w.id + ': déclinaison inconnue ' + w.decl);
    if (isDecl(w) && !signOf(w)) errs.push(w.id + ': pas de marque pour cet état dans sa déclinaison');
  });
  s.rules.forEach(r => { if (!RULES[r]) errs.push('règle inconnue ' + r); });
  const fs = s.w.map(w => w.f);
  const firstVerb = FUNCS[fs[0]].verb || (['harfNasb', 'harfJazm', 'harfNafy'].includes(fs[0]) && !!fs[1] && !!FUNCS[fs[1]].verb);
  if (s.structure === 'verbal' && !firstVerb) errs.push('phrase verbale sans verbe initial');
  if (fs.includes('fiilMudariNasb') && fs[fs.indexOf('fiilMudariNasb') - 1] !== 'harfNasb') errs.push('présent mansoûb sans particule de nasb');
  if (fs.includes('fiilMudariJazm') && fs[fs.indexOf('fiilMudariJazm') - 1] !== 'harfJazm') errs.push('présent majzoûm sans particule de jazm');
  if (s.structure === 'nominal' && !s.nasikh && FUNCS[fs[0]].verb) errs.push('phrase nominale commençant par un verbe');
  if (s.nasikh === 'inna' && !(fs.includes('ismInna') && fs.includes('khabarInna'))) errs.push('إنّ incomplète');
  if (s.nasikh === 'kana' && !(fs.includes('ismKana') && fs.includes('khabarKana'))) errs.push('كان incomplète');
  if (fs.includes('maful') && !fs.includes('fail')) errs.push('مفعول به sans فاعل');
  if (fs.includes('fiilAmr') && !s.w.some(w => w.ghost && !w.jawaz)) errs.push('impératif sans sujet caché');
  s.w.forEach(w => { if (w.ghost && !GHOST_FR[plain(w.t)]) errs.push(w.id + ': sujet caché inconnu'); });
  unitsFor(s).forEach(u => { const g = govWord(s, u); if (u.gov && (!g || !u.crew.some(c => plain(c) === plain(g.t)))) errs.push('équipier absent pour ' + u.id); });
  return errs;
}

/* ---------- Divers ---------- */
function hash(str: string) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
/** Mélange déterministe : la même mission propose toujours le même ordre. */
export function shuffle<T>(arr: T[], seed: string): T[] {
  const a = arr.slice(); let h = hash(seed);
  for (let i = a.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function nextMission(id: string) { const i = SENTENCES.findIndex(s => s.id === id); return SENTENCES[i + 1]?.id ?? null; }
export const STEPS = ['observe', 'island', 'cards', 'units', 'harakat', 'justify', 'end'] as const;
