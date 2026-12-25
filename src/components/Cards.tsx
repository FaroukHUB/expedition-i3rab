/* Cartes illustrées : image d'une carte, et pioche d'une carte bonus en fin de mission. */
import { useEffect, useMemo, useState } from 'react';
import { cardById } from '../data/cartes';
import { drawCard, type BonusQ } from '../engine/bonus';
import { sentenceText } from '../engine/grammar';
import type { Sentence } from '../engine/types';
import { Ar, useLang } from '../ui/i18n';
import { asset } from '../ui/art';

export function CardImg({ id, className = '' }: { id: string; className?: string }) {
  const c = cardById(id);
  return <img className={'gcard ' + (c.wide ? 'wide ' : '') + className} src={asset('cartes/' + id)} alt={c.famille + ' — ' + c.texte} draggable={false} decoding="async" />;
}

export const CoinIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="coin"><circle cx="12" cy="12" r="10" fill="#ffc53d" stroke="#d48806" strokeWidth="2" /><path d="M12 6.5l1.6 3.3 3.6.5-2.6 2.5.6 3.6L12 14.7l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fff3c4" /></svg>
);

export interface BonusResult { card: string; ok: boolean; first: boolean }

/** Une carte bonus : on la retourne, on répond, le moteur vérifie (ou les joueurs, pour les cartes famille). */
export function Bonus({ s, family, seed, onDone }: { s: Sentence; family: boolean; seed: string; onDone: (r: BonusResult) => void }) {
  const { L, isFr, num } = useLang();
  const d = useMemo(() => drawCard(s, seed, family), [s, seed, family]);
  const [phase, setPhase] = useState<'card' | 'q' | 'fam' | 'done'>('card');
  const [bad, setBad] = useState<string[]>([]);
  const [good, setGood] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [left, setLeft] = useState(d.card.timer ?? 0);
  useEffect(() => {
    if (phase !== 'fam' || left <= 0) return;
    const t = setTimeout(() => setLeft(x => x - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, left]);
  const qz: BonusQ | null = d.q;

  function pick(id: string) {
    if (!qz || good || bad.includes(id)) return;
    if (id === qz.answer) { setGood(id); setOk(true); setTimeout(() => setPhase('done'), 700); }
    else setBad(b => [...b, id]);
  }
  const finish = () => onDone({ card: d.card.id, ok, first: ok && bad.length === 0 });

  if (phase === 'card') return (
    <div className="bonus">
      <h2>{L('سحبت بطاقة!', 'Tu as pioché une carte !')}</h2>
      <div className="flip"><CardImg id={d.card.id} className="big" /></div>
      <div className="acts"><button className="btn main" data-act="bonusGo" onClick={() => setPhase(qz ? 'q' : 'fam')}>{qz ? L('أجيب', 'Je réponds') : L('هيا!', 'À vous !')}</button></div>
    </div>
  );

  if (phase === 'fam') return (
    <div className="bonus">
      <div className="bhead"><CardImg id={d.card.id} /><p className="bask">{d.card.texte}</p></div>
      <div className="bsent"><Ar>{sentenceText(s)}</Ar>{isFr && <small>« {s.fr} »</small>}</div>
      {d.card.timer ? <p className="btimer" data-left={left}>{left > 0 ? L('لاحظ: ', 'Observe : ') + num(left) + ' s' : L('انتهى الوقت! اشرح الآن.', 'Temps écoulé ! Explique maintenant.')}</p> : null}
      <p className="bnote">{L('يحكم باقي اللاعبين: هل نجح؟', 'Les autres joueurs décident : est-ce réussi ?')}</p>
      <div className="acts">
        <button className="btn main" data-act="famOk" disabled={left > 0} onClick={() => { setOk(true); setPhase('done'); }}>{L('نجح!', 'Réussi !')}</button>
        <button className="btn" data-act="famNo" disabled={left > 0} onClick={() => { setOk(false); setPhase('done'); }}>{L('ليس بعد', 'Pas encore')}</button>
      </div>
    </div>
  );

  if (phase === 'done') return (
    <div className="bonus">
      <div className="bhead"><CardImg id={d.card.id} /><div>
        <h2>{ok ? L('أحسنت!', 'Bravo !') : L('لا بأس، ستنجح في المرة القادمة!', 'Pas grave, ce sera pour la prochaine fois !')}</h2>
        {ok && bad.length === 0 && <p className="bcoin"><CoinIcon /> {L('+١ قطعة ذهبية', '+1 pièce d’or')}</p>}
      </div></div>
      {qz && <div className="fb ok">{L(qz.why[0], qz.why[1])}</div>}
      <div className="acts"><button className="btn main" data-act="bonusEnd" onClick={finish}>{L('متابعة', 'Continuer')}</button></div>
    </div>
  );

  // phase 'q'
  return (
    <div className="bonus">
      <div className="bhead"><CardImg id={d.card.id} /><p className="bask">{L(qz!.ask[0], qz!.ask[1])}</p></div>
      {qz!.show && <div className="bsent" dir="rtl">{qz!.show.map(t => <span key={t.wid} className={'bw' + (t.hi ? ' hi' : '') + (t.miss ? ' miss' : '')}>{t.text}</span>)}</div>}
      {bad.length > 0 && !good && <div className="fb bad">{L('ليس تمامًا، حاول مرة أخرى.', 'Pas tout à fait… essaie encore !')}</div>}
      <div className="bopts">{qz!.options.map(o => (
        <button key={o.id} className={'opt' + (bad.includes(o.id) ? ' bad' : '') + (good === o.id ? ' good' : '')} data-bo={o.id} disabled={bad.includes(o.id) || !!good} onClick={() => pick(o.id)}>
          {o.ar && <Ar>{o.ar}</Ar>}{isFr && o.fr && o.fr !== o.ar && <span className="lf">{o.fr}</span>}
        </button>))}</div>
    </div>
  );
}
