import { it } from 'vitest';
import assert from 'node:assert/strict';
import * as G from '../src/engine/grammar';
import { makeProgress } from '../src/engine/progress';
import { SENTENCES } from '../src/data/sentences';
import { CHAPTERS } from '../src/data/chapters';

/* Tests de la grammaire et de la progression (portés depuis la maquette). */
const I = { ...G, SENTENCES, CHAPTERS };
const t = (name: string, fn: () => void) => it(name, fn);
const nfc = (s: string) => s.normalize('NFC');
const eqAr = (a: string, b: string, m?: string) => assert.strictEqual(nfc(a), nfc(b), m);

// ---- Données
t('41 missions, 12 zones', () => { assert.strictEqual(I.SENTENCES.length, 41); assert.strictEqual(I.CHAPTERS.length, 12); I.CHAPTERS.forEach(c => assert(I.SENTENCES.some(s => s.chapter === c.id))); });
I.SENTENCES.forEach(s => t('intégrité ' + s.id, () => assert.deepStrictEqual(I.validateSentence(s), [])));

// ---- Phrases attendues (texte complet vocalisé)
const expected: Record<string, string> = {
  n1: 'الطَّالِبُ مُجْتَهِدٌ', n2: 'الْجَوُّ جَمِيلٌ', n3: 'الْبَيْتُ كَبِيرٌ',
  v1: 'كَتَبَ الطَّالِبُ الدَّرْسَ', v2: 'قَرَأَ الْوَلَدُ الْكِتَابَ', v3: 'فَتَحَ الْمُعَلِّمُ الْبَابَ',
  i1: 'إِنَّ الطَّالِبَ مُجْتَهِدٌ', i2: 'إِنَّ الْبَيْتَ كَبِيرٌ',
  k1: 'كَانَ الْجَوُّ جَمِيلًا', k2: 'كَانَ الْوَلَدُ مُجْتَهِدًا',
  j1: 'جَلَسَ الطَّالِبُ فِي الْبَيْتِ', j2: 'ذَهَبَ الْوَلَدُ إِلَى الْمَدْرَسَةِ',
  p1: 'هُوَ مُجْتَهِدٌ', p2: 'أَنَا طَالِبٌ', p3: 'هَذَا بَيْتٌ', p4: 'هَذِهِ مَدْرَسَةٌ',
  m1: 'يَكْتُبُ الطَّالِبُ الدَّرْسَ', m2: 'يَقْرَأُ الْوَلَدُ الْكِتَابَ', a1: 'اِقْرَأْ كِتَابًا', a2: 'اِجْلِسْ فِي الْبَيْتِ',
  i3: 'لَعَلَّ الْجَوَّ جَمِيلٌ', k3: 'أَصْبَحَ الْجَوُّ جَمِيلًا'
};
Object.keys(expected).forEach(id => t(id + ' = ' + expected[id], () => eqAr(I.sentenceText(I.byId(id)), expected[id])));

// ---- I3rab
const irabOf = (id: string, wid: string) => I.irab(I.byId(id), I.word(I.byId(id), wid));
t('v1 كتب', () => assert.strictEqual(irabOf('v1', 'w1'), 'فعل ماضٍ مبني على الفتح'));
t('v1 الطالب فاعل', () => assert.strictEqual(irabOf('v1', 'w2'), 'فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره'));
t('v1 الدرس مفعول به', () => assert.strictEqual(irabOf('v1', 'w3'), 'مفعول به منصوب وعلامة نصبه الفتحة الظاهرة على آخره'));
t('n1 مبتدأ / خبر', () => { assert.strictEqual(irabOf('n1', 'w1'), 'مبتدأ مرفوع وعلامة رفعه الضمة الظاهرة على آخره'); assert.strictEqual(irabOf('n1', 'w2'), 'خبر مرفوع وعلامة رفعه الضمة الظاهرة على آخره'); });
t('i1 إنّ حرف مبني', () => assert.strictEqual(irabOf('i1', 'w0'), 'حرف توكيد ونصب مبني على الفتح'));
t('i1 اسم إنّ منصوب', () => assert.strictEqual(irabOf('i1', 'w1'), 'اسم إنّ منصوب وعلامة نصبه الفتحة الظاهرة على آخره'));
t('i1 خبر إنّ مرفوع', () => assert.strictEqual(irabOf('i1', 'w2'), 'خبر إنّ مرفوع وعلامة رفعه الضمة الظاهرة على آخره'));
t('k1 كان ناقص', () => assert.strictEqual(irabOf('k1', 'w0'), 'فعل ماضٍ ناقص مبني على الفتح'));
t('k1 اسم كان مرفوع', () => assert.strictEqual(irabOf('k1', 'w1'), 'اسم كان مرفوع وعلامة رفعه الضمة الظاهرة على آخره'));
t('k1 خبر كان منصوب', () => assert.strictEqual(irabOf('k1', 'w2'), 'خبر كان منصوب وعلامة نصبه الفتحة الظاهرة على آخره'));
t('j1 في حرف جر مبني على السكون', () => assert.strictEqual(irabOf('j1', 'w3'), 'حرف جر مبني على السكون'));
t('j1 البيت مجرور بفي', () => assert.strictEqual(irabOf('j1', 'w4'), 'اسم مجرور بـ«في» وعلامة جره الكسرة الظاهرة على آخره'));
t('j2 المدرسة مجرورة بإلى', () => assert.strictEqual(irabOf('j2', 'w4'), 'اسم مجرور بـ«إلى» وعلامة جره الكسرة الظاهرة على آخره'));
t('mots mabnī : pas de marque, analyse « مبني »', () => I.SENTENCES.forEach(s => s.w.filter(w => !I.isDecl(w) && !w.ghost).forEach(w => { assert.strictEqual(I.expectedMark(w), 'mabni'); assert(/مبني/.test(I.irab(s, w))); })));
// ---- Nouvelles catégories
t('هو : ضمير منفصل في محل رفع', () => assert.strictEqual(irabOf('p1', 'w1'), 'ضمير منفصل مبني على الفتح في محل رفع مبتدأ'));
t('أنا : مبني على السكون', () => assert.strictEqual(irabOf('p2', 'w1'), 'ضمير منفصل مبني على السكون في محل رفع مبتدأ'));
t('هذا : اسم إشارة', () => assert.strictEqual(irabOf('p3', 'w1'), 'اسم إشارة مبني على السكون في محل رفع مبتدأ'));
t('هذه : مبني على الكسر', () => assert.strictEqual(irabOf('p4', 'w1'), 'اسم إشارة مبني على الكسر في محل رفع مبتدأ'));
t('مدرسةٌ : خبر مرفوع', () => assert.strictEqual(irabOf('p4', 'w2'), 'خبر مرفوع وعلامة رفعه الضمة الظاهرة على آخره'));
t('يكتبُ : مضارع مرفوع', () => assert.strictEqual(irabOf('m1', 'w1'), 'فعل مضارع مرفوع وعلامة رفعه الضمة الظاهرة على آخره'));
t('مضارع : ḍamma sans tanwīn', () => { assert(I.checkMark(I.byId('m1'), 'w1', 'u').ok); assert.strictEqual(I.checkMark(I.byId('m1'), 'w1', 'un').key, 'verbNoTanwin'); assert.strictEqual(I.checkMark(I.byId('m1'), 'w1', 'sk').key, 'sukunVerb'); });
t('اقرأْ : أمر مبني على السكون', () => assert.strictEqual(irabOf('a1', 'w1'), 'فعل أمر مبني على السكون'));
t('فاعل مستتر', () => { assert.strictEqual(irabOf('a1', 'g1'), 'فاعل: ضمير مستتر وجوبًا تقديره «أنت»'); assert(I.checkCard(I.byId('a1'), 'fail', 'g1').ok); });
t('كتابًا : مفعول به نكرة', () => { assert(I.checkMark(I.byId('a1'), 'w2', 'an').ok); assert.strictEqual(irabOf('a1', 'w2'), 'مفعول به منصوب وعلامة نصبه الفتحة الظاهرة على آخره'); });
t('لعلّ : étiquettes', () => { assert.strictEqual(irabOf('i3', 'w0'), 'حرف ترجٍّ ونصب مبني على الفتح'); assert.strictEqual(irabOf('i3', 'w1'), 'اسم لعلّ منصوب وعلامة نصبه الفتحة الظاهرة على آخره'); assert.strictEqual(irabOf('i3', 'w2'), 'خبر لعلّ مرفوع وعلامة رفعه الضمة الظاهرة على آخره'); });
t('أصبح : étiquettes', () => { assert.strictEqual(irabOf('k3', 'w1'), 'اسم أصبح مرفوع وعلامة رفعه الضمة الظاهرة على آخره'); assert.strictEqual(irabOf('k3', 'w2'), 'خبر أصبح منصوب وعلامة نصبه الفتحة الظاهرة على آخره'); });
t('مبني vs معرب', () => { assert(I.checkMark(I.byId('p1'), 'w1', 'mabni').ok); assert.strictEqual(I.checkMark(I.byId('p1'), 'w1', 'u').key, 'isMabni'); assert.strictEqual(I.checkMark(I.byId('p1'), 'w2', 'mabni').key, 'isMurab'); assert.strictEqual(I.checkMark(I.byId('n1'), 'w1', 'sk').key, 'sukunNoun'); });
t('île : هو est un nom → nominale', () => { const r = I.checkIsland(I.byId('p1'), 'verbal'); assert(!r.ok); assert.strictEqual(r.nature, 'ضمير منفصل'); });
t('île : مضارع et أمر → verbale', () => { assert(I.checkIsland(I.byId('m1'), 'verbal').ok); assert(I.checkIsland(I.byId('a1'), 'verbal').ok); });
// ---- Équipages
t('équipier لعلّ', () => { assert(I.checkCrew(I.byId('i3'), 'inna', 'لعلّ').ok); assert.strictEqual(I.checkCrew(I.byId('i3'), 'inna', 'إنّ').key, 'crewNotHere'); });
t('équipier أصبح', () => { assert(I.checkCrew(I.byId('k3'), 'kana', 'أصبح').ok); assert(!I.checkCrew(I.byId('k3'), 'kana', 'كان').ok); });
t('équipier في / إلى', () => { assert(I.checkCrew(I.byId('j1'), 'jarr', 'في').ok); assert(I.checkCrew(I.byId('j2'), 'jarr', 'إلى').ok); assert(!I.checkCrew(I.byId('j2'), 'jarr', 'في').ok); });
t('véhicule absent refusé', () => assert(!I.checkVehicle(I.byId('p1'), 'maful').ok));
t('fonction et état enregistrés séparément', () => { const w = I.word(I.byId('i1'), 'w1'); assert.strictEqual(w.f, 'ismInna'); assert.strictEqual(I.stateOf(w), 'nasb'); assert.strictEqual(I.signOf(w), 'fatha'); });

// ---- إنّ et كان : transformation
t('إنّ : mubtada → ism inna منصوب', () => { const o = I.original(I.byId('i1')); eqAr(o.map(w => I.render(w)).join(' '), 'الطَّالِبُ مُجْتَهِدٌ'); eqAr(I.render(I.word(I.byId('i1'), 'w1')), 'الطَّالِبَ'); });
t('كان : khabar → khabar kana منصوب (tanwīn fatḥ + alif)', () => { const o = I.original(I.byId('k1')); eqAr(o.map(w => I.render(w)).join(' '), 'الْجَوُّ جَمِيلٌ'); eqAr(I.render(I.word(I.byId('k1'), 'w2')), 'جَمِيلًا'); });
t('unité إنّ sur اسم إنّ', () => { assert(I.checkUnit(I.byId('i1'), 'inna', 'w1').ok); assert(!I.checkUnit(I.byId('i1'), 'inna', 'w2').ok); });
t('unité كان sur خبر كان', () => { const r = I.checkUnit(I.byId('k1'), 'kana', 'w2'); assert(r.ok); assert.strictEqual(r.mark, 'an'); assert(!I.checkUnit(I.byId('k1'), 'kana', 'w1').ok); });
t('unité absente de la phrase refusée', () => assert.strictEqual(I.checkUnit(I.byId('k1'), 'inna', 'w1').key, 'unitNotHere'));
t('مفعول به : unité + marque', () => { assert(I.checkUnit(I.byId('v2'), 'maful', 'w3').ok); assert(I.checkMark(I.byId('v2'), 'w3', 'a').ok); });
t('حروف الجر : unité + kasra', () => { assert(I.checkUnit(I.byId('j1'), 'jarr', 'w4').ok); assert(I.checkMark(I.byId('j1'), 'w4', 'i').ok); assert(!I.checkUnit(I.byId('j1'), 'jarr', 'w2').ok); });

// ---- Îles
t('nominale / verbale', () => { assert(I.checkIsland(I.byId('n1'), 'nominal').ok); assert(!I.checkIsland(I.byId('n1'), 'verbal').ok); assert(I.checkIsland(I.byId('v1'), 'verbal').ok); });
t('إنّ → nominale, verbale refusée', () => { assert(I.checkIsland(I.byId('i1'), 'nominal').ok); assert.strictEqual(I.checkIsland(I.byId('i1'), 'verbal').key, 'islandInnaWrong'); });
t('كان → convention nominale, verbale acceptée sans pénalité', () => { const r = I.checkIsland(I.byId('k1'), 'verbal'); assert(r.ok && r.accepted); });

// ---- Cartes et mauvaises réponses
t('cartes = fonctions + 1 leurre, sans cartes « données »', () => { const c = I.cardsFor(I.byId('i1')); assert.deepStrictEqual(c.slice().sort(), ['ismInna', 'khabarInna', 'mubtada'].sort()); });
t('bonne carte', () => assert(I.checkCard(I.byId('v1'), 'maful', 'w3').ok));
t('mauvaise carte : فاعل posé sur مفعول به', () => { const r = I.checkCard(I.byId('v1'), 'fail', 'w3'); assert(!r.ok); assert.strictEqual(r.actual, 'maful'); });
t('mauvaise marque : état', () => assert.strictEqual(I.checkMark(I.byId('v1'), 'w2', 'a').key, 'wrongState'));
t('mauvaise marque : tanwīn oublié', () => assert.strictEqual(I.checkMark(I.byId('n1'), 'w2', 'u').key, 'needTanwin'));
t('mauvaise marque : tanwīn sur nom défini', () => assert.strictEqual(I.checkMark(I.byId('n1'), 'w1', 'un').key, 'noTanwinDef'));
t('justification : 3 options, une seule bonne', () => I.SENTENCES.forEach(s => I.justifyTargets(s).forEach(wid => { const j = I.justifyOptions(s, wid); assert.strictEqual(j.options.length, 3); assert.strictEqual(j.options.filter(o => o === j.answer).length, 1); })));
t('mélange déterministe', () => assert.deepStrictEqual(I.cardsFor(I.byId('v1')), I.cardsFor(I.byId('v1'))));

// ---- Progression
const mem = () => { const m: Record<string, string> = {}; return { getItem: (k: string) => (k in m ? m[k] : null), setItem: (k: string, v: string) => { m[k] = String(v); }, removeItem: (k: string) => { delete m[k]; } }; };
t('mission suivante', () => { assert.strictEqual(I.nextMission('n1'), 'n2'); assert.strictEqual(I.nextMission('h3'), null); });
t('sauvegarde', () => { const p = makeProgress(mem()); assert(!p.hasAny()); p.complete('n1', 0); assert(p.hasAny()); assert.strictEqual(p.get().done.n1.stars, 3); assert.strictEqual(p.next(), I.SENTENCES.find(x => x.id !== 'n1')!.id); });
// ---- Tampons et grades
t('grade Matelot après 5 îles justes', () => { const p = makeProgress(mem()); let r; ['n1','n2','n3','p1'].forEach(id => { r = p.complete(id, 0, { island: true }); }); assert.deepStrictEqual(r.newGrades, []); r = p.complete('p2', 0, { island: true }); assert.deepStrictEqual(r.newGrades, ['matelot']); });
t('rejouer la même mission ne compte pas double', () => { const p = makeProgress(mem()); for (let i = 0; i < 6; i++) p.complete('n1', 0, { island: true }); assert.deepStrictEqual(p.grades(), []); });
t('compétences parfaites', () => { const k = I.perfectSkills(I.byId('n1'), { island: 0, cards: 1 }); assert.deepStrictEqual(k, { island: true, cards: false, units: false, irab: true }); });
t('points compétitifs', () => { assert.strictEqual(I.missionPoints(I.byId('v1'), {}), 10); assert.strictEqual(I.missionPoints(I.byId('n1'), {}), 8); assert.strictEqual(I.missionPoints(I.byId('v1'), { justify: 2 }), 7); });
t('meilleur score conservé', () => { const p = makeProgress(mem()); p.complete('n1', 0); p.complete('n1', 5); assert.strictEqual(p.get().done.n1.stars, 3); });
t('réinitialisation', () => { const p = makeProgress(mem()); p.complete('n1', 1); p.reset(); assert(!p.hasAny()); assert.strictEqual(p.next(), I.SENTENCES[0].id); });
t('stockage indisponible : pas de plantage', () => { const p = makeProgress({ getItem(): string | null { throw 1; }, setItem() { throw 1; }, removeItem() { throw 1; } }); p.complete('n1', 0); assert(!p.hasAny()); });


// ---- Couche française
t('chaque mot a sa traduction et son i’rab français', () => SENTENCES.forEach(s => s.w.forEach(w => { assert(I.irabFr(s, w).length > 5); if (!w.ghost) assert(I.gloss(w), s.id + ' ' + w.id); })));
t('options de justification traduites', () => SENTENCES.forEach(s => I.justifyTargets(s).forEach(wid => { const j = I.justifyOptions(s, wid); j.options.forEach(o => assert(j.fr[o], s.id + wid)); })));

// ---- Le hâl (الآجرومية — باب الحال ; التحفة السنية)
t('h1 = جَاءَ الطَّالِبُ مُبْتَسِمًا', () => eqAr(I.sentenceText(I.byId('h1')), 'جَاءَ الطَّالِبُ مُبْتَسِمًا'));
t('h2 = رَجَعَ الْوَلَدُ مَسْرُورًا', () => eqAr(I.sentenceText(I.byId('h2')), 'رَجَعَ الْوَلَدُ مَسْرُورًا'));
t('h3 = شَرِبَ الطِّفْلُ الْحَلِيبَ بَارِدًا', () => eqAr(I.sentenceText(I.byId('h3')), 'شَرِبَ الطِّفْلُ الْحَلِيبَ بَارِدًا'));
t('حال منصوب', () => assert.strictEqual(irabOf('h1', 'w3'), 'حال منصوب وعلامة نصبه الفتحة الظاهرة على آخره'));
t('hâl : tanwîn fath obligatoire (nom indéfini)', () => { assert(I.checkMark(I.byId('h2'), 'w3', 'an').ok); assert.strictEqual(I.checkMark(I.byId('h2'), 'w3', 'a').key, 'needTanwin'); });
t('unité الحال sur le hâl, pas sur le complément', () => { assert(I.checkUnit(I.byId('h3'), 'hal', 'w4').ok); assert(!I.checkUnit(I.byId('h3'), 'hal', 'w3').ok); assert(I.checkUnit(I.byId('h3'), 'maful', 'w3').ok); });
t('conditions du hâl : indéfini, sujet défini, après phrase complète', () => ['h1', 'h2', 'h3'].forEach(id => { const s = I.byId(id); const h = s.w.findIndex(w => w.f === 'hal'); assert.strictEqual(s.w[h].def, false); assert(s.w.slice(0, h).some(w => w.def === true && (w.f === 'fail' || w.f === 'maful'))); assert(s.w.slice(0, h).some(w => w.f === 'fiil')); }));
