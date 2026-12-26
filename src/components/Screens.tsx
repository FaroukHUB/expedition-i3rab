/* Écrans hors partie : accueil, mode famille, carte, carnet de bord, règles. */
import { useState } from 'react';
import { Ar, useLang } from '../ui/i18n';
import { Img, GradeImg, Icon, Stamp, asset } from '../ui/art';
import { CoinIcon } from './Cards';
import { CHAPTERS, FUTURE_ZONES, GRADES } from '../data/chapters';
import { SENTENCES } from '../data/sentences';
import { UNITS } from '../data/units';
import { sentenceText } from '../engine/grammar';
import type { Progress } from '../engine/progress';
import { CHCOL, CHFR, CREWTR, FUTFR, ST, UFR } from '../ui/labels';
import { LangButton, PCOL, ScreenTop, type Session } from './common';

/* ---------------- Accueil ---------------- */
export function Home(p: { canResume: boolean; onStart: () => void; onFamily: () => void; onMap: () => void; onBook: () => void; onRules: () => void; setLang: (l: 'fr' | 'ar') => void }) {
  const { L, isFr, lang, num } = useLang();
  return (
    <section id="home">
      <div className="poster" style={{ backgroundImage: `url(${asset('accueil')})` }}>
        <div className="langsw" role="group" aria-label="Langue">
          <button className={lang === 'fr' ? 'on' : ''} onClick={() => p.setLang('fr')}>Français</button>
          <button className={'arx ' + (lang === 'ar' ? 'on' : '')} onClick={() => p.setLang('ar')}>العربية</button>
        </div>
        <div className="ttl">
          <h1>{isFr ? 'L’expédition de l’I’rab' : <Ar>رحلة الإعراب</Ar>}</h1>
          {isFr && <p className="sub arx">رحلة الإعراب</p>}
          {isFr && <p className="tag">Apprends la grammaire arabe en commandant ta flotte !</p>}
        </div>
      </div>
      <div className="bar">
        <button className="btn main" id="bStart" onClick={p.onStart}>{L('ابدأ الرحلة', 'Commencer l’aventure')}<small>{L('لاعب واحد', '1 joueur')}</small></button>
        {p.canResume && <button className="btn" onClick={p.onStart}>{L('تابع الرحلة', 'Continuer')}</button>}
        <button className="btn" id="bFamily" onClick={p.onFamily}>{L('اللعب العائلي', 'Jouer en famille')}<small>{L('٢ إلى ٦ لاعبين', '2 à 6 joueurs')}</small></button>
        <button className="btn" id="bMap" onClick={p.onMap}>{L('الخريطة', 'La carte')}</button>
        <button className="btn" id="bBook" onClick={p.onBook}>{L('دفتر الرحلة', 'Carnet de bord')}</button>
        <button className="btn ghost" id="bRules" onClick={p.onRules}>{L('القواعد', 'Les règles')}</button>
        <p className="note">{L(num(SENTENCES.length) + ' مهمة في ' + num(CHAPTERS.length) + ' منطقة', SENTENCES.length + ' missions dans ' + CHAPTERS.length + ' zones')}</p>
      </div>
    </section>
  );
}

/* ---------------- Mode famille ---------------- */
export function Setup({ onHome, onGo }: { onHome: () => void; onGo: (s: Session) => void }) {
  const { L, num } = useLang();
  const [mode, setMode] = useState<'coop' | 'compet'>('coop');
  const [names, setNames] = useState<string[]>(['', '']);
  const dflt = (i: number) => L('اللاعب ', 'Joueur ') + num(i + 1);
  const setN = (n: number) => setNames(a => Array.from({ length: Math.max(2, Math.min(6, n)) }, (_, i) => a[i] ?? ''));
  return (
    <section id="setup" className="scr">
      <ScreenTop title={L('اللعب العائلي', 'Jouer en famille')} onHome={onHome} />
      <div className="wrap">
        <div className="panelc">
          <h3>{L('اختر طريقة اللعب', 'Comment voulez-vous jouer ?')}</h3>
          <div className="modes">
            <button className={'mode ' + (mode === 'coop' ? 'on' : '')} data-mode="coop" onClick={() => setMode('coop')}><b>{L('تعاوني', 'Coopératif')}</b><span>{L('فريق واحد: كل لاعب يتولّى خطوة من المهمة بالتناوب.', 'Une seule équipe : chaque joueur prend une étape de la mission, à tour de rôle.')}</span></button>
            <button className={'mode ' + (mode === 'compet' ? 'on' : '')} data-mode="compet" onClick={() => setMode('compet')}><b>{L('تنافسي', 'Compétitif')}</b><span>{L('كل لاعب يقود مهمة كاملة، ويجمع النقاط على الإجابات الصحيحة من أول مرة.', 'Chacun joue une mission entière et gagne des points pour chaque étape réussie du premier coup.')}</span></button>
          </div>
        </div>
        <div className="panelc">
          <h3>{L('عدد اللاعبين', 'Nombre de joueurs')}</h3>
          <div className="cnt"><button id="pMinus" onClick={() => setN(names.length - 1)} aria-label="−">−</button><span>{num(names.length)}</span><button id="pPlus" onClick={() => setN(names.length + 1)} aria-label="+">+</button></div>
          <div className="plist" style={{ marginTop: 12 }}>
            {names.map((n, i) => (
              <label className="pl" key={i}><i style={{ background: PCOL[i] }}>{num(i + 1)}</i>
                <input id={'pn' + i} value={n} placeholder={dflt(i)} maxLength={16} onChange={e => setNames(a => a.map((x, j) => (j === i ? e.target.value : x)))} aria-label={dflt(i)} /></label>
            ))}
          </div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <button className="btn main" id="bGoFamily" onClick={() => onGo({ mode, turn: 0, team: 0, players: names.map((n, i) => ({ name: n.trim() || dflt(i), color: PCOL[i], score: 0 })) })}>{L('انطلقوا!', 'C’est parti !')}</button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Carte ---------------- */
export function MapScreen({ P, onHome, onBook, onPlay, onReset, langBtn }: { P: Progress; onHome: () => void; onBook: () => void; onPlay: (id: string) => void; onReset: () => void; langBtn: () => void }) {
  const { L, isFr, num } = useLang();
  const d = P.get(), nx = P.next();
  return (
    <section id="map" className="scr">
      <ScreenTop title={L('خريطة الرحلة', 'La carte de l’expédition')} onHome={onHome}>
        <span className="coins" title={L('القطع الذهبية', 'Pièces d’or')}><CoinIcon />{num(P.coins())}</span>
        <button className="ib" onClick={onBook} aria-label={L('دفتر الرحلة', 'Carnet de bord')}>{Icon.book}</button>
        <LangButton onToggle={langBtn} />
      </ScreenTop>
      <div className="wrap">
        {CHAPTERS.map((c, ci) => (
          <div className="panelc chap" key={c.id}>
            <svg className="isl" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill={CHCOL[c.id]} /><text x="32" y="42" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff">{num(ci + 1)}</text></svg>
            <div><h3>{L(c.ar, CHFR[c.id])}</h3>{isFr && <div className="sm"><Ar>{c.ar}</Ar> — {c.fr}</div>}</div>
            <div className="stops">
              {SENTENCES.filter(s => s.chapter === c.id).map(s => {
                const n = SENTENCES.indexOf(s) + 1, dn = d.done[s.id];
                return (
                  <button key={s.id} className={'stop' + (dn ? ' done' : '') + (s.id === nx ? ' next' : '')} data-m={s.id} onClick={() => onPlay(s.id)}>
                    <span className="num">{num(n)}</span>
                    <span><span className="ph">{sentenceText(s)}</span>{isFr && <span className="tr">{s.fr}</span>}
                      <span className="st">{dn ? '★'.repeat(dn.stars) + '☆'.repeat(3 - dn.stars) : s.id === nx ? L('المهمة التالية', 'Prochaine mission') : ''}</span></span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="wrap"><div><h3 style={{ margin: '0 0 8px' }}>{L('مناطق قادمة', 'Prochaines zones')}</h3>
        <div className="future">{FUTURE_ZONES.map((z, i) => <div className="fz" key={i}><b>{isFr ? FUTFR[i] : z.ar}</b><span>{L('قريبًا', 'Bientôt')}</span></div>)}</div></div></div>
      <div className="foot"><span>{L('كل مهمة: لاحظ ← الجزيرة ← الوظائف ← الوحدات ← الحركات ← الإعراب', 'Chaque mission : observer → île → fonctions → unités → harakât → i’rab')}</span>
        <button className="btn ghost small" onClick={onReset}>{L('مسح التقدم', 'Effacer la progression')}</button></div>
    </section>
  );
}

/* ---------------- Carnet de bord ---------------- */
export function Book({ P, fresh, onHome, onMap }: { P: Progress; fresh?: string; onHome: () => void; onMap: () => void }) {
  const { L, isFr, num } = useLang();
  const d = P.get(), got = P.grades(), done = SENTENCES.filter(s => d.done[s.id]).length;
  return (
    <section id="book" className="scr">
      <ScreenTop title={L('دفتر الرحلة', 'Carnet de bord')} onHome={onHome}><button className="ib" onClick={onMap} aria-label={L('الخريطة', 'Carte')}>{Icon.map}</button></ScreenTop>
      <div className="wrap">
        <div><h3 style={{ margin: '0 0 8px' }}>{L('الرتب', 'Mes grades')}</h3>
          <div className="grades">{GRADES.map(g => {
            const n = Math.min(d.skills[g.skill].length, g.need), on = got.includes(g.id);
            return (
              <div className={'grade' + (on ? '' : ' locked')} key={g.id}><GradeImg id={g.id} />
                <b>{isFr ? <>{g.fr}<Ar>{g.ar}</Ar></> : g.ar}{on ? ' ✓' : ''}</b>
                <div className="how">{L(g.how, g.howFr)} — {num(n)}/{num(g.need)}</div>
                <div className="bar5"><i style={{ width: (n / g.need) * 100 + '%' }} /></div>
              </div>
            );
          })}</div>
          {isFr && <p className="sm" style={{ color: '#cfeef7' }}>Noms des grades provisoires, à valider avec le client.</p>}
        </div>
        <div><h3 style={{ margin: '0 0 8px' }}>{L('الأختام', 'Mes tampons')} — {num(done)}{L(' من ', ' sur ')}{num(SENTENCES.length)}</h3>
          <div className="stamps">{SENTENCES.map(s => d.done[s.id] ? <Stamp key={s.id} s={s} fresh={s.id === fresh} /> : <div className="stamp" key={s.id}>{num(SENTENCES.indexOf(s) + 1)}</div>)}</div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Règles ---------------- */
export function Rules({ onClose }: { onClose: () => void }) {
  const { L, isFr, num } = useLang();
  const steps: [string, string, string, string][] = [
    ['لاحظ', 'اقرأ الجملة.', 'Observer', 'Lis la phrase arabe et sa traduction.'],
    ['الجزيرة', 'اختر: جملة اسمية أم فعلية؟', 'L’île', 'Phrase nominale (elle commence par un nom) ou verbale (elle commence par un verbe) ?'],
    ['الوظائف', 'اسحب كل بطاقة تحت كلمتها.', 'Les fonctions', 'Glisse chaque carte sous son mot : sujet, verbe, complément…'],
    ['الوحدات', 'اختر القائد، ثم البحّار، ثم صوّب وأطلق المدفع.', 'Les unités', 'Choisis le capitaine, puis son équipier, vise le mot et tire : la voyelle finale apparaît.'],
    ['الحركات', 'ضع حركة آخر الكلمة، أو اختر «مبني».', 'Les harakât', 'Place la voyelle finale de chaque mot, ou choisis « mabnî » si le mot ne change jamais.'],
    ['الإعراب', 'اختر الإعراب الصحيح.', 'L’i’rab', 'Choisis la bonne explication grammaticale de chaque mot.']];
  return (
    <>
      <h2>{L('قواعد الرحلة', 'Comment jouer ?')}</h2>
      <p>{L('أنت قائد البعثة! في كل مهمة جملة عربية في وسط البحر.', 'Tu es le commandant de l’expédition ! Dans chaque mission, une phrase arabe flotte au milieu de la mer. Ton but : comprendre le rôle de chaque mot et la voyelle qui le termine. C’est ce qu’on appelle l’i’rab (الإعراب).')}</p>
      <ul className="rl">{steps.map((r, i) => <li key={i}><b>{num(i + 1)}. {L(r[0], r[2])}</b> — {L(r[1], r[3])}</li>)}</ul>
      <h3>{L('القادة وطواقمهم', 'Les capitaines et leurs équipages')}</h3>
      <ul className="rl">{UNITS.map(u => (
        <li key={u.id} className="rulecap"><Img name={'capitaine-' + UFR[u.id].img} className="rcap" />
          <span><b>{L(u.captain, UFR[u.id].cap)}</b> {isFr && <Ar>{u.ar}</Ar>} — {L(u.mission, u.missionFr)} <span className={'chip s-' + u.effect}>{L('مدفع: ' + u.canon, 'canon : ' + UFR[u.id].canon)}</span>
            {u.crew.length > 0 && <div className="src">{L('الطاقم: ', 'Équipage : ')}{u.crew.map(c => (isFr ? `${c} (${CREWTR[c]})` : c)).join('، ')}</div>}</span></li>
      ))}</ul>
      <h3>{L('الرتب', 'Les grades')}</h3>
      <ul className="rl">{GRADES.map(g => <li key={g.id}><b>{L(g.ar, g.fr)}</b> {isFr && <Ar>{g.ar}</Ar>} — {L(g.how, g.howFr)}</li>)}</ul>
      <h3>{L('الألوان', 'Les couleurs')}</h3>
      <p>{(['raf', 'nasb', 'jarr'] as const).map(s => <span key={s} className={'chip s-' + s}>{L(...ST[s])}</span>)} <span className="chip s-mabni">{L('مبني', 'mabnî')}</span> — {L('كل لون مكتوب أيضًا بالكلمات.', 'chaque couleur est aussi écrite en toutes lettres.')}</p>
      <p className="val">{L('لا توجد عقوبة تمنع إكمال المهمة. اللعب العائلي: من ٢ إلى ٦ لاعبين على الجهاز نفسه.', 'Aucune pénalité bloquante : on peut toujours finir une mission. Mode famille : 2 à 6 joueurs sur le même appareil. Le bouton de langue passe l’interface en arabe.')}</p>
      <div className="acts"><button className="btn main" onClick={onClose}>{L('فهمت', 'J’ai compris')}</button></div>
    </>
  );
}
