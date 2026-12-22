/* Racine : navigation entre écrans, langue, son, session famille, progression. */
import { useCallback, useMemo, useState } from 'react';
import { LangContext, makeLang, type Lang } from './ui/i18n';
import { makeProgress, memoryStorage, type StorageLike } from './engine/progress';
import { SENTENCES } from './data/sentences';
import Game from './components/Game';
import { Book, Home, MapScreen, Rules, Setup } from './components/Screens';
import { Sheet, type Screen, type Session } from './components/common';

function safeStorage(): StorageLike {
  try { localStorage.setItem('i3rab-test', '1'); localStorage.removeItem('i3rab-test'); return localStorage; } catch { return memoryStorage(); }
}
const store = safeStorage();

export default function App() {
  const P = useMemo(() => makeProgress(store), []);
  const [lang, setLangState] = useState<Lang>(() => (store.getItem('i3rab-lang') === 'ar' ? 'ar' : 'fr'));
  const [screen, setScreen] = useState<Screen>('home');
  const [sound, setSound] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [mid, setMid] = useState<string>(SENTENCES[0].id);
  const [runKey, setRunKey] = useState(0);
  const [fresh, setFresh] = useState<string | undefined>();
  const [sheet, setSheet] = useState<'rules' | 'reset' | 'endMatch' | null>(null);
  const [, setTick] = useState(0);
  const api = useMemo(() => makeLang(lang), [lang]);
  const { L } = api;

  const setLang = (l: Lang) => { setLangState(l); store.setItem('i3rab-lang', l); document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'; };
  const toggleLang = () => setLang(lang === 'fr' ? 'ar' : 'fr');
  const go = (s: Screen) => { setScreen(s); window.scrollTo(0, 0); };
  const play = useCallback((id: string) => { setMid(id); setRunKey(k => k + 1); setScreen('game'); window.scrollTo(0, 0); }, []);
  const start = () => { setSession(null); play(P.next() ?? SENTENCES[0].id); };
  const closeSheet = useCallback(() => setSheet(null), []);

  // direction du document au premier rendu
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <LangContext.Provider value={api}>
      <div className={'app lang-' + lang}>
        {screen === 'home' && <Home canResume={P.hasAny()} onStart={start} onFamily={() => go('setup')} onMap={() => go('map')} onBook={() => { setFresh(undefined); go('book'); }} onRules={() => setSheet('rules')} setLang={setLang} />}
        {screen === 'setup' && <Setup onHome={() => go('home')} onGo={s => { setSession(s); play(P.next() ?? SENTENCES[0].id); }} />}
        {screen === 'map' && <MapScreen P={P} onHome={() => go('home')} onBook={() => go('book')} onPlay={play} onReset={() => setSheet('reset')} langBtn={toggleLang} />}
        {screen === 'book' && <Book P={P} fresh={fresh} onHome={() => go('home')} onMap={() => go('map')} />}
        {screen === 'game' && (
          <Game key={runKey} mid={mid} P={P} sound={sound} session={session} setSession={setSession}
            onPlay={play} onMap={() => go('map')} onBook={id => { setFresh(id); go('book'); }} onEndMatch={() => setSheet('endMatch')}
            onToggleSound={() => setSound(x => !x)} onToggleLang={toggleLang} onProgress={() => setTick(t => t + 1)} />
        )}
        {sheet === 'rules' && <Sheet onClose={closeSheet}><Rules onClose={closeSheet} /></Sheet>}
        {sheet === 'reset' && (
          <Sheet onClose={closeSheet}>
            <h2>{L('مسح التقدم؟', 'Effacer la progression ?')}</h2>
            <p>{L('ستُحذف كل الأختام والرتب المحفوظة على هذا الجهاز.', 'Tous les tampons et grades enregistrés sur cet appareil seront effacés.')}</p>
            <div className="acts"><button className="btn main" onClick={() => { P.reset(); setSheet(null); setTick(t => t + 1); }}>{L('نعم، امسح', 'Oui, effacer')}</button><button className="btn" onClick={closeSheet}>{L('إلغاء', 'Annuler')}</button></div>
          </Sheet>
        )}
        {sheet === 'endMatch' && session && (
          <Sheet onClose={() => { setSession(null); setSheet(null); go('home'); }}>
            {session.mode === 'compet'
              ? <><h2>{L('نهاية المباراة', 'Fin de la partie')}</h2><p>{L('الفائز: ', 'Le gagnant : ')}<b>{session.players.slice().sort((a, b) => b.score - a.score)[0].name}</b></p>
                  <div className="board5">{session.players.slice().sort((a, b) => b.score - a.score).map(p => <div className="brow" key={p.color}><i style={{ background: p.color }}>{api.num(session.players.indexOf(p) + 1)}</i><div style={{ fontWeight: 800 }}>{p.name}</div><b>{api.num(p.score)}</b></div>)}</div></>
              : <><h2>{L('أحسنتم يا فريق!', 'Bravo l’équipe !')}</h2><p>{L('نقاط الفريق: ', 'Points de l’équipe : ')}<b>{api.num(session.team)}</b></p></>}
            <div className="acts"><button className="btn main" onClick={() => { setSession(null); setSheet(null); go('home'); }}>{L('الرئيسية', 'Accueil')}</button></div>
          </Sheet>
        )}
      </div>
    </LangContext.Provider>
  );
}
