/* Une mission : observer → île → cartes → unités → harakât → i'rab → bilan.
   Toute la validation passe par src/engine/grammar.ts ; ce composant ne fait qu'afficher. */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import * as E from '../engine/grammar';
import { FUNCS, MARKS, LETTER_MARKS as LETTERS, STATES, SIGN_NAMES } from '../data/grammar';
import { CHAPTERS, GRADES } from '../data/chapters';
import { RULES } from '../data/rules';
import { UNITS } from '../data/units';
import { SENTENCES } from '../data/sentences';
import { FR } from '../data/fr';
import type { FuncId, MarkAnswer, MarkId, Structure, Unit } from '../engine/types';
import type { Progress } from '../engine/progress';
import { Ar, useLang } from '../ui/i18n';
import { CannonIcon, GradeImg, Icon, Img, LockIcon, Stamp, Star, asset } from '../ui/art';
import { CAPS, CHFR, PRAISE, ST, STEP_LABELS, UFR, crewTr, islandMsg, shortFr } from '../ui/labels';
import { LangButton, Sheet, type Session } from './common';
import { Bonus, CardImg, CoinIcon, type BonusResult } from './Cards';
import { stepCard, treasures } from '../engine/bonus';
/** Durée d'affichage de la carte Mission en grand (doit suivre l'animation .cardintro du CSS). */
const CARD_MS = 4000;

type Fb = { kind: 'ok' | 'bad' | 'info'; ar: string; fr: string; arw?: string };
type Fix = { ar: string; fr: string };
interface GS {
  step: number; errors: number; errBy: E.ErrBy; fixes: Fix[]; wins: number;
  placed: Record<string, FuncId>; selCard: FuncId | null; island: Structure | null;
  revealed: Record<string, boolean>; mabniOk: Record<string, boolean>; unitDone: Record<string, boolean>;
  u: string | null; crewPick: string | null; aim: string | null; badCrew: string[];
  hQ: string[]; hI: number; badMarks: MarkAnswer[];
  jQ: string[]; jI: number; badOpts: number[]; goodOpt: number | null;
  busy: boolean; fb: Fb | null;
}
interface Props {
  mid: string; P: Progress; sound: boolean; session: Session | null;
  setSession: (f: (s: Session | null) => Session | null) => void;
  onPlay: (id: string) => void; onMap: () => void; onBook: (fresh: string) => void; onEndMatch: () => void;
  onToggleSound: () => void; onToggleLang: () => void; onProgress: () => void;
}

const init = (): GS => ({ step: 0, errors: 0, errBy: {}, fixes: [], wins: 0, placed: {}, selCard: null, island: null, revealed: {}, mabniOk: {}, unitDone: {},
  u: null, crewPick: null, aim: null, badCrew: [], hQ: [], hI: 0, badMarks: [], jQ: [], jI: 0, badOpts: [], goodOpt: null, busy: false, fb: null });

let audio: AudioContext | null = null;
function beep(on: boolean, ok: boolean) {
  if (!on) return;
  try {
    audio = audio ?? new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.setValueAtTime(ok ? 660 : 220, t); if (ok) o.frequency.setValueAtTime(880, t + 0.09);
    g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g).connect(audio.destination); o.start(); o.stop(t + 0.32);
  } catch { /* son indisponible */ }
}

export default function Game(p: Props) {
  const { L, isFr, num } = useLang();
  const s = E.byId(p.mid);
  const [gs, setGs] = useState<GS>(init);
  const S = useRef(gs); S.current = gs;
  const up = (patch: Partial<GS> | ((g: GS) => Partial<GS>)) => setGs(g => { const n = { ...g, ...(typeof patch === 'function' ? patch(g) : patch) }; S.current = n; return n; });
  const [fx, setFx] = useState<{ wid: string; cls: string; n: number } | null>(null);
  const [pulseUnit, setPulseUnit] = useState<string | null>(null);
  const [beamSt, setBeam] = useState<{ x1: number; y1: number; x2: number; y2: number; w: number; h: number; color: string; ok: boolean; n: number } | null>(null);
  const [result, setResult] = useState<ResultData | null>(null);
  const [intro, setIntro] = useState<{ id: string; n: number } | null>(null);
  const [ghost, setGhost] = useState<{ f: FuncId; x: number; y: number; over: string | null } | null>(null);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ f: FuncId; x: number; y: number; moved: boolean } | null>(null);
  const session = p.session;
  const step = E.STEPS[gs.step];
  const chapter = CHAPTERS.find(c => c.id === s.chapter)!;
  const player = session ? session.players[session.turn % session.players.length] : null;

  /* ---------- petits utilitaires ---------- */
  const anim = (wid: string, cls: string) => setFx(f => ({ wid, cls, n: (f?.n ?? 0) + 1 }));
  const praise = (n: number) => L(...PRAISE[n % PRAISE.length]);
  const fb = (kind: Fb['kind'], ar: string, fr: string, arw?: string) => up({ fb: { kind, ar, fr, arw } });
  const right = (ar: string, fr: string, arw?: string) => { up(g => ({ wins: g.wins + 1, fb: { kind: 'ok', ar, fr, arw } })); beep(p.sound, true); };
  const wrong = (ar: string, fr: string, fix: Fix, wid?: string) => {
    const k = step as keyof E.ErrBy;
    up(g => ({ errors: g.errors + 1, errBy: { ...g.errBy, [k]: (g.errBy[k] ?? 0) + 1 }, fixes: [...g.fixes, fix], fb: { kind: 'bad', ar, fr } }));
    beep(p.sound, false); if (wid) anim(wid, 'shake');
  };
  const wq = (w: { t: string; ghost?: boolean }) => (w.ghost ? 'le sujet caché' : '« ' + E.plain(w.t) + ' »');
  const uName = (u: Unit) => L(u.captain, UFR[u.id].cap);

  /* ---------- passage d'étape ---------- */
  function goStep(n: number) {
    const name = E.STEPS[n];
    if (session?.mode === 'coop' && n > 1 && name !== 'end') p.setSession(x => (x ? { ...x, turn: x.turn + 1 } : x));
    const patch: Partial<GS> = { step: n, selCard: null, u: null, crewPick: null, aim: null, fb: null, badMarks: [], badOpts: [], goodOpt: null };
    if (name === 'harakat') { patch.hQ = E.harakatTargets(s, S.current.revealed); patch.hI = 0; }
    if (name === 'justify') { patch.jQ = E.justifyTargets(s); patch.jI = 0; }
    if (name === 'units' && !E.unitsFor(s).length) patch.fb = { kind: 'info', ar: 'لا تحتاج هذه الجملة إلى وحدة: المبتدأ والخبر مرفوعان في الجملة الاسمية البسيطة.', fr: 'Dans une phrase nominale simple, personne ne vient changer les mots : le moubtada’ et le khabar restent marfoû’ (avec la damma).' };
    if (name === 'observe') patch.fb = { kind: 'info', ar: 'الدائرة المنقّطة تعني أن حركة آخر الكلمة مخفيّة: ستجدها بنفسك!', fr: 'Le petit cercle pointillé signifie que la dernière voyelle du mot est cachée : tu vas la retrouver toi-même ! (L’arabe se lit de droite à gauche.)' };
    up(patch);
    const sc = stepCard(s, name);
    if (sc && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIntro(o => ({ id: sc, n: (o?.n ?? 0) + 1 }));
      setTimeout(() => setIntro(o => (o?.id === sc ? null : o)), CARD_MS);
    } else setIntro(null);
    if (name === 'end') finish();
  }
  useEffect(() => { goStep(0); /* eslint-disable-line */ }, []);
  const next = () => goStep(S.current.step + 1);

  function finish() {
    const g = S.current, res = p.P.complete(s.id, g.errors, E.perfectSkills(s, g.errBy)), pts = E.missionPoints(s, g.errBy);
    const tr = treasures(s, g.errBy); p.P.addCoins(tr.reduce((a, t) => a + t.coins, 0));
    if (session) p.setSession(x => {
      if (!x) return x;
      if (x.mode === 'coop') return { ...x, team: x.team + pts };
      const i = x.turn % x.players.length;
      return { ...x, players: x.players.map((pl, j) => (j === i ? { ...pl, score: pl.score + pts } : pl)) };
    });
    p.onProgress();
    setTimeout(() => setResult({ newGrades: res.newGrades, pts, treasures: tr }), 450);
  }

  /* ---------- étape 2 : île ---------- */
  function onIsland(choice: Structure) {
    if (step !== 'island' || gs.island) return;
    const r = E.checkIsland(s, choice), m = islandMsg(r);
    if (r.ok) { up({ island: s.structure }); if (r.accepted) { fb('info', m[0], m[1]); beep(p.sound, true); } else right(m[0], m[1]); }
    else wrong(m[0], m[1], { ar: 'اختيار جزيرة الجملة ' + (choice === 'nominal' ? 'الاسمية' : 'الفعلية'), fr: 'Île de la phrase ' + (choice === 'nominal' ? 'nominale' : 'verbale') + ' choisie au lieu de la phrase ' + (s.structure === 'nominal' ? 'nominale' : 'verbale') + '.' });
  }

  /* ---------- étape 3 : cartes ---------- */
  const cardsDone = (placed: Record<string, FuncId>) => s.w.every(w => FUNCS[w.f].given || placed[w.id]);
  function placeCard(func: FuncId, wid: string) {
    const w = E.word(s, wid);
    if (S.current.placed[wid]) { fb('info', 'هذه الكلمة لها بطاقة بالفعل.', 'Ce mot a déjà sa carte.'); return; }
    const r = E.checkCard(s, func, wid), nmA = w.ghost ? 'الضمير المستتر' : '«' + E.plain(w.t) + '»';
    if (r.ok) {
      const placed = { ...S.current.placed, [wid]: func };
      up({ placed, selCard: null }); anim(wid, 'flash');
      if (cardsDone(placed)) right('أحسنت! كل كلمة في مكانها.', 'Bravo ! Chaque mot a sa fonction.');
      else right(praise(gs.wins) + ' ' + nmA + ' ' + E.label(s, w.f) + (w.ghost ? ': الفاعل هنا مختبئ، تقديره «' + E.ghostOf(w)[0] + '».' : '.'),
        praise(gs.wins) + ' ' + wq(w) + (w.ghost ? ' : le sujet est caché, c’est « ' + E.ghostOf(w)[1] + ' » (' + E.ghostOf(w)[2] + ') qui fait l’action. C’est le ' : ' est le ') + E.labelFr(s, w.f) + ' (' + E.label(s, w.f) + ') : ' + E.glossFn(s, w.f) + '.');
    } else if (r.key === 'givenWord') {
      fb('info', nmA + ' ' + E.wordLabel(s, w) + '، ولها بطاقتها. اختر كلمة أخرى.', wq(w) + ' a déjà son étiquette. Choisis un autre mot.');
    } else {
      wrong('هذه الكلمة ' + nmA + ' ' + E.label(s, r.actual) + '. ' + E.seek(s, r.seek),
        'Ce mot, ' + wq(w) + ', est ' + E.labelFr(s, r.actual) + ' (' + E.glossFn(s, r.actual) + '). Pour la carte ' + E.labelFr(s, r.seek) + ' : ' + E.seekFr(s, r.seek),
        { ar: 'بطاقة «' + E.label(s, r.seek) + '» وُضعت على ' + nmA + '، والصواب: ' + E.label(s, r.actual), fr: 'Carte ' + E.labelFr(s, r.seek) + ' posée sur ' + wq(w) + ', qui est en fait ' + E.labelFr(s, r.actual) + '.' }, wid);
    }
  }
  // glisser-déposer (souris, doigt, stylet)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current; if (!d) return;
      if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 8) return;
      d.moved = true; e.preventDefault();
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.word');
      setGhost({ f: d.f, x: e.clientX, y: e.clientY, over: el?.dataset.w ?? null });
    };
    const end = (e: PointerEvent) => {
      const d = drag.current; drag.current = null; if (!d || !d.moved) return;
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('.word');
      setGhost(null);
      if (el?.dataset.w && e.type === 'pointerup') placeCard(d.f, el.dataset.w);
    };
    document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', end); };
  });
  const cardDown = (f: FuncId) => (e: RPointerEvent) => { drag.current = { f, x: e.clientX, y: e.clientY, moved: false }; };
  function clickCard(f: FuncId) {
    if (ghost) return;
    const sel = gs.selCard === f ? null : f; up({ selCard: sel });
    if (sel) fb('info', 'بطاقة «' + E.label(s, sel) + '»: اضغط الآن على الكلمة المناسبة.', 'Carte ' + E.labelFr(s, sel) + ' choisie : touche maintenant le bon mot dans la phrase.');
  }

  /* ---------- étape 4 : unités ---------- */
  function pickUnit(id: string) {
    if (step !== 'units' || gs.busy || gs.unitDone[id]) return;
    const u = E.unitById(id);
    if (!E.checkVehicle(s, id).ok) {
      wrong('«' + u.captain + '» ليس له عمل في هذه الجملة. ' + u.mission + '. هل ترى ذلك هنا؟', 'Le ' + UFR[id].cap + ' n’a rien à faire ici. Sa mission : ' + u.missionFr + ' Vois-tu cela dans cette phrase ?',
        { ar: 'اختيار «' + u.ar + '» وهي لا تعمل في هذه الجملة', fr: 'Choix du ' + UFR[id].cap + ', qui n’agit pas dans cette phrase.' });
      return;
    }
    up({ u: id, crewPick: null, aim: null, badCrew: [], fb: { kind: 'info', ar: 'قائد «' + u.ar + '»: ' + u.mission + '.', fr: UFR[id].cap + ' : ' + u.missionFr } });
  }
  function pickCrew(c: string) {
    const u = E.unitById(gs.u!), r = E.checkCrew(s, u.id, c);
    if (!r.ok) {
      up(g => ({ badCrew: [...g.badCrew, c] }));
      wrong('«' + c + '» ليس في هذه الجملة. انظر جيدًا: أيّ أخت من أخوات «' + u.ar.split(' ')[0] + '» تراها؟', '« ' + c + ' » (' + crewTr(c) + ') n’est pas dans la phrase. Regarde bien : quel membre de l’équipage vois-tu dans la phrase ?',
        { ar: 'اختيار البحّار «' + c + '» بدل «' + r.expected + '»', fr: 'Équipier « ' + c + ' » choisi au lieu de « ' + r.expected + ' ».' });
      return;
    }
    up({ crewPick: c }); right('صحيح! «' + c + '» في الجملة. الآن صوّب المدفع.', 'Exact ! « ' + c + ' » (' + crewTr(c) + ') est bien dans la phrase. Maintenant, vise !');
  }
  function aimAt(wid: string) {
    const u = gs.u ? E.unitById(gs.u) : null;
    if (!u || (u.crew.length && !gs.crewPick)) { fb('info', 'اختر القائد وبحّاره أولًا.', 'Choisis d’abord le capitaine et son équipier.'); return; }
    if (!E.word(s, wid).ghost) up({ aim: wid });
  }
  function fire() {
    const u = E.unitById(gs.u!), wid = gs.aim!, w = E.word(s, wid), r = E.checkUnit(s, u.id, wid);
    up({ busy: true });
    const color = r.ok ? `var(--${u.effect})` : '#9aa7b3';
    const b = board.current?.getBoundingClientRect();
    const ue = board.current?.querySelector(`[data-u="${u.id}"] img`), we = board.current?.querySelector(`[data-w="${wid}"] .ar`);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (b && ue && we && !reduce) {
      const a = ue.getBoundingClientRect(), c = we.getBoundingClientRect();
      setBeam(o => ({ x1: a.left + a.width * 0.75 - b.left, y1: a.top + a.height * 0.7 - b.top, x2: c.left + c.width / 2 - b.left, y2: c.top + c.height / 2 - b.top, w: b.width, h: b.height, color, ok: r.ok, n: (o?.n ?? 0) + 1 }));
      setTimeout(() => setBeam(null), 1400);
    }
    setTimeout(() => {
      up({ busy: false });
      if (r.ok) {
        const unitDone = { ...S.current.unitDone, [u.id]: true };
        up({ unitDone, revealed: { ...S.current.revealed, [wid]: true }, u: null, aim: null, crewPick: null });
        anim(wid, 'flash'); const e = unitExplain(u, w); right(e.ar, e.fr, e.arw);
      } else {
        up({ aim: null });
        wrong('أخطأ المدفع الهدف! «' + E.plain(w.t) + '» ' + E.label(s, w.f) + '، ومدفع «' + u.ar + '» يُصوَّب إلى: ' + u.canon + '. ' + E.seek(s, u.target),
          'Tir manqué ! « ' + E.plain(w.t) + ' » est ' + E.labelFr(s, w.f) + '. Le canon du ' + UFR[u.id].cap + ' vise ' + UFR[u.id].canon + '. ' + E.seekFr(s, u.target),
          { ar: 'مدفع «' + u.ar + '» أُطلق على «' + E.plain(w.t) + '» بدل ' + E.label(s, u.target), fr: 'Canon du ' + UFR[u.id].cap + ' tiré sur « ' + E.plain(w.t) + ' » au lieu du ' + E.labelFr(s, u.target) + '.' }, wid);
      }
    }, reduce ? 0 : 650);
  }
  function unitExplain(u: Unit, w: ReturnType<typeof E.word>) {
    const word = E.plain(w.t), N = E.toolName(s), Nf = E.toolTr(s), sg = E.signOf(w)!, em = E.expectedMark(w) as MarkId;
    const tw = MARKS[em].tanwin, sAr = SIGN_NAMES[sg] + (tw ? ' (مع التنوين)' : ''), sFr = FR.signs[sg] + (tw ? ' avec le tanwîn' : '');
    const niyAr = E.isNiyaba(w) ? ' ' + E.declOf(w).why![0] : '', niyFr = E.isNiyaba(w) ? ', ' + E.declOf(w).why![1] : '';
    if (u.id === 'inna' || u.id === 'kana') {
      const arw = E.original(s)!.map(x => E.render(x)).join(' ') + '  ←  ' + E.sentenceText(s);
      if (u.id === 'inna') return { arw, ar: 'دخلت «' + N + '» على المبتدأ «' + word + '» فصار اسمَها منصوبًا، وعلامة نصبه ' + sAr + niyAr + '. والخبر يبقى مرفوعًا ويصير خبرَ ' + N + '.', fr: 'Avant / après : « ' + N + ' » (' + Nf + ') s’est placé devant le moubtada’ « ' + word + ' ». Il devient l’ism de ' + Nf + ' et passe au mansoûb : sa marque est ' + sFr + niyFr + '. Le khabar, lui, reste marfoû’.' };
      return { arw, ar: 'دخلت «' + N + '» فبقي الاسم مرفوعًا وصار اسمَها، وصار الخبر «' + word + '» خبرَها منصوبًا، وعلامة نصبه ' + sAr + niyAr + '.', fr: 'Avant / après : « ' + N + ' » (' + Nf + ') est arrivé. Le sujet reste marfoû’ (c’est l’ism de ' + Nf + '), mais le khabar « ' + word + ' » devient mansoûb : sa marque est ' + sFr + niyFr + '.' };
    }
    if (u.id === 'maful') return { arw: undefined, ar: '«' + word + '» وقع عليه الفعل، فهو مفعول به منصوب، وعلامة نصبه ' + sAr + niyAr + '.', fr: '« ' + word + ' » (' + E.gloss(w) + ') subit l’action : c’est le maf’oûl bihi. Il est mansoûb ; sa marque est ' + sFr + niyFr + '.' };
    if (u.id === 'hal') return { arw: undefined, ar: '«' + word + '» يبيّن هيئة صاحبه حين وقع الفعل، فهو حال منصوب، وعلامة نصبه ' + sAr + '.', fr: '« ' + word + ' » (' + E.gloss(w) + ') dit comment était quelqu’un pendant l’action : c’est le hâl. Il est mansoûb ; sa marque est ' + sFr + '.' };
    const gw = E.govWord(s, u) ?? (w.gov ? E.word(s, w.gov) : undefined), g = gw ? E.plain(gw.t) : '';
    if (u.id === 'lan' || u.id === 'lam') return { arw: undefined, ar: 'أطلق البحّار «' + g + '» مدفعه على الفعل المضارع «' + word + '» ف' + (u.effect === 'jazm' ? 'جزمه' : 'نصبه') + '، وعلامة ' + (u.effect === 'jazm' ? 'جزمه' : 'نصبه') + ' ' + SIGN_NAMES[sg] + '.', fr: 'L’équipier « ' + g + ' » (' + crewTr(g) + ') a tiré sur le verbe au présent « ' + word + ' » : il devient ' + ST[u.effect][1] + ' et prend ' + FR.signs[sg] + '.' };
    return { arw: undefined, ar: 'أطلق البحّار «' + g + '» مدفعه على الكلمة التي بعده «' + word + '» فجرّها، وعلامة جرها ' + sAr + niyAr + '.', fr: 'L’équipier « ' + g + ' » (' + crewTr(g) + ') a tiré sur le mot juste après lui, « ' + word + ' » : ce nom devient majroûr ; sa marque est ' + sFr + niyFr + '.' };
  }


  /* ---------- étape 5 : harakât ---------- */
  function onMark(k: MarkAnswer) {
    const wid = gs.hQ[gs.hI], w = E.word(s, wid), r = E.checkMark(s, wid, k), F = FUNCS[w.f], st = E.stateOf(w), nm = '«' + E.plain(w.t) + '»', nmF = '« ' + E.plain(w.t) + ' »';
    if (r.ok) {
      if (k === 'mabni') {
        up(g => ({ mabniOk: { ...g.mabniOk, [wid]: true } }));
        right('صحيح! ' + nm + ' ' + (w.mabni ? w.nat + ' مبني على ' + w.mabni + '، لا تتغيّر حركته، وهو في محل ' + STATES[st!].mahall + '.' : E.wordLabel(s, w) + ' مبني على ' + F.mabni + '.'),
          'Exact ! ' + nmF + ' est mabnî : sa fin ne change jamais. ' + (w.mabni ? 'C’est un ' + FR.nat[w.nat!] + ' ; comme il est ' + E.labelFr(s, w.f) + ', on dit qu’il est « en position de ' + FR.states[st!][1] + ' ».' : 'C’est ' + E.wordLabelFr(s, w) + ', toujours terminé par ' + FR.bina[F.mabni!] + '.'));
      } else {
        up(g => ({ revealed: { ...g.revealed, [wid]: true } }));
        const tw = MARKS[k].tanwin, niy = E.isNiyaba(w);
        right(praise(gs.wins) + ' «' + E.render(w) + '» ' + E.label(s, w.f) + ' ' + ST[st!][0] + '، وعلامة ' + STATES[st!].sign + ' ' + SIGN_NAMES[E.signOf(w)!] + (niy ? ' ' + E.declOf(w).why![0] : '') + (tw ? '، وجاءت بالتنوين لأنها نكرة.' : '.'),
          praise(gs.wins) + ' « ' + E.render(w) + ' » est ' + E.labelFr(s, w.f) + ', donc ' + ST[st!][1] + ' : sa marque est ' + FR.signs[E.signOf(w)!] + (niy ? ', ' + E.declOf(w).why![1] : '') + (tw ? ', avec un tanwîn car le mot est indéfini (sans « al- »).' : '.'));
      }
      anim(wid, 'flash');
      setTimeout(() => up(g => ({ hI: g.hI + 1, badMarks: [] })), 650);
      return;
    }
    const expA = r.exp === 'mabni' ? 'مبني' : MARKS[r.exp].ar, expF = r.exp === 'mabni' ? 'mabnî' : FR.marks[r.exp];
    const chA = k === 'mabni' ? 'مبني' : MARKS[k].ar, chF = k === 'mabni' ? 'mabnî' : FR.marks[k];
    const M: Record<E.MarkKey, [string, string]> = {
      isMabni: [nm + ' ' + (w.mabni ? w.nat : E.wordLabel(s, w)) + '، وهي مبنية: لا تتغيّر حركة آخرها مهما كان موقعها. اختر «مبني».', nmF + ' est ' + (w.mabni ? 'un ' + FR.nat[w.nat!] : E.wordLabelFr(s, w)) + ' : c’est un mot mabnî, sa fin ne change jamais. Choisis « mabnî ».'],
      isMurab: [nm + ' ' + E.label(s, w.f) + '، وهي معربة: تتغيّر حركة آخرها حسب موقعها. اختر حركتها.', nmF + ' est ' + E.labelFr(s, w.f) + ' : c’est un mot mou’rab, sa fin change selon sa fonction. Choisis sa voyelle.'],
      sukunNoun: ['السكون لا يكون علامة إعراب في الأسماء. ' + nm + ' ' + E.label(s, w.f) + ' ' + (st ? ST[st][0] : '') + '.', 'Le soukoûn n’est jamais la marque d’un nom. ' + nmF + ' est ' + E.labelFr(s, w.f) + ', donc ' + (st ? ST[st][1] : '') + '.'],
      sukunVerb: ['السكون علامة الجزم، ويأتي بعد «لم» مثلًا. وهنا ' + nm + ' فعل مضارع ' + (st ? ST[st][0] : '') + '.', 'Le soukoûn sert au jazm (par exemple après « لم »). Ici, ' + nmF + ' est un verbe au présent ' + (st ? ST[st][1] : '') + '.'],
      verbNoTanwin: ['الحركة صحيحة، لكن الفعل لا يأخذ التنوين أبدًا.', 'Bonne voyelle, mais un verbe ne prend jamais de tanwîn.'],
      needTanwin: ['اخترت الحركة الصحيحة، لكن ' + nm + ' نكرة ليس فيها «ال»، فتحتاج إلى التنوين.', 'Bonne voyelle ! Mais ' + nmF + ' est indéfini (il n’a pas « al- ») : il lui faut le tanwîn.'],
      noTanwinDef: ['الحركة صحيحة، لكن ' + nm + ' معرّفة بـ«ال»، فلا تنوين فيها.', 'Bonne voyelle ! Mais ' + nmF + ' commence par « al- » : pas de tanwîn.'],
      wrongState: w.f === 'naat' && w.of
        ? [nm + ' نعت لـ«' + E.plain(E.word(s, w.of).t) + '»، والنعت يتبع منعوته: ' + (st ? ST[st][0] : '') + ' مثله.', nmF + ' est le na’t de « ' + E.plain(E.word(s, w.of).t) + ' » : il le suit, donc il est ' + (st ? ST[st][1] : '') + ' comme lui.']
        : E.isNiyaba(w)
        ? [nm + ' ' + E.declOf(w).ar + '، و' + E.defLabel(s, w.f) + ' ' + (st ? ST[st][0] : '') + '، وعلامته ' + SIGN_NAMES[E.signOf(w)!] + ' ' + E.declOf(w).why![0] + '.', nmF + ' est ' + E.labelFr(s, w.f) + ', donc ' + (st ? ST[st][1] : '') + ' ; sa marque est ' + FR.signs[E.signOf(w)!] + ', ' + E.declOf(w).why![1] + '.']
        : [nm + ' ' + E.label(s, w.f) + '، و' + E.defLabel(s, w.f) + ' ' + (st ? ST[st][0] : '') + '. تذكّر: الضمة للرفع، والفتحة للنصب، والكسرة للجر، والسكون للجزم.', nmF + ' est ' + E.labelFr(s, w.f) + ', et le ' + E.labelFr(s, w.f) + ' est ' + (st ? ST[st][1] : '') + '. Rappel : damma pour le raf’, fatha pour le nasb, kasra pour le jarr, soukoûn pour le jazm.'],
      needLetter: [nm + ' ' + E.declOf(w).ar + '، وعلامته حرف وليست حركة: ' + SIGN_NAMES[E.signOf(w)!] + '.', nmF + ' est ' + E.declOf(w).why![1].replace('parce que c’est ', '') + ' : sa marque n’est pas une voyelle, c’est une lettre (' + FR.signs[E.signOf(w)!] + ').'],
      notLetter: [nm + ' ليس مثنى ولا جمع مذكر سالمًا، فعلامته حركة لا حرف.', nmF + ' n’est ni un duel, ni un pluriel masculin régulier : sa marque est une voyelle, pas une lettre.'],
      wrongLetter: [nm + ' ' + E.declOf(w).ar + ' ' + (st ? ST[st][0] : '') + '. تذكّر: ' + (w.decl === 'muthanna' ? 'المثنى يُرفع بالألف ويُنصب ويُجرّ بالياء.' : 'جمع المذكر السالم يُرفع بالواو ويُنصب ويُجرّ بالياء.'), nmF + ' est ' + (st ? ST[st][1] : '') + '. Rappel : ' + (w.decl === 'muthanna' ? 'le duel prend l’alif au raf’, et le yâ’ au nasb et au jarr.' : 'le pluriel masculin prend le wâw au raf’, et le yâ’ au nasb et au jarr.')],
      noTanwinDecl: ['الحركة صحيحة، لكن ' + E.declOf(w).ar + ' لا يأخذ التنوين.', 'Bonne voyelle ! Mais ' + E.declOf(w).why![1].replace('parce que c’est ', '') + ' ne prend pas de tanwîn.'],
      isJazm: [nm + ' فعل مضارع جاء بعد «' + E.plain(s.w[s.w.indexOf(w) - 1]?.t ?? '') + '»، فهو مجزوم، وعلامة جزمه السكون.', nmF + ' est un verbe au présent placé après « ' + E.plain(s.w[s.w.indexOf(w) - 1]?.t ?? '') + ' » : il est majzoûm, sa marque est le soukoûn.']
    };
    up(g => ({ badMarks: [...g.badMarks, k] }));
    const m = M[r.key!];
    wrong(m[0], m[1], { ar: nm + ': اختيار «' + chA + '» والصواب «' + expA + '»', fr: nmF + ' : « ' + chF + ' » au lieu de « ' + expF + ' ».' }, wid);
  }

  /* ---------- étape 6 : justification ---------- */
  const jWid = gs.jQ[gs.jI], jOpts = jWid ? E.justifyOptions(s, jWid) : null;
  function onOpt(i: number) {
    if (!jOpts || gs.badOpts.includes(i) || gs.goodOpt !== null) return;
    const o = jOpts.options[i], w = E.word(s, jWid), F = FUNCS[w.f];
    if (o === jOpts.answer) {
      up({ goodOpt: i }); right(praise(gs.wins), praise(gs.wins));
      setTimeout(() => up(g => ({ jI: g.jI + 1, goodOpt: null, badOpts: [], fb: g.jI + 1 < g.jQ.length ? null : g.fb })), 900);
      return;
    }
    up(g => ({ badOpts: [...g.badOpts, i] }));
    let m: [string, string];
    if (w.ghost) m = ['الفاعل هنا لا يُرى: إنه ضمير مستتر تقديره «' + E.ghostOf(w)[0] + '»، فلا علامة ظاهرة.', 'Le sujet ne se voit pas : c’est un pronom caché, « ' + E.ghostOf(w)[1] + ' » (' + E.ghostOf(w)[2] + '). Il n’a donc aucune marque visible.'];
    else if ((F.mabni || w.mabni) && o.includes('وعلامة')) m = ['هذه الكلمة مبنية: لا نقول «وعلامة رفعه»، بل نقول «مبني على...».', 'Ce mot est mabnî : on ne parle pas de « sa marque », on dit « mabnî sur… ».'];
    else if (w.mabni) m = [E.defLabel(s, w.f) + ' مكانه ' + STATES[E.stateOf(w)!].mahall + '، فنقول: في محل ' + STATES[E.stateOf(w)!].mahall + '.', 'Le ' + E.labelFr(s, w.f) + ' est en position de ' + FR.states[E.stateOf(w)!][1] + ' : on dit « fî mahall ' + FR.states[E.stateOf(w)!][1] + ' ».'];
    else if (F.mabni) m = ['انتبه: الماضي مبني على الفتح، والأمر مبني على السكون، والحروف كلها مبنية.', 'Attention : le passé est mabnî sur la fatha, l’impératif sur le soukoûn, et les particules sont toutes mabnî.'];
    else if (E.isNiyaba(w)) m = ['انظر إلى آخر الكلمة: ' + E.declOf(w).ar + ' لها علامة خاصة. ' + E.irab(s, w) + '.', 'Regarde la fin du mot : ' + E.declOf(w).why![1].replace('parce que c’est ', '') + ' a une marque spéciale. ' + E.irabFr(s, w) + '.'];
    else if (o.startsWith(E.label(s, w.f))) m = ['الوظيفة صحيحة، لكن انتبه إلى الحالة: مرفوع أم منصوب أم مجرور؟', 'La fonction est juste, mais regarde l’état : marfoû’, mansoûb ou majroûr ?'];
    else m = ['انظر إلى وظيفة الكلمة: ما البطاقة التي وضعتها عليها؟', 'Regarde la fonction du mot : quelle carte lui as-tu donnée tout à l’heure ?'];
    wrong(m[0], m[1], { ar: 'إعراب ' + (w.ghost ? 'الفاعل المستتر' : '«' + E.plain(w.t) + '»') + ': اختيار «' + o + '»', fr: 'Mauvaise justification pour ' + wq(w) + ' : « ' + jOpts.fr[o] + ' ».' }, w.id);
  }

  /* ---------- indice ---------- */
  function hint() {
    if (step === 'observe') fb('info', 'نقرأ من اليمين إلى اليسار.', 'En arabe, on lit de droite à gauche. Sous chaque mot, tu as sa traduction.');
    else if (step === 'island') fb('info', 'انظر إلى الكلمة الأولى «' + E.plain(s.w[0].t) + '»: هل هي اسم (ومنه الضمير واسم الإشارة)، أم فعل، أم حرف مثل «إنّ»؟', 'Regarde le premier mot, « ' + E.plain(s.w[0].t) + ' » (' + E.gloss(s.w[0]) + ') : est-ce un nom (un pronom ou un démonstratif sont aussi des noms), un verbe, ou une particule comme « إنّ » ?');
    else if (step === 'cards') {
      const f = gs.selCard ?? E.cardsFor(s).find(c => s.w.some(w => w.f === c && !gs.placed[w.id])); if (!f) return;
      const t = s.w.find(w => w.f === f && !gs.placed[w.id]);
      fb('info', 'بطاقة «' + E.label(s, f) + '»: ' + E.seek(s, f), 'Carte ' + E.labelFr(s, f) + ' (' + E.glossFn(s, f) + ') : ' + E.seekFr(s, f));
      if (t) anim(t.id, 'hint');
    } else if (step === 'units') {
      const u = E.unitsFor(s).find(x => !gs.unitDone[x.id]); if (!u) return;
      if (!gs.u) { fb('info', 'القائد المناسب: «' + u.captain + '» — ' + u.mission + '.', 'Le bon capitaine : ' + UFR[u.id].cap + '. Sa mission : ' + u.missionFr); setPulseUnit(u.id); setTimeout(() => setPulseUnit(null), 3000); }
      else if (u.crew.length && !gs.crewPick) { const g = E.plain(E.govWord(s, u)!.t); fb('info', 'ابحث في الجملة عن الكلمة «' + g + '».', 'Cherche dans la phrase le mot « ' + g + ' » (' + crewTr(g) + ').'); }
      else { fb('info', 'المدفع يُصوَّب إلى: ' + u.canon + '. ' + E.seek(s, u.target), 'Le canon vise ' + UFR[u.id].canon + '. ' + E.seekFr(s, u.target)); anim(s.w.find(w => w.f === u.target)!.id, 'hint'); }
    } else if (step === 'harakat' && gs.hQ[gs.hI]) {
      const w = E.word(s, gs.hQ[gs.hI]);
      if (!E.isDecl(w)) fb('info', '«' + E.plain(w.t) + '» من الكلمات التي لا تتغيّر آخرها.', '« ' + E.plain(w.t) + ' » fait partie des mots dont la fin ne change jamais.');
      else fb('info', '«' + E.plain(w.t) + '» ' + E.label(s, w.f) + '، وهي ' + ST[E.stateOf(w)!][0] + '.', '« ' + E.plain(w.t) + ' » est ' + E.labelFr(s, w.f) + ', donc ' + ST[E.stateOf(w)!][1] + '. ' + (FUNCS[w.f].verb ? 'Un verbe ne prend jamais de tanwîn.' : w.def ? 'Il commence par « al- ».' : 'Il n’a pas « al- » : il est indéfini.'));
    } else if (step === 'justify' && jOpts) {
      const k = jOpts.options.findIndex((o, i) => o !== jOpts.answer && !gs.badOpts.includes(i));
      if (k >= 0) { up(g => ({ badOpts: [...g.badOpts, k] })); fb('info', 'حذفنا إجابة خاطئة.', 'Une mauvaise réponse a été retirée.'); }
    }
  }

  function onWord(wid: string) {
    if (gs.busy) return;
    const w = E.word(s, wid);
    if (step === 'cards') { if (!gs.selCard) { fb('info', 'اسحب بطاقة إلى الكلمة، أو اضغط على بطاقة ثم على الكلمة.', 'Glisse une carte jusqu’au mot, ou touche d’abord une carte puis le mot.'); return; } placeCard(gs.selCard, wid); }
    else if (step === 'units') aimAt(wid);
    else if (step === 'end') fb('info', E.irab(s, w), E.irabFr(s, w), w.ghost ? undefined : E.render(w));
    else if (isFr && E.gloss(w)) fb('info', '', '« ' + E.plain(w.t) + ' » = ' + E.gloss(w));
  }

  /* ============================ affichage ============================ */
  const allUnitsDone = E.unitsFor(s).every(u => gs.unitDone[u.id]);
  const hDone = step === 'harakat' && gs.hI >= gs.hQ.length;
  const jDone = step === 'justify' && gs.jI >= gs.jQ.length;
  const curWord = step === 'harakat' ? gs.hQ[gs.hI] : step === 'justify' ? jWid : null;
  const canNext = step === 'observe' || (step === 'island' && !!gs.island) || (step === 'cards' && cardsDone(gs.placed)) || (step === 'units' && allUnitsDone) || hDone || jDone;
  const selU = gs.u ? E.unitById(gs.u) : null;

  function instruction(): ReactNode {
    const t = (ar: string, fr: string) => L(ar, fr);
    switch (step) {
      case 'observe': return t('اقرأ الجملة جيدًا، ثم اضغط «انطلق».', 'Lis bien la phrase et sa traduction, puis appuie sur « En route ».');
      case 'island': return t('إلى أيّ جزيرة تنتمي هذه الجملة؟', 'À quelle île appartient cette phrase ? Regarde le premier mot.');
      case 'cards': return t('اسحب كل بطاقة وضعها تحت كلمتها.', 'Fais glisser chaque carte sous le bon mot (ou touche la carte, puis le mot).');
      case 'units':
        if (!E.unitsFor(s).length) return t('لا توجد وحدة في هذه المهمة.', 'Aucune unité n’intervient dans cette mission.');
        if (allUnitsDone) return t('أحسنت! انتهت مهمة الوحدات.', 'Bravo ! Les unités ont terminé leur mission.');
        if (!selU) return t('١. اختر القائد ومركبته.', '1. Choisis le capitaine qui doit intervenir dans cette phrase.');
        if (selU.crew.length && !gs.crewPick) return t('٢. اختر من الطاقم البحّار المناسب: من هو في الجملة؟', '2. Choisis dans l’équipage le membre qui est présent dans la phrase.');
        return t((selU.crew.length ? '٣' : '٢') + '. صوّب: اضغط على الكلمة الهدف، ثم أطلق المدفع.', (selU.crew.length ? '3' : '2') + '. Vise : touche le mot cible dans la phrase, puis tire le canon.');
      case 'harakat': {
        if (hDone) return t('أحسنت! كل الحركات في مكانها.', 'Bravo ! Toutes les voyelles sont placées.');
        const w = E.word(s, gs.hQ[gs.hI]);
        if (E.marksFor(s).length > 7) return t('آخر كلمة «' + E.plain(w.t) + '»: ما علامتها؟ حركة أم حرف؟ أم هي مبنية لا تتغيّر؟', 'Quelle marque à la fin de « ' + E.plain(w.t) + ' » : une voyelle, ou une lettre (alif, wâw, yâ’) ? Ou bien ce mot est-il mabnî ?');
        return t('آخر كلمة «' + E.plain(w.t) + '»: ما حركتها؟ أم هي مبنية لا تتغيّر؟', 'Quelle voyelle à la fin de « ' + E.plain(w.t) + ' » ? Ou bien ce mot est-il mabnî (il ne change jamais) ?');
      }
      case 'justify': {
        if (jDone) return t('أحسنت! أنهِ المهمة.', 'Bravo ! Tu peux terminer la mission.');
        const w = E.word(s, jWid);
        return isFr ? <>Quelle est la bonne analyse (i’rab) de {w.ghost ? 'du sujet caché' : <Ar>{E.render(w)}</Ar>} ?</> : 'اختر الإعراب الصحيح لـ' + (w.ghost ? 'لفاعل المستتر' : '«' + E.render(w) + '»');
      }
      default: return t('اضغط على أي كلمة لترى إعرابها.', 'Touche un mot pour revoir son analyse.');
    }
  }

  function tray(): ReactNode {
    if (step === 'island' && !gs.island) return (
      <>{(['nominal', 'verbal'] as const).map(k => (
        <button key={k} className="isl-btn" data-isl={k} onClick={() => onIsland(k)}>
          {k === 'nominal' ? L('جزيرة الجملة الاسمية', 'Île de la phrase nominale') : L('جزيرة الجملة الفعلية', 'Île de la phrase verbale')}
          <small>{isFr ? <><Ar>{k === 'nominal' ? 'الجملة الاسمية' : 'الجملة الفعلية'}</Ar>{k === 'nominal' ? ' · commence par un nom' : ' · commence par un verbe'}</> : k === 'nominal' ? 'تبدأ باسم' : 'تبدأ بفعل'}</small>
        </button>))}</>
    );
    if (step === 'cards') {
      const used = Object.values(gs.placed);
      return E.cardsFor(s).map(f => (
        <button key={f} className={'card' + (gs.selCard === f ? ' sel' : '') + (used.includes(f) ? ' used' : '') + (ghost?.f === f ? ' dragging' : '')} data-c={f}
          style={{ backgroundImage: `url(${asset('carte-parchemin')})` }} onPointerDown={cardDown(f)} onClick={() => clickCard(f)}>
          <Ar>{E.label(s, f)}</Ar>{isFr && <small>{E.labelFr(s, f)}<br />{shortFr(s, f)}</small>}
        </button>));
    }
    if (step === 'units' && E.unitsFor(s).length && !allUnitsDone) {
      if (!selU) return UNITS.map(u => (
        <button key={u.id} className={'cap-card' + (gs.unitDone[u.id] ? ' used' : '')} data-u={u.id} onClick={() => pickUnit(u.id)}>
          <Img name={'capitaine-' + UFR[u.id].img} />
          <span><b>{uName(u)}</b>{isFr && <><Ar>{u.ar}</Ar><br /></>}<span>{L(u.kind === 'air' ? 'طائرة' : 'سفينة', u.kind === 'air' ? 'avion' : 'bateau')} · {L('مدفع: ' + u.canon, 'canon : ' + UFR[u.id].canon)}</span></span>
        </button>));
      const capCard = (
        <div className="cap-card sel"><Img name={'capitaine-' + UFR[selU.id].img} />
          <span><b>{uName(selU)}{gs.crewPick ? ' + ' + (isFr ? crewTr(gs.crewPick) : gs.crewPick) : ''}</b><span>{L('مدفع: ' + selU.canon, 'canon : ' + UFR[selU.id].canon)} — {L(selU.mission, selU.missionFr)}</span></span></div>
      );
      if (selU.crew.length && !gs.crewPick) return (
        <>{capCard}<div className="crew">{E.shuffle(selU.crew, s.id + selU.id).map(c => (
          <button key={c} className={'crewman' + (gs.badCrew.includes(c) ? ' bad' : '')} data-crew={c} onClick={() => pickCrew(c)}>
            <Img name={'equipier-' + UFR[selU.id].img} /><b>{c}</b>{isFr && <small>{crewTr(c)}</small>}
          </button>))}</div></>
      );
      return capCard;
    }
    if (step === 'harakat' && !hDone) return (
      <>{E.marksFor(s).map(k => (
        <button key={k} className={'mark' + (gs.badMarks.includes(k) ? ' bad' : '')} data-m={k} onClick={() => onMark(k)}>
          <span className="g">{(LETTERS as string[]).includes(k) ? 'ـ' + MARKS[k].ch : '◌' + MARKS[k].ch}</span><span className="n">{isFr ? FR.marks[k] : MARKS[k].ar}</span>{isFr && <span className="n2">{MARKS[k].ar}</span>}
        </button>))}
        <button className={'mark lock' + (gs.badMarks.includes('mabni') ? ' bad' : '')} data-m="mabni" onClick={() => onMark('mabni')}><LockIcon /><span className="n">{L('مبني', 'mabnî')}</span><span className="n2 ui">{L('لا تتغيّر', 'ne change pas')}</span></button></>
    );
    if (step === 'justify' && jOpts && !jDone) return jOpts.options.map((o, i) => (
      <button key={o} className={'opt' + (gs.badOpts.includes(i) ? ' bad' : '') + (gs.goodOpt === i ? ' good' : '')} data-o={i} disabled={gs.badOpts.includes(i) || gs.goodOpt !== null} onClick={() => onOpt(i)}>
        <Ar>{o}</Ar>{isFr && <span className="lf">{jOpts.fr[o]}</span>}
      </button>));
    return null;
  }

  function actions(): ReactNode {
    const out: ReactNode[] = [];
    if (step === 'units' && selU && !allUnitsDone && (!selU.crew.length || gs.crewPick)) {
      out.push(<button key="fire" className="btn main firebtn" data-act="fire" disabled={!gs.aim || gs.busy} onClick={fire}><CannonIcon />{L('أطلق المدفع', gs.aim ? 'Tirer le canon' : 'Vise d’abord un mot')}</button>);
    }
    if (step === 'units' && selU && !allUnitsDone) out.push(<button key="back" className="btn" data-act="unitBack" onClick={() => up({ u: null, crewPick: null, aim: null })}>{L('قائد آخر', 'Autre capitaine')}</button>);
    if (canNext) out.push(<button key="next" className="btn main" data-act="next" onClick={next}>{step === 'observe' ? L('انطلق', 'En route !') : jDone ? L('أنهِ المهمة', 'Terminer la mission') : L('التالي', 'Suivant')}</button>);
    if (step === 'end') out.push(<button key="res" className="btn main" data-act="result" onClick={() => setResult(r => r ?? { newGrades: [], pts: 0, treasures: [] })}>{L('النتيجة', 'Voir le bilan')}</button>);
    return out;
  }

  function wordView(w: ReturnType<typeof E.word>) {
    const F = FUNCS[w.f], dec = E.isDecl(w), end = step === 'end';
    const mark = !dec ? undefined : gs.revealed[w.id] || end ? E.expectedMark(w) : null;
    let st: ReactNode = <span className="st" />;
    if (dec && (gs.revealed[w.id] || end)) st = <span className={'st s-' + E.stateOf(w)}>{L(...ST[E.stateOf(w)!])}</span>;
    else if (!dec && !w.ghost && (gs.mabniOk[w.id] || end)) st = <span className="st s-mabni">{L('مبني', 'mabnî')}{w.mabni ? L(' · في محل رفع', ' · position raf’') : ''}</span>;
    else if (w.ghost && (gs.placed[w.id] || end)) st = <span className="st s-mabni">{L('مستتر · في محل رفع', 'caché · position raf’')}</span>;
    const tag = F.given ? <span className="tag given">{E.wordLabel(s, w)}{isFr && <small>{shortFr(s, w.f)}</small>}</span>
      : gs.placed[w.id] ? <span className="tag set">{E.label(s, gs.placed[w.id])}{isFr && <small>{E.labelFr(s, gs.placed[w.id])}</small>}</span>
        : <span className="tag">{L('ضع بطاقة', 'carte ?')}</span>;
    const cls = ['word', w.ghost && 'ghost', curWord === w.id && 'target', gs.aim === w.id && step === 'units' && 'aimed', ghost?.over === w.id && 'drop', fx?.wid === w.id && fx.cls].filter(Boolean).join(' ');
    return (
      <button key={w.id + (fx?.wid === w.id ? fx.n : '')} className={cls} data-w={w.id} onClick={() => onWord(w.id)}>
        {w.ghost ? <span className="ar" data-g={'(' + E.plain(w.t) + ')'}>ـــــ</span> : <span className="ar">{E.render(w, mark)}</span>}
        {isFr && E.gloss(w) && <span className="gl">{E.gloss(w)}</span>}
        {tag}{st}
        {dec && mark === null && step !== 'observe' && <span className="miss" aria-hidden="true" />}
      </button>
    );
  }

  const islandBtn = (k: Structure) => (
    <button key={k} className={'island ' + (k === 'nominal' ? 'isl-n' : 'isl-v') + (step === 'island' && !gs.island ? ' can' : '') + (gs.island === k ? ' chosen' : '')} data-isl={k} onClick={() => onIsland(k)}>
      <Img name={k === 'nominal' ? 'ile-nominale' : 'ile-verbale'} />
      <span className="lab">{k === 'nominal' ? L('جزيرة الجملة الاسمية', 'Île de la phrase nominale') : L('جزيرة الجملة الفعلية', 'Île de la phrase verbale')}
        <i><Ar>{k === 'nominal' ? 'الجملة الاسمية' : 'الجملة الفعلية'}</Ar>{isFr ? (k === 'nominal' ? ' · commence par un nom' : ' · commence par un verbe') : ''}</i></span>
    </button>
  );
  const unitBtn = (u: Unit) => (
    <button key={u.id} className={'unit' + (step === 'units' && !gs.unitDone[u.id] ? '' : ' idle') + (gs.u === u.id ? ' sel' : '') + (pulseUnit === u.id ? ' pulse' : '') + (beamSt && gs.busy && gs.u === u.id ? ' recoil' : '')}
      data-u={u.id} onClick={() => pickUnit(u.id)} aria-label={u.fr}>
      <Img name={(u.kind === 'air' ? 'avion-' : 'navire-') + UFR[u.id].img} />
      <span className="lab">{isFr ? <>{u.fr}<Ar>{u.ar}</Ar></> : u.ar}</span>
      <span className={'eff s-' + u.effect}>{L('مدفع: ' + u.canon, 'canon : ' + UFR[u.id].sh)} → {L(...ST[u.effect])}</span>
    </button>
  );

  return (
    <section id="game" className={'st-' + step}>
      <div className="hud">
        <button className="ib" onClick={p.onMap} aria-label={L('الخريطة', 'Carte')}>{Icon.map}</button>
        <div className="mt"><b>{L('المهمة ', 'Mission ') + num(SENTENCES.indexOf(s) + 1)} — {L(chapter.ar, CHFR[chapter.id])}</b>{isFr && <span><Ar>{chapter.ar}</Ar></span>}</div>
        {player && <div className="turn" style={{ background: player.color }}><i>{num(session!.players.indexOf(player) + 1)}</i><span>{player.name}{session!.mode === 'compet' ? ' · ' + num(player.score) + ' ' + L('نقطة', 'pts') : ''}</span></div>}
        <div className="pips">{STEP_LABELS.map((l, i) => <span key={i} className={'pip' + (i < gs.step ? ' ok' : i === gs.step ? ' on' : '')}>{L(...l)}</span>)}</div>
        <button className="ib" id="gHint" onClick={hint} aria-label={L('تلميح', 'Indice')} title={L('تلميح', 'Indice')}>{Icon.hint}</button>
        <button className="ib" id="gRestart" onClick={() => p.onPlay(s.id)} aria-label={L('أعد المهمة', 'Recommencer')} title={L('أعد المهمة', 'Recommencer')}>{Icon.restart}</button>
        <LangButton onToggle={p.onToggleLang} />
        <button className={'ib' + (p.sound ? ' on' : '')} onClick={p.onToggleSound} aria-label={L('الصوت', 'Sons')}>{Icon.sound(p.sound)}</button>
      </div>

      <div className="board" ref={board} style={{ backgroundImage: `url(${asset('fond-mer')})` }}>
        <div className="sky">{UNITS.filter(u => u.kind === 'air').map(unitBtn)}</div>
        <div className="mid">
          <div className="deck"><span className="cap">{L(...CAPS[step])}</span><div className="sent">{s.w.map(wordView)}</div>{isFr && <div className="trs">« {s.fr} »</div>}</div>
        </div>
        <div className="fleet">
          <div className="boats">{UNITS.filter(u => u.kind === 'sea').map(unitBtn)}</div>
          {islandBtn('nominal')}
          {islandBtn('verbal')}
        </div>
        {beamSt && (
          <svg className="beam" key={beamSt.n} viewBox={`0 0 ${beamSt.w} ${beamSt.h}`} aria-hidden="true">
            {(() => { const len = Math.hypot(beamSt.x2 - beamSt.x1, beamSt.y2 - beamSt.y1); return (<>
              <line x1={beamSt.x1} y1={beamSt.y1} x2={beamSt.x2} y2={beamSt.y2} stroke={beamSt.color} strokeWidth="16" strokeLinecap="round" opacity=".35" strokeDasharray={len} strokeDashoffset={len}><animate attributeName="stroke-dashoffset" to="0" dur=".55s" fill="freeze" /></line>
              <line x1={beamSt.x1} y1={beamSt.y1} x2={beamSt.x2} y2={beamSt.y2} stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len}><animate attributeName="stroke-dashoffset" to="0" dur=".55s" fill="freeze" /></line>
              <circle cx={beamSt.x2} cy={beamSt.y2} r="10" fill="none" stroke={beamSt.color} strokeWidth="6" opacity="0"><animate attributeName="r" from="10" to={beamSt.ok ? 70 : 30} begin=".5s" dur=".6s" fill="freeze" /><animate attributeName="opacity" values="0;1;0" begin=".5s" dur=".6s" fill="freeze" /></circle>
              {beamSt.ok && <g opacity="0"><animate attributeName="opacity" values="0;1;0" begin=".55s" dur=".9s" fill="freeze" />{[0, 60, 120, 180, 240, 300].map(d => <circle key={d} cx={beamSt.x2 + Math.cos((d * Math.PI) / 180) * 46} cy={beamSt.y2 + Math.sin((d * Math.PI) / 180) * 46} r="5" fill="#ffd66b" />)}</g>}
            </>); })()}
          </svg>
        )}
      </div>

      <div className="panel">
        <div className="instr">{stepCard(s, step) && <button className="stepcard" data-sc={stepCard(s, step)!} onClick={() => setIntro(o => ({ id: stepCard(s, step)!, n: (o?.n ?? 0) + 1 }))} aria-label={L('بطاقة المهمة', 'Carte mission')}><CardImg id={stepCard(s, step)!} /></button>}{player && session!.mode === 'coop' && <span className="who" style={{ background: player.color }}>{L('دور ', 'À toi, ')}{player.name}</span>}{instruction()}</div>
        {gs.fb && <div className={'fb ' + gs.fb.kind}>{gs.fb.arw && <span className="arw">{gs.fb.arw}</span>}{L(gs.fb.ar, gs.fb.fr) || gs.fb.fr}</div>}
        <div className="tray">{tray()}</div>
        <div className="acts">{actions()}</div>
      </div>

      {intro && <div className="cardintro" key={intro.n} aria-hidden="true"><CardImg id={intro.id} className="big" /></div>}
      {ghost && <div className="card ghostcard" style={{ left: ghost.x, top: ghost.y, backgroundImage: `url(${asset('carte-parchemin')})` } as CSSProperties}><Ar>{E.label(s, ghost.f)}</Ar></div>}
      {result && <Sheet onClose={() => setResult(null)}><Result {...p} s={s} gs={gs} res={result} /></Sheet>}
    </section>
  );
}

/* ---------------- Bilan de mission ---------------- */
interface ResultData { newGrades: string[]; pts: number; treasures: { card: string; coins: number }[] }
function Result(p: Props & { s: ReturnType<typeof E.byId>; gs: GS; res: ResultData }) {
  const { L, isFr, num } = useLang();
  const { s, gs, session } = p;
  const [bonus, setBonus] = useState<'none' | 'open' | BonusResult>('none');
  const [seed] = useState(() => s.id + ':' + Date.now());
  function bonusDone(r: BonusResult) {
    if (r.ok) {
      if (r.first) p.P.addCoins(1);
      if (session) p.setSession(x => {
        if (!x) return x;
        if (x.mode === 'coop') return { ...x, team: x.team + 2 };
        const i = x.turn % x.players.length;
        return { ...x, players: x.players.map((pl, j) => (j === i ? { ...pl, score: pl.score + 2 } : pl)) };
      });
      p.onProgress();
    }
    setBonus(r);
  }
  if (bonus === 'open') return <Bonus s={s} family={!!session} seed={seed} onDone={bonusDone} />;
  const n = E.stars(gs.errors), nx = E.nextMission(s.id) ?? SENTENCES[0].id;
  const scoreboard = session && (
    <div className="board5">{session.players.slice().sort((a, b) => b.score - a.score).map(pl => {
      const max = Math.max(10, ...session.players.map(x => x.score));
      return <div className="brow" key={pl.color}><i style={{ background: pl.color }}>{num(session.players.indexOf(pl) + 1)}</i><div><div style={{ fontWeight: 800 }}>{pl.name}</div><div className="bb"><s style={{ width: (pl.score / max) * 100 + '%', background: pl.color }} /></div></div><b>{num(pl.score)}</b></div>;
    })}</div>
  );
  const cur = session ? session.players[session.turn % session.players.length] : null;
  return (
    <>
      <div style={{ textAlign: 'center' }}>
        {session?.mode === 'compet' && cur ? <><h2>{cur.name} : +{num(p.res.pts)} {L('نقطة', 'points')}</h2>{scoreboard}</>
          : <><h2>{n === 3 ? L('مهمة ناجحة!', 'Mission réussie !') : L('أتممت المهمة!', 'Mission terminée !')}</h2>{session && <p style={{ fontWeight: 800 }}>{L('نقاط الفريق: ', 'Points de l’équipe : ')}{num(session.team)}</p>}</>}
        <div className="stars">{[1, 2, 3].map(i => <Star key={i} on={i <= n} />)}</div>
        <div className="newstamp"><Stamp s={s} fresh /></div>
        <div className="bigs">{E.sentenceText(s)}</div>{isFr && <div style={{ fontWeight: 700 }}>« {s.fr} »</div>}
      </div>
      {p.res.treasures.length > 0 && <div className="treasures">{p.res.treasures.map(t => (
        <div className="trez" key={t.card}><CardImg id={t.card} /><b><CoinIcon /> +{num(t.coins)}</b></div>))}
        <p className="coins-total"><CoinIcon /> {L('مجموع القطع الذهبية: ', 'Tes pièces d’or : ')}{num(p.P.coins())}</p></div>}
      <div className="bonusbar">{bonus === 'none'
        ? <button className="btn gold" data-act="draw" onClick={() => setBonus('open')}>{L('اسحب بطاقة إضافية', 'Piocher une carte bonus')}</button>
        : <p className="bdone">{bonus.ok ? L('بطاقة إضافية ناجحة!', 'Carte bonus réussie !') + (session ? L(' +٢ نقطة', ' +2 points') : '') + (bonus.first ? L(' +١ قطعة ذهبية', ' +1 pièce d’or') : '') : L('بطاقة إضافية: ستنجح في المرة القادمة.', 'Carte bonus : ce sera pour la prochaine fois.')}</p>}</div>
      {p.res.newGrades.map(id => { const g = GRADES.find(x => x.id === id)!; return <div className="promo" key={id}><GradeImg id={id} /><div><b>{L('ترقية! أصبحت «' + g.ar + '»', 'Promotion ! Tu deviens ' + g.fr + ' (' + g.ar + ')')}</b>{L(g.how, g.howFr)}</div></div>; })}
      <table className="res"><thead><tr><th>{L('الكلمة', 'Mot')}</th><th>{L('الوظيفة والإعراب', 'Fonction et i’rab')}</th></tr></thead><tbody>
        {s.w.map(w => { const st = E.stateOf(w), dec = E.isDecl(w); return (
          <tr key={w.id}><td className="w">{w.ghost ? <span style={{ opacity: 0.5 }}>(أنت)</span> : E.render(w)}{isFr && E.gloss(w) && <small>{E.gloss(w)}</small>}</td>
            <td><span className="chip" style={{ background: '#12304a' }}>{isFr ? E.wordLabelFr(s, w) : E.wordLabel(s, w)}</span>{dec ? <span className={'chip s-' + st}>{L(...ST[st!])}</span> : <span className="chip s-mabni">{L('مبني', 'mabnî')}</span>}
              <div className="i">{E.irab(s, w)}</div>{isFr && <div className="if">{E.irabFr(s, w)}</div>}</td></tr>); })}
      </tbody></table>
      {gs.fixes.length ? <><h3>{L('أخطاء صُحّحت', 'Erreurs corrigées')}</h3>{gs.fixes.map((f, i) => <div className="fix" key={i}>{L(f.ar, f.fr)}</div>)}</> : <p style={{ fontWeight: 800, color: 'var(--ok)' }}>{L('بلا أي خطأ!', 'Aucune erreur !')}</p>}
      <h3>{L('القاعدة', 'La règle')}</h3>
      <ul className="rl">{s.rules.map(r => <li key={r}>{isFr ? <>{RULES[r].fr}<Ar>{RULES[r].ar}</Ar></> : <Ar>{RULES[r].ar}</Ar>}<div className="src">{RULES[r].src}</div></li>)}</ul>
      {s.ambiguous && <p className="val">Convention pédagogique : phrase avec كان / أصبح rangée sur l’île nominale (structure d’origine). À valider par le client.</p>}
      <div className="acts" style={{ marginTop: 14 }}>
        {session?.mode === 'compet' && cur
          ? <><button className="btn main" data-act="nextPlayer" onClick={() => { p.setSession(x => (x ? { ...x, turn: x.turn + 1 } : x)); p.onPlay(nx); }}>{L('دور ', 'Au tour de ')}{session.players[(session.turn + 1) % session.players.length].name}</button>
            <button className="btn" data-act="endMatch" onClick={p.onEndMatch}>{L('إنهاء المباراة', 'Fin de la partie')}</button></>
          : <><button className="btn main" data-act="go" onClick={() => p.onPlay(nx)}>{L('المهمة التالية', 'Mission suivante')}</button>
            <button className="btn" data-act="again" onClick={() => p.onPlay(s.id)}>{L('أعد المهمة', 'Rejouer')}</button>
            <button className="btn" data-act="book" onClick={() => p.onBook(s.id)}>{L('دفتر الرحلة', 'Carnet de bord')}</button>
            {session && <button className="btn" data-act="endMatch" onClick={p.onEndMatch}>{L('إنهاء اللعب', 'Arrêter')}</button>}</>}
      </div>
    </>
  );
}
