/* ============================================================
   Cartes bonus : questions tirées des cartes du jeu (« L'œil du navigateur »,
   « Le capitaine enquêteur », « Attention aux pirates »…).
   Tout est calculé à partir des données de la phrase : aucune question
   n'est inventée, et la réponse est toujours vérifiée par le moteur.
   ============================================================ */
import { FUNCS, MARKS } from '../data/grammar';
import { UNITS } from '../data/units';
import { CARDS, type GameCard } from '../data/cartes';
import { FR } from '../data/fr';
import * as E from './grammar';
import type { FuncId, MarkAnswer, MarkId, Sentence, StateId, Unit, Word } from './types';

export type BonusKind =
  | 'firstWord' | 'countWords' | 'findVerb' | 'findFail' | 'findJarr'
  | 'whyIsland' | 'whyMansub' | 'withoutInna' | 'whoChanged' | 'missingHaraka'
  | 'toInna' | 'wrongTarget' | 'cannonInna' | 'swapped' | 'claimNominal' | 'irabNoHelp' | 'twoUnits';

/** Un mot de la phrase affichée dans la carte (texte éventuellement modifié par la question). */
export interface Tok { wid: string; text: string; hi?: boolean; miss?: boolean }
export interface BOpt { id: string; ar?: string; fr?: string }
export interface BonusQ {
  kind: BonusKind; sid: string;
  ask: [string, string];
  /** Phrase à montrer (null : pas de phrase, ou phrase intégrée aux options). */
  show: Tok[] | null;
  options: BOpt[];
  answer: string;
  /** Explication donnée après la bonne réponse. */
  why: [string, string];
}

const q = (w: Word) => '«' + E.plain(w.t) + '»';
const qf = (w: Word) => '« ' + E.plain(w.t) + ' »';
const visible = (s: Sentence) => s.w.filter(w => !w.ghost);
const toks = (s: Sentence, over: Record<string, Partial<Tok>> = {}): Tok[] => visible(s).map(w => ({ wid: w.id, text: E.render(w), ...over[w.id] }));
const wordOpts = (s: Sentence, except: string[] = []): BOpt[] => visible(s).filter(w => !except.includes(w.id)).map(w => ({ id: w.id, ar: E.render(w), fr: E.gloss(w) }));
/** Marque qu'aurait le mot dans un autre état (même déclinaison, tanwîn compris). */
const asState = (w: Word, st: StateId): MarkAnswer => E.expectedMark({ ...w, st });
const isTool = (s: Sentence, tool: string) => s.w.some(w => w.f === 'harfInna' && E.plain(w.t) === tool);
const INNA = 'إن';

function build(kind: BonusKind, s: Sentence, seed: string): Omit<BonusQ, 'kind' | 'sid'> | null {
  const vis = visible(s);
  switch (kind) {
    case 'firstWord': {
      const w = vis[0];
      return { ask: ['ما الكلمة الأولى في هذه الجملة؟', 'Quel est le premier mot de cette phrase ?'], show: toks(s), options: wordOpts(s), answer: w.id,
        why: ['نقرأ العربية من اليمين إلى اليسار، فالكلمة الأولى ' + q(w) + '.', 'L’arabe se lit de droite à gauche : le premier mot est ' + qf(w) + '.'] };
    }
    case 'countWords': {
      const n = vis.length, hidden = s.w.some(w => w.ghost);
      const opts = [n - 1, n, n + 1, n + 2].filter(x => x >= 1).slice(0, 4);
      return { ask: ['كم كلمة في هذه الجملة؟', 'Combien de mots contient cette phrase ?'], show: toks(s), options: opts.map(x => ({ id: String(x), fr: String(x), ar: String(x) })), answer: String(n),
        why: ['في الجملة ' + n + ' كلمات ظاهرة' + (hidden ? '، والفاعل ضمير مستتر لا يُرى.' : '.'), 'La phrase contient ' + n + ' mots' + (hidden ? ' visibles ; le sujet est un pronom caché, on ne le voit pas.' : '.')] };
    }
    case 'findVerb': {
      const vs = vis.filter(w => FUNCS[w.f].verb); if (vs.length !== 1) return null;
      const w = vs[0];
      return { ask: ['ما الفعل في هذه الجملة؟', 'Quel est le verbe de cette phrase ?'], show: toks(s), options: wordOpts(s), answer: w.id,
        why: [q(w) + ' ' + E.wordLabel(s, w) + '.', qf(w) + ' est le verbe : ' + E.wordLabelFr(s, w) + ' (' + E.gloss(w) + ').'] };
    }
    case 'findFail': {
      const w = vis.find(x => x.f === 'fail'); if (!w) return null;
      return { ask: ['أين الفاعل؟', 'Où se trouve le fâ’il (فاعل) ?'], show: toks(s), options: wordOpts(s), answer: w.id,
        why: [q(w) + ' فاعل: هو الذي قام بالفعل، وهو مرفوع.', qf(w) + ' est le fâ’il : c’est lui qui fait l’action. Il est marfoû’.'] };
    }
    case 'findJarr': {
      const w = vis.find(x => x.f === 'harfJarr'); if (!w) return null;
      return { ask: ['ابحث عن حرف الجر.', 'Repère le harf jarr (حرف الجر).'], show: toks(s), options: wordOpts(s), answer: w.id,
        why: [q(w) + ' حرف جر، والاسم بعده مجرور.', qf(w) + ' est une préposition (harf jarr) : le nom qui la suit devient majroûr.'] };
    }
    case 'whyIsland': {
      if (s.ambiguous || s.nasikh === 'kana' || (s.structure === 'verbal' && !FUNCS[vis[0].f].verb)) return null;
      const first = vis[0], ans = s.nasikh === 'inna' ? 'inna' : s.structure === 'nominal' ? 'nom' : 'verbe';
      const isl = s.structure === 'nominal' ? ['جزيرة الجملة الاسمية', 'l’île de la phrase nominale'] : ['جزيرة الجملة الفعلية', 'l’île de la phrase verbale'];
      return {
        ask: ['هذه الجملة في ' + isl[0] + '. لماذا؟', 'Cette phrase va sur ' + isl[1] + '. Pourquoi ?'], show: toks(s),
        options: E.shuffle([
          { id: 'nom', ar: 'لأنها تبدأ باسم', fr: 'Parce qu’elle commence par un nom (un pronom ou un démonstratif sont aussi des noms).' },
          { id: 'verbe', ar: 'لأنها تبدأ بفعل', fr: 'Parce qu’elle commence par un verbe.' },
          { id: 'inna', ar: 'لأن «إنّ» دخلت على مبتدأ وخبر', fr: 'Parce que « إنّ » s’est placé devant un moubtada’ et un khabar : la phrase reste nominale.' }
        ], seed),
        answer: ans,
        why: ans === 'inna' ? ['«' + E.plain(first.t) + '» حرف ناسخ يدخل على الجملة الاسمية، فتبقى اسمية.', '« ' + E.plain(first.t) + ' » est une particule qui entre sur une phrase nominale : la phrase reste nominale.']
          : ['الكلمة الأولى ' + q(first) + ' ' + E.natureOf(first) + '.', 'Le premier mot, ' + qf(first) + ', est ' + (ans === 'nom' ? 'un nom' : 'un verbe') + '.']
      };
    }
    case 'whyMansub': {
      const w = vis.find(x => E.isDecl(x) && E.stateOf(x) === 'nasb'); if (!w) return null;
      const pool: FuncId[] = ['maful', 'hal', 'fail', 'mubtada', 'khabar'];
      const others = E.shuffle(pool.filter(f => f !== w.f), seed).slice(0, 3);
      const opt = (f: FuncId): BOpt => ({ id: f, ar: 'لأنه ' + E.label(s, f), fr: 'Parce que c’est ' + E.labelFr(s, f) + ' (' + E.glossFn(s, f) + ').' });
      return { ask: ['لماذا ' + q(w) + ' منصوب؟', 'Pourquoi le mot ' + qf(w) + ' est-il mansoûb (منصوب) ?'], show: toks(s, { [w.id]: { hi: true } }),
        options: E.shuffle([opt(w.f), ...others.map(opt)], seed + 'o'), answer: w.f,
        why: [q(w) + ' ' + E.label(s, w.f) + '، و' + E.defLabel(s, w.f) + ' منصوب.', qf(w) + ' est ' + E.labelFr(s, w.f) + ' : c’est pour cela qu’il est mansoûb.'] };
    }
    case 'withoutInna': {
      if (!isTool(s, INNA)) return null;
      const orig = E.original(s)!, ism = orig.find(w => w.f === 'mubtada')!, kh = orig.find(w => w.f === 'khabar')!;
      const txt = (m: Record<string, MarkAnswer>) => orig.map(w => E.render(w, m[w.id])).join(' ');
      const cands: BOpt[] = [{ id: 'ok', ar: txt({}) }];
      if (E.isDecl(ism)) cands.push({ id: 'ismNasb', ar: txt({ [ism.id]: asState(ism, 'nasb') }) });
      if (E.isDecl(kh)) cands.push({ id: 'khNasb', ar: txt({ [kh.id]: asState(kh, 'nasb') }) });
      return { ask: ['ماذا يحدث لو حذفنا «إنّ»؟ اختر الجملة الصحيحة.', 'Que se passerait-il si on retirait « إنّ » ? Choisis la bonne phrase.'], show: toks(s),
        options: E.shuffle(cands, seed), answer: 'ok',
        why: ['بحذف «إنّ» يرجع اسمها مبتدأً مرفوعًا، ويبقى الخبر مرفوعًا.', 'Sans « إنّ », son ism redevient un moubtada’ marfoû’ (avec la damma), et le khabar reste marfoû’.'] };
    }
    case 'whoChanged': {
      const tgt = vis.find(w => ['ismInna', 'khabarKana', 'majrur', 'maful', 'fiilMudariNasb', 'fiilMudariJazm'].includes(w.f) && E.isDecl(w)); if (!tgt) return null;
      const GOV: Partial<Record<FuncId, FuncId>> = { ismInna: 'harfInna', khabarKana: 'fiilNaqis', fiilMudariNasb: 'harfNasb', fiilMudariJazm: 'harfJazm' };
      const gov = tgt.f === 'majrur' ? E.word(s, tgt.gov!) : GOV[tgt.f] ? s.w.find(w => w.f === GOV[tgt.f]) : s.w.find(w => FUNCS[w.f].verb);
      if (!gov || gov.ghost) return null;
      const st = E.stateOf(tgt)!, sign = FR.signs[E.signOf(tgt)!];
      const stA = { raf: 'مرفوعًا', nasb: 'منصوبًا', jarr: 'مجرورًا', jazm: 'مجزومًا' }[st], stF = FR.states[st][0];
      return { ask: ['من غيّر حركة آخر ' + q(tgt) + '؟', 'Le mot ' + qf(tgt) + ' finit par ' + sign + '. Qui a provoqué ce changement ?'], show: toks(s, { [tgt.id]: { hi: true } }),
        options: wordOpts(s, [tgt.id]), answer: gov.id,
        why: [q(gov) + ' هو الذي جعل ' + q(tgt) + ' ' + stA + '.', qf(gov) + ' (' + E.gloss(gov) + ') a rendu ' + qf(tgt) + ' ' + stF + ' : c’est lui qui a changé sa fin.'] };
    }
    case 'missingHaraka': {
      const decl = vis.filter(E.isDecl); if (!decl.length) return null;
      const w = E.shuffle(decl, seed)[0], exp = E.expectedMark(w) as MarkId;
      const set: MarkId[] = E.declOf(w).suffix ? ['aa', 'ww', 'yy', 'u'] : w.def || FUNCS[w.f].verb || E.declOf(w).noTanwin ? ['u', 'a', 'i', 'sk'] : ['un', 'an', 'in'];
      return { ask: ['اختفت حركة! ما الحركة الناقصة؟', 'Une haraka a disparu ! Laquelle manque à la fin de ' + qf(w) + ' ?'], show: toks(s, { [w.id]: { text: E.render(w, null), miss: true, hi: true } }),
        options: set.map(m => ({ id: m, ar: '◌' + MARKS[m].ch + ' ' + MARKS[m].ar, fr: FR.marks[m] })), answer: exp,
        why: ['«' + E.render(w) + '» ' + E.label(s, w.f) + '، وعلامته ' + MARKS[exp].ar + '.', '« ' + E.render(w) + ' » est ' + E.labelFr(s, w.f) + ' : il prend ' + FR.marks[exp] + '.'] };
    }
    case 'toInna': {
      if (s.nasikh || s.structure !== 'nominal') return null;
      const mb = s.w.find(w => w.f === 'mubtada'), kh = s.w.find(w => w.f === 'khabar');
      if (!mb || !kh || !E.isDecl(mb) || !E.isDecl(kh)) return null;
      const inna: Word = { id: 'inna', t: 'إِنَّ', f: 'harfInna' };
      const ism: Word = { ...mb, f: 'ismInna' }, khb: Word = { ...kh, f: 'khabarInna' };
      const txt = (a: MarkAnswer, b: MarkAnswer) => [E.render(inna), E.render(ism, a), E.render(khb, b)].join(' ');
      const markWith = (w: Word, v: 'damma' | 'fatha') => asState(w, v === 'damma' ? 'raf' : 'nasb');
      return { ask: ['حوّل هذه الجملة الاسمية بـ«إنّ». ما الجملة الصحيحة؟', 'Transforme cette phrase nominale avec « إنّ ». Quelle est la bonne phrase ?'], show: toks(s),
        options: E.shuffle([
          { id: 'ok', ar: txt(E.expectedMark(ism), E.expectedMark(khb)) },
          { id: 'noChange', ar: txt(markWith(ism, 'damma'), E.expectedMark(khb)) },
          { id: 'bothNasb', ar: txt(E.expectedMark(ism), markWith(khb, 'fatha')) }
        ], seed), answer: 'ok',
        why: ['«إنّ» تنصب المبتدأ ويصير اسمها، وترفع الخبر ويصير خبرها.', '« إنّ » rend le moubtada’ mansoûb (il devient son ism, avec une fatha) ; le khabar reste marfoû’.'] };
    }
    case 'wrongTarget': {
      const us = E.unitsFor(s); if (!us.length) return null;
      const u = E.shuffle(us, seed)[0], tgt = vis.find(w => w.f === u.target); if (!tgt) return null;
      const gov = E.govWord(s, u);
      const wrongW = E.shuffle(vis.filter(w => w.id !== tgt.id && w.id !== gov?.id), seed + 'w')[0]; if (!wrongW) return null;
      return { ask: ['أخطأ طاقم «' + u.ar + '» فأصاب ' + q(wrongW) + '. أيّ كلمة كان يجب أن يصيب؟', 'L’équipage « ' + u.fr + ' » (' + u.ar + ') a attaqué le mauvais mot : ' + qf(wrongW) + '. Quel mot fallait-il viser ?'],
        show: toks(s, { [wrongW.id]: { hi: true } }), options: wordOpts(s, [wrongW.id]), answer: tgt.id,
        why: ['مدفع «' + u.ar + '» يُصوَّب إلى ' + E.label(s, u.target) + '، وهو ' + q(tgt) + '.', 'Le canon de « ' + u.fr + ' » vise ' + E.labelFr(s, u.target) + ' : ici, c’est ' + qf(tgt) + '.'] };
    }
    case 'cannonInna': {
      if (!isTool(s, INNA)) return null;
      const ism = s.w.find(w => w.f === 'ismInna')!, kh = s.w.find(w => w.f === 'khabarInna')!;
      const hit = E.shuffle([ism, kh], seed)[0], ok = hit === ism;
      return { ask: ['أصاب مدفع «إنّ» ' + q(hit) + '. هل هذا صحيح؟', 'Le canon de « إنّ » a touché ' + qf(hit) + '. Est-ce correct ?'], show: toks(s, { [hit.id]: { hi: true } }),
        options: [{ id: 'oui', ar: 'نعم', fr: 'Oui' }, { id: 'non', ar: 'لا', fr: 'Non' }], answer: ok ? 'oui' : 'non',
        why: ['مدفع «إنّ» يصيب اسمها ' + q(ism) + ' فينصبه، والخبر ' + q(kh) + ' يبقى مرفوعًا.', 'Le canon de « إنّ » vise son ism, ' + qf(ism) + ', qui devient mansoûb. Le khabar, ' + qf(kh) + ', reste marfoû’.'] };
    }
    case 'swapped': {
      const decl = vis.filter(E.isDecl);
      const swap = (a: Word, b: Word) => asState(a, E.stateOf(b)!);
      const pairs: [Word, Word][] = [];
      decl.forEach((a, i) => decl.slice(i + 1).forEach(b => {
        const ma = swap(a, b), mb = swap(b, a);
        if (E.stateOf(a) !== E.stateOf(b) && ma !== 'mabni' && mb !== 'mabni' && ma !== E.expectedMark(a) && mb !== E.expectedMark(b)) pairs.push([a, b]);
      }));
      if (!pairs.length) return null;
      const [a, b] = E.shuffle(pairs, seed)[0];
      const allPairs: [Word, Word][] = [];
      vis.forEach((x, i) => vis.slice(i + 1).forEach(y => allPairs.push([x, y])));
      const key = (p: [Word, Word]) => p[0].id + '+' + p[1].id;
      const others = E.shuffle(allPairs.filter(p => key(p) !== key([a, b])), seed + 'p').slice(0, 2);
      const opt = (p: [Word, Word]): BOpt => ({ id: key(p), ar: E.plain(p[0].t) + ' + ' + E.plain(p[1].t), fr: E.plain(p[0].t) + ' et ' + E.plain(p[1].t) });
      return { ask: ['تبادلت كلمتان حركتيهما! ما هما؟', 'Deux mots ont échangé leurs harakât ! Lesquels ?'],
        show: toks(s, { [a.id]: { text: E.render(a, swap(a, b)) }, [b.id]: { text: E.render(b, swap(b, a)) } }),
        options: E.shuffle([opt([a, b]), ...others.map(opt)], seed + 'o'), answer: key([a, b]),
        why: ['الصواب: «' + E.render(a) + '» و«' + E.render(b) + '».', 'La bonne écriture : « ' + E.render(a) + ' » (' + E.labelFr(s, a.f) + ') et « ' + E.render(b) + ' » (' + E.labelFr(s, b.f) + ').'] };
    }
    case 'claimNominal': {
      if (s.ambiguous) return null;
      const yes = s.structure === 'nominal', first = vis[0], verb = vis.find(w => FUNCS[w.f].verb) ?? first;
      return { ask: ['يقول القائد إن هذه الجملة اسمية. هل هو على حق؟', 'Le capitaine affirme que cette phrase est nominale. A-t-il raison ?'], show: toks(s),
        options: [{ id: 'oui', ar: 'نعم', fr: 'Oui, il a raison' }, { id: 'non', ar: 'لا', fr: 'Non, il se trompe' }], answer: yes ? 'oui' : 'non',
        why: yes ? ['نعم، الجملة اسمية' + (s.nasikh ? ': «' + E.plain(first.t) + '» دخلت على مبتدأ وخبر.' : ': تبدأ باسم.'), 'Oui : la phrase est nominale' + (s.nasikh ? ', « ' + E.plain(first.t) + ' » est entré sur un moubtada’ et un khabar.' : ', elle commence par un nom.')]
          : FUNCS[first.f].verb
            ? ['لا، الجملة فعلية: تبدأ بفعل ' + q(first) + '.', 'Non : la phrase est verbale, elle commence par le verbe ' + qf(first) + '.']
            : ['لا، الجملة فعلية: ' + q(first) + ' حرف، وبعده الفعل ' + q(verb) + '.', 'Non : la phrase est verbale. ' + qf(first) + ' est une petite particule, et juste après vient le verbe ' + qf(verb) + '.'] };
    }
    case 'irabNoHelp': {
      const ids = E.justifyTargets(s).filter(id => !E.word(s, id).ghost); if (!ids.length) return null;
      const wid = E.shuffle(ids, seed)[0], w = E.word(s, wid), j = E.justifyOptions(s, wid);
      return { ask: ['أعرب ' + q(w) + ' دون مساعدة.', 'Fais l’i’rab de ' + qf(w) + ' sans regarder tes aides.'], show: toks(s, { [wid]: { hi: true } }),
        options: j.options.map((o, i) => ({ id: String(i), ar: o, fr: j.fr[o] })), answer: String(j.options.indexOf(j.answer)),
        why: [E.irab(s, w), E.irabFr(s, w)] };
    }
    case 'twoUnits': {
      const us = E.unitsFor(s); if (us.length !== 2) return null;
      const key = (p: Unit[]) => p.map(u => u.id).sort().join('+');
      const all: Unit[][] = [];
      UNITS.forEach((a, i) => UNITS.slice(i + 1).forEach(b => all.push([a, b])));
      const others = E.shuffle(all.filter(p => key(p) !== key(us)), seed).slice(0, 3);
      const opt = (p: Unit[]): BOpt => ({ id: key(p), ar: p.map(u => u.ar).join(' + '), fr: p.map(u => u.fr).join(' + ') });
      return { ask: ['يجب أن يتدخّل طاقمان. اخترهما.', 'Deux équipages doivent intervenir. Lesquels ?'], show: toks(s),
        options: E.shuffle([opt(us), ...others.map(opt)], seed + 'o'), answer: key(us),
        why: [us.map(u => '«' + u.ar + '»: ' + u.mission).join(' — '), us.map(u => u.fr + ' : ' + u.missionFr).join(' ')] };
    }
  }
}

export function makeBonus(kind: BonusKind, s: Sentence, seed: string): BonusQ | null {
  const b = build(kind, s, seed);
  if (!b || b.options.length < 2) return null;
  return { kind, sid: s.id, ...b };
}

export interface Draw { card: GameCard; q: BonusQ | null }

/** Tire une carte pour la phrase s. En solo, seulement des cartes vérifiées par le jeu ;
 *  en famille, aussi des cartes validées par les joueurs. */
export function drawCard(s: Sentence, seed: string, family = false): Draw {
  const autos = CARDS.filter(c => c.role === 'auto' && c.kind && makeBonus(c.kind, s, seed));
  const deck: GameCard[] = [...autos];
  if (autos.length) deck.push(...CARDS.filter(c => c.role === 'tempete'));
  if (family) deck.push(...CARDS.filter(c => c.role === 'famille' && (!c.nominalOnly || (s.structure === 'nominal' && !s.nasikh))));
  const card = E.shuffle(deck, seed)[0];
  if (card.role === 'famille') return { card, q: null };
  const kind = card.role === 'tempete' ? E.shuffle(autos, seed + 't')[0].kind! : card.kind!;
  return { card, q: makeBonus(kind, s, seed) };
}

/** Carte « Mission » affichée au début d'une étape, seulement quand son texte correspond à la phrase. */
export function stepCard(s: Sentence, step: string): string | null {
  switch (step) {
    case 'island': return 'm-ile';
    case 'cards': return s.w.some(w => w.f === 'maful') ? 'm-maful' : null;
    case 'units': return E.unitsFor(s).length ? 'm-equipages' : null;
    case 'harakat': return s.w.some(w => E.isDecl(w) && E.stateOf(w) === 'raf') ? 'm-marfou' : null;
    case 'justify': return 'm-irab';
    default: return null;
  }
}

/** Cartes trésor gagnées à la fin d'une mission (pièces d'or). */
export function treasures(s: Sentence, errBy: E.ErrBy): { card: string; coins: number }[] {
  const out: { card: string; coins: number }[] = [];
  if (!errBy.island) out.push({ card: 't-ile', coins: 1 });
  if (E.unitsFor(s).length && !errBy.units) out.push({ card: 't-tirs', coins: 2 });
  return out;
}
