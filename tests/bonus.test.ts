import { it } from 'vitest';
import assert from 'node:assert/strict';
import * as G from '../src/engine/grammar';
import { drawCard, makeBonus, stepCard, treasures, type BonusKind } from '../src/engine/bonus';
import { CARDS } from '../src/data/cartes';
import { SENTENCES } from '../src/data/sentences';
import { makeProgress, memoryStorage } from '../src/engine/progress';
import { existsSync } from 'node:fs';
import { FUNCS } from '../src/data/grammar';

/* Cartes illustrées et questions bonus. */
const t = (name: string, fn: () => void) => it(name, fn);
const nfc = (s: string) => s.normalize('NFC');
const eqAr = (a: string | undefined, b: string) => assert.strictEqual(nfc(a ?? ''), nfc(b));
const KINDS = [...new Set(CARDS.filter(c => c.kind).map(c => c.kind!))] as BonusKind[];
const ansW = (k: BonusKind, id: string) => G.plain(G.word(G.byId(id), makeBonus(k, G.byId(id), 'x')!.answer).t);
const optText = (q: ReturnType<typeof makeBonus>, id: string) => q!.options.find(o => o.id === id)?.ar;

t('41 cartes, une image par carte', () => {
  assert.strictEqual(CARDS.length, 41);
  assert.strictEqual(new Set(CARDS.map(c => c.id)).size, 41);
  CARDS.forEach(c => assert(existsSync('public/assets/cartes/' + c.id + '.webp'), c.id));
});

// Toutes les questions : réponse présente, options uniques, déterministe
SENTENCES.forEach(s => KINDS.forEach(k => t('bonus ' + k + ' / ' + s.id, () => {
  const a = makeBonus(k, s, 'graine'), b = makeBonus(k, s, 'graine');
  assert.deepStrictEqual(a, b);
  if (!a) return;
  assert(a.options.length >= 2, 'au moins 2 choix');
  assert(a.options.some(o => o.id === a.answer), 'réponse parmi les choix');
  assert.strictEqual(new Set(a.options.map(o => o.id)).size, a.options.length);
  const texts = a.options.map(o => (o.ar ?? '') + '|' + (o.fr ?? ''));
  assert.strictEqual(new Set(texts).size, texts.length, 'textes des choix différents');
  assert(a.ask[0] && a.ask[1] && a.why[0] && a.why[1]);
})));

t('chaque carte auto sert au moins une phrase', () => {
  KINDS.forEach(k => assert(SENTENCES.some(s => makeBonus(k, s, 'x')), k));
});

t('premier mot de i1 = إِنَّ', () => assert.strictEqual(ansW('firstWord', 'i1'), 'إن'));
t('a1 : 2 mots visibles (sujet caché)', () => assert.strictEqual(makeBonus('countWords', G.byId('a1'), 'x')!.answer, '2'));
t('verbe de m1 = يَكْتُبُ', () => assert.strictEqual(ansW('findVerb', 'm1'), 'يكتب'));
t('pas de فاعل visible dans a2', () => assert.strictEqual(makeBonus('findFail', G.byId('a2'), 'x'), null));
t('حرف الجر de j2 = إِلَى', () => assert.strictEqual(ansW('findJarr', 'j2'), 'إلى'));
t('île : n1 nom, v1 verbe, i1 إنّ, k1 exclu', () => {
  assert.strictEqual(makeBonus('whyIsland', G.byId('n1'), 'x')!.answer, 'nom');
  assert.strictEqual(makeBonus('whyIsland', G.byId('p3'), 'x')!.answer, 'nom');
  assert.strictEqual(makeBonus('whyIsland', G.byId('v1'), 'x')!.answer, 'verbe');
  assert.strictEqual(makeBonus('whyIsland', G.byId('i1'), 'x')!.answer, 'inna');
  assert.strictEqual(makeBonus('whyIsland', G.byId('k1'), 'x'), null);
});
t('pourquoi منصوب : v1 → مفعول به, i2 → اسم إنّ, h1 → حال, n1 → aucun', () => {
  assert.strictEqual(makeBonus('whyMansub', G.byId('v1'), 'x')!.answer, 'maful');
  assert.strictEqual(makeBonus('whyMansub', G.byId('i2'), 'x')!.answer, 'ismInna');
  assert.strictEqual(makeBonus('whyMansub', G.byId('h1'), 'x')!.answer, 'hal');
  assert.strictEqual(makeBonus('whyMansub', G.byId('n1'), 'x'), null);
});
t('sans إنّ : i1 → الطَّالِبُ مُجْتَهِدٌ ; لعلّ exclu', () => {
  const q = makeBonus('withoutInna', G.byId('i1'), 'x')!;
  eqAr(optText(q, q.answer), 'الطَّالِبُ مُجْتَهِدٌ');
  eqAr(optText(q, 'ismNasb'), 'الطَّالِبَ مُجْتَهِدٌ');
  assert.strictEqual(makeBonus('withoutInna', G.byId('i3'), 'x'), null);
});
t('qui a changé la haraka : j1 → فِي, i1 → إِنَّ, k1 → كَانَ, v1 → كَتَبَ', () => {
  assert.strictEqual(ansW('whoChanged', 'j1'), 'في');
  assert.strictEqual(ansW('whoChanged', 'i1'), 'إن');
  assert.strictEqual(ansW('whoChanged', 'k1'), 'كان');
  assert.strictEqual(ansW('whoChanged', 'v1'), 'كتب');
});
t('haraka manquante = marque attendue, avec tanwîn si indéfini', () => SENTENCES.forEach(s => {
  const q = makeBonus('missingHaraka', s, s.id); if (!q) return;
  const tok = q.show!.find(x => x.miss)!, w = G.word(s, tok.wid);
  assert.strictEqual(q.answer, G.expectedMark(w));
  assert.strictEqual(q.options.some(o => o.id.endsWith('n')), !w.def && !FUNCS[w.f].verb && !G.declOf(w).noTanwin);
}));
t('transformer avec إنّ : n1 → إِنَّ الطَّالِبَ مُجْتَهِدٌ ; p1 exclu (pronom)', () => {
  const q = makeBonus('toInna', G.byId('n1'), 'x')!;
  eqAr(optText(q, 'ok'), 'إِنَّ الطَّالِبَ مُجْتَهِدٌ');
  eqAr(optText(q, 'noChange'), 'إِنَّ الطَّالِبُ مُجْتَهِدٌ');
  eqAr(optText(q, 'bothNasb'), 'إِنَّ الطَّالِبَ مُجْتَهِدًا');
  assert.strictEqual(makeBonus('toInna', G.byId('p1'), 'x'), null);
});
t('mauvaise cible : la réponse est la cible du canon', () => SENTENCES.forEach(s => {
  const q = makeBonus('wrongTarget', s, s.id); if (!q) return;
  const target = G.word(s, q.answer), hit = q.show!.find(x => x.hi)!;
  assert(G.unitsFor(s).some(u => u.target === target.f));
  assert.notStrictEqual(hit.wid, q.answer);
}));
t('canon de إنّ : oui sur l’ism, non sur le khabar', () => {
  for (const seed of ['a', 'b', 'c', 'd', 'e', 'f']) {
    const s = G.byId('i2'), q = makeBonus('cannonInna', s, seed)!, hit = G.word(s, q.show!.find(x => x.hi)!.wid);
    assert.strictEqual(q.answer, hit.f === 'ismInna' ? 'oui' : 'non');
  }
});
t('harakât échangées : les deux mots affichés sont faux, les autres justes', () => SENTENCES.forEach(s => {
  const q = makeBonus('swapped', s, s.id); if (!q) return;
  const ids = q.answer.split('+');
  q.show!.forEach(tok => {
    const w = G.word(s, tok.wid);
    if (ids.includes(tok.wid)) assert.notStrictEqual(nfc(tok.text), nfc(G.render(w)), tok.wid);
    else assert.strictEqual(nfc(tok.text), nfc(G.render(w)));
  });
}));
t('le capitaine dit « nominale » : p1 oui, i1 oui, v1 non, k1 exclu', () => {
  assert.strictEqual(makeBonus('claimNominal', G.byId('p1'), 'x')!.answer, 'oui');
  assert.strictEqual(makeBonus('claimNominal', G.byId('i1'), 'x')!.answer, 'oui');
  assert.strictEqual(makeBonus('claimNominal', G.byId('v1'), 'x')!.answer, 'non');
  assert.strictEqual(makeBonus('claimNominal', G.byId('k1'), 'x'), null);
});
t('i’rab sans aide : la réponse est l’i’rab du moteur', () => SENTENCES.forEach(s => {
  const q = makeBonus('irabNoHelp', s, s.id)!, tok = q.show!.find(x => x.hi)!;
  assert.strictEqual(optText(q, q.answer), G.irab(s, G.word(s, tok.wid)));
}));
t('deux équipages : l4 (لن + complément d’objet) et h3 (complément d’objet + hâl)', () => {
  assert.deepStrictEqual(SENTENCES.filter(s => makeBonus('twoUnits', s, 'x')).map(s => s.id).sort(), ['h3', 'l4']);
  assert.strictEqual(makeBonus('twoUnits', G.byId('h3'), 'x')!.answer, 'hal+maful');
});

t('pioche : en solo, jamais de carte famille ni réserve', () => SENTENCES.forEach(s => {
  for (let i = 0; i < 12; i++) {
    const d = drawCard(s, s.id + i, false);
    assert(['auto', 'tempete'].includes(d.card.role), d.card.id);
    assert(d.q && d.q.options.some(o => o.id === d.q!.answer));
  }
}));
t('pioche : en famille, cartes famille possibles, jamais réserve', () => {
  const roles = new Set<string>();
  SENTENCES.forEach(s => { for (let i = 0; i < 20; i++) { const d = drawCard(s, s.id + 'f' + i, true); roles.add(d.card.role); if (d.card.role === 'famille') assert.strictEqual(d.q, null); } });
  assert(roles.has('famille') && !roles.has('reserve'));
});
t('carte كان seulement sur une phrase nominale simple', () => SENTENCES.forEach(s => {
  for (let i = 0; i < 20; i++) { const d = drawCard(s, s.id + 'k' + i, true); if (d.card.id === 'p-kana') assert(s.structure === 'nominal' && !s.nasikh, s.id); }
}));

t('cartes Mission : seulement quand le texte correspond', () => {
  assert.strictEqual(stepCard(G.byId('n1'), 'cards'), null);
  assert.strictEqual(stepCard(G.byId('v1'), 'cards'), 'm-maful');
  assert.strictEqual(stepCard(G.byId('n1'), 'units'), null);
  assert.strictEqual(stepCard(G.byId('j1'), 'units'), 'm-equipages');
  assert.strictEqual(stepCard(G.byId('p1'), 'harakat'), 'm-marfou');
  assert.strictEqual(stepCard(G.byId('a2'), 'harakat'), null);
  assert.strictEqual(stepCard(G.byId('a2'), 'island'), 'm-ile');
  assert.strictEqual(stepCard(G.byId('a2'), 'justify'), 'm-irab');
});
t('trésors et pièces d’or', () => {
  assert.deepStrictEqual(treasures(G.byId('v1'), {}), [{ card: 't-ile', coins: 1 }, { card: 't-tirs', coins: 2 }]);
  assert.deepStrictEqual(treasures(G.byId('n1'), {}), [{ card: 't-ile', coins: 1 }]);
  assert.deepStrictEqual(treasures(G.byId('v1'), { island: 1, units: 1 }), []);
  const P = makeProgress(memoryStorage());
  assert.strictEqual(P.coins(), 0); P.addCoins(3); P.addCoins(1); assert.strictEqual(P.coins(), 4);
});
