import { test, expect, type Page } from '@playwright/test';
import * as E from '../src/engine/grammar';
import { SENTENCES } from '../src/data/sentences';

/* Joue une mission entière avec les bonnes réponses (calculées par le moteur). */
async function playMission(page: Page, mid: string, opts: { drag?: boolean; mistakes?: boolean } = {}) {
  const s = E.byId(mid);
  await page.click('[data-act=next]');                                      // observer
  if (opts.mistakes) await page.click(`.tray [data-isl="${s.structure === 'nominal' ? 'verbal' : 'nominal'}"]`);
  await page.click(`.tray [data-isl="${s.structure}"]`);
  await page.click('[data-act=next]');
  for (const w of s.w) {                                                     // cartes
    if (E.isDecl(w) === false && !w.ghost && ['harfInna', 'fiilNaqis'].includes(w.f)) continue;
    const card = page.locator(`.card[data-c="${w.f}"]`), target = page.locator(`.sent [data-w="${w.id}"]`);
    if (opts.drag) {
      await card.scrollIntoViewIfNeeded(); await target.scrollIntoViewIfNeeded().catch(() => {});
      const a = (await card.boundingBox())!, b = (await target.boundingBox())!;
      await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
      for (let k = 1; k <= 8; k++) await page.mouse.move(a.x + (b.x + b.width / 2 - a.x) * k / 8, a.y + (b.y + b.height / 2 - a.y) * k / 8);
      await page.mouse.up();
    } else { await card.click(); await target.click(); }
  }
  await page.click('[data-act=next]');
  for (const u of E.unitsFor(s)) {                                           // unités
    await page.click(`.cap-card[data-u="${u.id}"]`);
    const g = E.govWord(s, u);
    if (g) {
      if (opts.mistakes) { const bad = u.crew.find(c => E.plain(c) !== E.plain(g.t))!; await page.click(`.crewman[data-crew="${bad}"]`); }
      await page.click(`.crewman[data-crew="${u.crew.find(c => E.plain(c) === E.plain(g.t))}"]`);
    }
    await page.click(`.sent [data-w="${s.w.find(w => w.f === u.target)!.id}"]`);
    await page.click('[data-act=fire]');
    await page.waitForTimeout(800);
  }
  await page.click('[data-act=next]');
  const revealed = new Set(E.unitsFor(s).map(u => s.w.find(w => w.f === u.target)!.id));
  for (const w of s.w) {                                                     // harakât
    if (w.ghost || revealed.has(w.id)) continue;
    await page.click(`.mark[data-m="${E.expectedMark(w)}"]`); await page.waitForTimeout(750);
  }
  await page.click('[data-act=next]');
  for (const wid of E.justifyTargets(s)) {                                   // i'rab
    const ans = E.justifyOptions(s, wid).answer;
    await page.locator('.opt', { hasText: ans }).first().click(); await page.waitForTimeout(1000);
  }
  await page.click('[data-act=next]');
  await expect(page.locator('.sheet')).toBeVisible();
}

test.beforeEach(async ({ page }) => { await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort()); });

test('accueil en français, puis bascule en arabe', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('L’expédition');
  await page.getByRole('button', { name: 'العربية' }).click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('#bStart')).toContainText('ابدأ الرحلة');
});

for (const mid of ['n1', 'p1', 'v1', 'm1', 'a1', 'i3', 'k3', 'j1', 'a2', 'h1', 'h3']) {
  test(`mission ${mid} jouable de bout en bout`, async ({ page }) => {
    await page.goto('/'); await page.click('#bMap'); await page.click(`.stop[data-m="${mid}"]`);
    await playMission(page, mid, { drag: mid === 'p1', mistakes: mid === 'i3' });
    await expect(page.locator('.sheet')).toContainText(mid === 'i3' ? 'Erreurs corrigées' : 'Aucune erreur');
  });
}

test('progression sauvegardée, grade, puis réinitialisation', async ({ page }) => {
  await page.goto('/');
  for (const mid of ['n1', 'n2', 'n3', 'p1', 'p2']) {
    await page.goto('/'); await page.click('#bMap'); await page.click(`.stop[data-m="${mid}"]`); await playMission(page, mid);
  }
  await expect(page.locator('.promo', { hasText: 'Matelot' })).toBeVisible();
  await page.click('[data-act=book]');
  await expect(page.locator('.stamp.on')).toHaveCount(5);
  await page.reload(); await page.click('#bBook'); await expect(page.locator('.stamp.on')).toHaveCount(5);
  await page.goto('/'); await page.click('#bMap'); await page.getByRole('button', { name: 'Effacer la progression' }).click();
  await page.getByRole('button', { name: 'Oui, effacer' }).click();
  await expect(page.locator('.stop.done')).toHaveCount(0);
});

test('mode famille compétitif : scores et joueur suivant', async ({ page }) => {
  await page.goto('/'); await page.click('#bFamily'); await page.click('[data-mode=compet]'); await page.click('#pPlus');
  await page.fill('#pn0', 'Salmaan'); await page.click('#bGoFamily');
  await expect(page.locator('.turn')).toContainText('Salmaan');
  const first = SENTENCES[0];
  await playMission(page, first.id);
  await expect(page.locator('.sheet')).toContainText('Salmaan : +' + E.missionPoints(first, {}));
  await page.click('[data-act=nextPlayer]');
  await expect(page.locator('.turn')).toContainText('Joueur 2');
});

test('mode famille coopératif : chacun son étape', async ({ page }) => {
  await page.goto('/'); await page.click('#bFamily'); await page.click('#bGoFamily');
  await page.click('[data-act=next]'); await expect(page.locator('.who')).toContainText('Joueur 1');
  await page.click(`.tray [data-isl="${SENTENCES[0].structure}"]`); await page.click('[data-act=next]');
  await expect(page.locator('.who')).toContainText('Joueur 2');
});

test('pas de défilement horizontal', async ({ page }) => {
  await page.goto('/'); await page.click('#bMap'); await page.click('.stop[data-m="a2"]');
  await page.click('[data-act=next]'); await page.click('.tray [data-isl="verbal"]'); await page.click('[data-act=next]');
  const sw = await page.evaluate(() => document.documentElement.scrollWidth), vw = await page.evaluate(() => innerWidth);
  expect(sw).toBeLessThanOrEqual(vw);
});
