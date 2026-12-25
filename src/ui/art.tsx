/* Images du jeu (pack « Aventure 2D », détouré dans public/assets) et petites icônes. */
import { CHCOL, CHSHORT } from './labels';
import { useLang } from './i18n';
import { SENTENCES } from '../data/sentences';
import type { Sentence } from '../engine/types';
import { GRADE_CARD } from '../data/cartes';

export const asset = (name: string) => `/assets/${name}.webp`;
const GRADE_IMG: Record<string, string> = { matelot: 'grade-matelot', navigateur: 'grade-navigateur', lieutenant: 'grade-lieutenant', capitaine: 'grade-capitaine' };

export function Img({ name, alt = '', className }: { name: string; alt?: string; className?: string }) {
  return <img src={asset(name)} alt={alt} className={className} draggable={false} loading="lazy" decoding="async" />;
}
export const GradeImg = ({ id }: { id: string }) => (GRADE_CARD[id] ? <Img name={'cartes/' + GRADE_CARD[id]} className="gimg gcardimg" /> : <Img name={GRADE_IMG[id]} className="gimg" />);

export const CannonIcon = () => (
  <svg viewBox="0 0 40 26" aria-hidden="true"><rect x="4" y="6" width="30" height="12" rx="6" fill="currentColor" /><rect x="31" y="4" width="7" height="16" rx="2" fill="#f4c542" /><circle cx="12" cy="20" r="5" fill="currentColor" /></svg>
);
export const LockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#12304a" strokeWidth="2.4" strokeLinecap="round"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);
export const Star = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z" fill={on ? '#ffc53d' : 'var(--paper2)'} stroke={on ? '#e09b00' : 'var(--line)'} strokeWidth="1.4" /></svg>
);
export const Icon = {
  home: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M4 11l8-7 8 7M6 10v10h12V10" /></svg>,
  map: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z" /><path d="M9 4v14M15 6v14" /></svg>,
  book: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h11" /></svg>,
  hint: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" /></svg>,
  restart: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" /></svg>,
  sound: (on: boolean) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M4 9h4l5-4v14l-5-4H4z" />{on ? <path d="M17 9q3 3 0 6" /> : <path d="M17 9l4 6M21 9l-4 6" />}</svg>
};

/** Tampon d'une mission dans le carnet de bord. */
export function Stamp({ s, fresh }: { s: Sentence; fresh?: boolean }) {
  const { L, num } = useLang();
  const n = SENTENCES.indexOf(s) + 1, r = ((n * 37) % 21) - 10;
  return (
    <div className={'stamp on' + (fresh ? ' new' : '')} style={{ color: CHCOL[s.chapter], ['--r' as string]: r + 'deg' }}>
      <span><b>{num(n)}</b>{L(...CHSHORT[s.chapter])}</span>
    </div>
  );
}
