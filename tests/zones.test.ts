import { it } from 'vitest';
import assert from 'node:assert/strict';
import * as G from '../src/engine/grammar';
import { CHAPTERS } from '../src/data/chapters';

/* Les quatre nouvelles zones : présent avec لن/لم/لا, نعت, pronoms relatifs, duel et pluriels. */
const t = (name: string, fn: () => void) => it(name, fn);
const nfc = (s: string) => s.normalize('NFC');
const eqAr = (a: string, b: string) => assert.strictEqual(nfc(a), nfc(b));
const S = G.byId;
const W = (id: string, txt: string) => { const s = S(id); const w = s.w.find(x => G.plain(x.t) === txt); assert(w, id + ' : ' + txt); return w!; };
const irab = (id: string, txt: string) => G.irab(S(id), W(id, txt));
const irabFr = (id: string, txt: string) => G.irabFr(S(id), W(id, txt));

t('ordre des zones (النحو الواضح)', () => {
  assert.deepStrictEqual(CHAPTERS.map(c => c.id), ['verbal', 'mudari', 'nominal', 'jazm', 'kana', 'inna', 'jarr', 'naat', 'damir', 'mawsul', 'muthanna', 'hal']);
});

/* ---------- لن، لم، لا ---------- */
t('phrases vocalisées : لن / لم / لا', () => {
  eqAr(G.sentenceText(S('l1')), 'لَنْ يَكْذِبَ الْمُسْلِمُ');
  eqAr(G.sentenceText(S('l2')), 'لَمْ يَحْضُرْ طَالِبٌ');
  eqAr(G.sentenceText(S('l3')), 'لَا يَكْذِبُ الْمُسْلِمُ');
  eqAr(G.sentenceText(S('l4')), 'لَنْ يَتْرُكَ الْوَلَدُ الصَّلَاةَ');
});
t('i’rab du présent mansoûb, majzoûm, marfoû’', () => {
  eqAr(irab('l1', 'يكذب'), 'فعل مضارع منصوب وعلامة نصبه الفتحة الظاهرة على آخره');
  eqAr(irab('l2', 'يحضر'), 'فعل مضارع مجزوم وعلامة جزمه السكون الظاهر على آخره');
  eqAr(irab('l3', 'يكذب'), 'فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة على آخره');
  eqAr(irab('l1', 'لن'), 'حرف نفي ونصب واستقبال مبني على السكون');
  eqAr(irab('l2', 'لم'), 'حرف نفي وجزم وقلب مبني على السكون');
  eqAr(irab('l3', 'لا'), 'حرف نفي مبني على السكون');
});
t('harakât : soukoûn attendu après لم, jamais de tanwîn sur le verbe', () => {
  const s = S('l2'), v = W('l2', 'يحضر');
  assert(G.checkMark(s, v.id, 'sk').ok);
  assert.strictEqual(G.checkMark(s, v.id, 'u').key, 'isJazm');
  assert.strictEqual(G.checkMark(S('l1'), W('l1', 'يكذب').id, 'sk').key, 'sukunVerb');
  assert.strictEqual(G.checkMark(S('l1'), W('l1', 'يكذب').id, 'an').key, 'verbNoTanwin');
});
t('île : لن / لم / لا + verbe → phrase verbale, message « particule »', () => {
  ['l1', 'l2', 'l3', 'l4'].forEach(id => {
    assert.strictEqual(G.checkIsland(S(id), 'verbal').key, 'islandParticle');
    assert.strictEqual(G.checkIsland(S(id), 'nominal').key, 'islandParticleWrong');
  });
});
t('unités لن et لم : capitaine, équipier et cible', () => {
  assert(G.checkUnit(S('l1'), 'lan', W('l1', 'يكذب').id).ok);
  assert.strictEqual(G.checkCrew(S('l1'), 'lan', 'لن').ok, true);
  assert.strictEqual(G.checkCrew(S('l1'), 'lan', 'كي').ok, false);
  const r = G.checkUnit(S('l2'), 'lam', W('l2', 'يحضر').id);
  assert(r.ok && r.state === 'jazm' && r.mark === 'sk');
  assert.strictEqual(G.checkVehicle(S('l3'), 'lan').ok, false);   // لا ne fait rien
});
t('justification d’un verbe : trois états de verbe différents', () => {
  const j = G.justifyOptions(S('l2'), W('l2', 'يحضر').id);
  assert(j.options.includes(j.answer));
  assert(j.options.some(o => o.includes('منصوب')) && j.options.some(o => o.includes('مرفوع')));
});

/* ---------- النعت ---------- */
t('phrases vocalisées : نعت', () => {
  eqAr(G.sentenceText(S('t1')), 'جَاءَ الطَّالِبُ الْمُجْتَهِدُ');
  eqAr(G.sentenceText(S('t2')), 'قَرَأَ الْوَلَدُ كِتَابًا مُفِيدًا');
  eqAr(G.sentenceText(S('t3')), 'جَلَسَ الْوَلَدُ فِي الْبَيْتِ الْكَبِيرِ');
});
t('le نعت suit son منعوت : état, définition, tanwîn', () => {
  eqAr(irab('t1', 'المجتهد'), 'نعت لـ«الطالب» مرفوع وعلامة رفعه الضمة الظاهرة على آخره');
  eqAr(irab('t2', 'مفيد'), 'نعت لـ«كتاب» منصوب وعلامة نصبه الفتحة الظاهرة على آخره');
  eqAr(irab('t3', 'الكبير'), 'نعت لـ«البيت» مجرور وعلامة جره الكسرة الظاهرة على آخره');
  assert.match(irabFr('t3', 'الكبير'), /majroûr comme lui/);
  assert.strictEqual(G.expectedMark(W('t2', 'مفيد')), 'an');
  assert.strictEqual(G.checkMark(S('t3'), W('t3', 'الكبير').id, 'u').key, 'wrongState');
});
t('contrôle : un نعت qui ne suit pas son منعوت est refusé', () => {
  const s = S('t1'), bad = { ...s, w: s.w.map(w => (w.f === 'naat' ? { ...w, st: 'nasb' as const } : w)) };
  assert(G.validateSentence(bad).some(e => e.includes('état')));
  const bad2 = { ...s, w: s.w.map(w => (w.f === 'naat' ? { ...w, def: false } : w)) };
  assert(G.validateSentence(bad2).some(e => e.includes('définition')));
});

/* ---------- الأسماء الموصولة ---------- */
t('phrases vocalisées : pronoms relatifs', () => {
  eqAr(G.sentenceText(S('r1')), 'الَّذِي نَجَحَ مُجْتَهِدٌ');
  eqAr(G.sentenceText(S('r2')), 'الَّتِي تَقْرَأُ مُعَلِّمَةٌ');
  eqAr(G.sentenceText(S('r3')), 'هَذَا الَّذِي كَتَبَ الدَّرْسَ');
});
t('i’rab des relatifs et du sujet caché هو / هي', () => {
  eqAr(irab('r1', 'الذي'), 'اسم موصول مبني على السكون في محل رفع مبتدأ');
  eqAr(irab('r3', 'الذي'), 'اسم موصول مبني على السكون في محل رفع خبر');
  const g1 = S('r1').w.find(w => w.ghost)!, g2 = S('r2').w.find(w => w.ghost)!;
  eqAr(G.irab(S('r1'), g1), 'فاعل: ضمير مستتر جوازًا تقديره «هو»');
  eqAr(G.irab(S('r2'), g2), 'فاعل: ضمير مستتر جوازًا تقديره «هي»');
  assert.match(G.irabFr(S('r2'), g2), /hiya/);
  assert.strictEqual(G.expectedMark(W('r1', 'الذي')), 'mabni');
  assert.strictEqual(G.checkIsland(S('r1'), 'nominal').ok, true);
});
t('le sujet caché de l’impératif reste « أنت », obligatoire', () => {
  const s = S('a1'), g = s.w.find(w => w.ghost)!;
  eqAr(G.irab(s, g), 'فاعل: ضمير مستتر وجوبًا تقديره «أنت»');
});

/* ---------- المثنى والجمع ---------- */
t('phrases vocalisées : duel et pluriels', () => {
  eqAr(G.sentenceText(S('d1')), 'جَاءَ الطَّالِبَانِ');
  eqAr(G.sentenceText(S('d2')), 'كَافَأَ الْمُعَلِّمُ الْفَائِزِينَ');
  eqAr(G.sentenceText(S('d3')), 'الْمُسْلِمُونَ صَادِقُونَ');
  eqAr(G.sentenceText(S('d4')), 'إِنَّ الْمُعَلِّمَاتِ مُجْتَهِدَاتٌ');
  eqAr(G.sentenceText(S('d5')), 'نَظَرَ الطِّفْلُ إِلَى الْعُصْفُورَيْنِ');
  eqAr(G.sentenceText(S('d6')), 'جَلَسَ الْأَوْلَادُ فِي الْحَدِيقَةِ');
});
t('i’rab avec marque secondaire (نيابة)', () => {
  eqAr(irab('d1', 'الطالب'), 'فاعل مرفوع وعلامة رفعه الألف نيابة عن الضمة لأنه مثنى');
  eqAr(irab('d2', 'الفائز'), 'مفعول به منصوب وعلامة نصبه الياء نيابة عن الفتحة لأنه جمع مذكر سالم');
  eqAr(irab('d3', 'صادق'), 'خبر مرفوع وعلامة رفعه الواو نيابة عن الضمة لأنه جمع مذكر سالم');
  eqAr(irab('d4', 'المعلمات'), 'اسم إنّ منصوب وعلامة نصبه الكسرة الظاهرة على آخره نيابة عن الفتحة لأنه جمع مؤنث سالم');
  eqAr(irab('d4', 'مجتهدات'), 'خبر إنّ مرفوع وعلامة رفعه الضمة الظاهرة على آخره');
  eqAr(irab('d5', 'العصفور'), 'اسم مجرور بـ«إلى» وعلامة جره الياء نيابة عن الكسرة لأنه مثنى');
  eqAr(irab('d6', 'الأولاد'), 'فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره');
  assert.match(irabFr('d1', 'الطالب'), /alif.*à la place de la damma.*duel/);
});
t('harakât : les lettres sont proposées seulement avec un duel ou un pluriel masculin', () => {
  assert(G.marksFor(S('d1')).includes('aa'));
  assert(!G.marksFor(S('d4')).includes('aa'));   // pluriel féminin : voyelles
  assert(!G.marksFor(S('n1')).includes('aa'));
  const d1 = S('d1'), w = W('d1', 'الطالب');
  assert(G.checkMark(d1, w.id, 'aa').ok);
  assert.strictEqual(G.checkMark(d1, w.id, 'u').key, 'needLetter');
  assert.strictEqual(G.checkMark(d1, w.id, 'yy').key, 'wrongLetter');
  assert.strictEqual(G.checkMark(S('d2'), W('d2', 'المعلم').id, 'ww').key, 'notLetter');
  assert.strictEqual(G.checkMark(S('d4'), W('d4', 'المعلمات').id, 'a').key, 'wrongState');
  assert(G.checkMark(S('d4'), W('d4', 'المعلمات').id, 'i').ok);
  assert.strictEqual(G.expectedMark(W('d3', 'صادق')), 'ww');   // pas de tanwîn
});
t('canon de إنّ sur un pluriel féminin : kasra (pas fatha)', () => {
  const r = G.checkUnit(S('d4'), 'inna', W('d4', 'المعلمات').id);
  assert(r.ok && r.mark === 'i');
});
t('justification d’un duel : la version « damma/fatha normale » est un piège', () => {
  const j = G.justifyOptions(S('d1'), W('d1', 'الطالب').id);
  assert(j.options.includes(j.answer));
  assert(j.options.some(o => o.includes('الضمة الظاهرة')));
});
