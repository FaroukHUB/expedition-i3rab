/* Petits éléments partagés : fenêtre modale, en-tête d'écran, bouton de langue. */
import { useEffect, useRef, type ReactNode } from 'react';
import { Ar, useLang } from '../ui/i18n';
import { Icon } from '../ui/art';

export interface Player { name: string; color: string; score: number }
export interface Session { mode: 'coop' | 'compet'; turn: number; team: number; players: Player[] }
export type Screen = 'home' | 'setup' | 'map' | 'book' | 'game';
export const PCOL = ['#e8590c', '#2f6fde', '#1f9d6b', '#c2255c', '#7048e8', '#b08900'];

export function Sheet({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo(0, 0);
    box.current?.querySelector<HTMLButtonElement>('button')?.focus({ preventScroll: true });
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', k); return () => document.removeEventListener('keydown', k);
  }, [children, onClose]);
  return (
    <div className="sheet" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="box" ref={box} role="dialog" aria-modal="true">{children}</div>
    </div>
  );
}

export function LangButton({ onToggle }: { onToggle: () => void }) {
  const { isFr } = useLang();
  return <button className="ib lng" onClick={onToggle} aria-label={isFr ? 'Interface en arabe' : 'Interface en français'}>{isFr ? <Ar>عربي</Ar> : 'FR'}</button>;
}

export function ScreenTop({ title, onHome, children }: { title: string; onHome: () => void; children?: ReactNode }) {
  const { L } = useLang();
  return (
    <div className="top">
      <button className="ib" onClick={onHome} aria-label={L('الرئيسية', 'Accueil')}>{Icon.home}</button>
      <h2>{title}</h2>
      {children}
    </div>
  );
}
