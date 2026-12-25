/* Les cartes illustrées fournies par la cliente (deux planches découpées dans public/assets/cartes).
   role :
   - etape    : carte « Mission » qui annonce une étape de la mission
   - tresor   : récompense en pièces d'or
   - grade    : carte de promotion
   - auto     : carte bonus dont la réponse est vérifiée par le moteur (src/engine/bonus.ts)
   - tempete  : carte « Événement » qui pose une question auto tirée au hasard
   - famille  : carte bonus validée par les joueurs (mode famille seulement)
   - reserve  : carte gardée pour plus tard (leçon pas encore dans le jeu, ou doublon) */
import type { BonusKind } from '../engine/bonus';

export interface GameCard {
  id: string;
  famille: string;
  texte: string;
  role: 'etape' | 'tresor' | 'grade' | 'auto' | 'tempete' | 'famille' | 'reserve';
  kind?: BonusKind;
  /** Carte famille utilisable seulement sur une phrase nominale simple. */
  nominalOnly?: boolean;
  /** Minuteur en secondes (carte « Observe la phrase pendant 20 secondes »). */
  timer?: number;
  /** Format de l'image : planche 1 (portrait) ou planche 2 (paysage). */
  wide?: boolean;
}

export const CARDS: GameCard[] = [
  // Planche 1
  { id: 'm-ile', famille: 'Mission', texte: 'Identifie l’île à laquelle appartient ta phrase.', role: 'etape' },
  { id: 'm-equipages', famille: 'Mission', texte: 'Choisis les bons équipages.', role: 'etape' },
  { id: 'm-marfou', famille: 'Mission', texte: 'Trouve tous les mots مرفوع.', role: 'etape' },
  { id: 'm-maful', famille: 'Mission', texte: 'Trouve le مفعول به dans cette phrase.', role: 'etape' },
  { id: 'm-irab', famille: 'Mission', texte: 'Donne l’i3rab complet de la phrase.', role: 'etape' },
  { id: 'e-tempete', famille: 'Événement', texte: 'Une tempête grammaticale arrive ! Réponds correctement pour calmer la mer.', role: 'tempete' },
  { id: 'e-deux-equipages', famille: 'Événement', texte: 'Deux équipages doivent intervenir. Choisis-les et explique pourquoi.', role: 'auto', kind: 'twoUnits' },
  { id: 'e-cible', famille: 'Événement', texte: 'Un équipage s’est trompé de cible. Corrige son tir !', role: 'auto', kind: 'wrongTarget' },
  { id: 't-ile', famille: 'Trésor', texte: 'Tu as trouvé la bonne île ! Gagne une pièce d’or.', role: 'tresor' },
  { id: 't-tirs', famille: 'Trésor', texte: 'Tous tes tirs sont justes ! Gagne deux pièces d’or.', role: 'tresor' },
  { id: 'd-mansoub', famille: 'Défi', texte: 'Explique pourquoi ce mot est منصوب.', role: 'auto', kind: 'whyMansub' },
  { id: 'd-inventer-inna', famille: 'Défi', texte: 'Invente une phrase avec إنّ.', role: 'famille' },
  { id: 'd-irab', famille: 'Défi', texte: 'Fais l’i3rab sans regarder tes aides.', role: 'auto', kind: 'irabNoHelp' },
  { id: 'g1-matelot', famille: 'Grade', texte: 'Tu deviens Matelot !', role: 'grade' },
  { id: 'g1-lieutenant', famille: 'Grade', texte: 'Tu deviens Lieutenant !', role: 'grade' },
  { id: 'g1-capitaine', famille: 'Grade', texte: 'Tu deviens Capitaine !', role: 'grade' },
  // Planche 2
  { id: 'o-premier', famille: 'L’œil du navigateur', texte: 'Quel est le premier mot de cette phrase ?', role: 'auto', kind: 'firstWord', wide: true },
  { id: 'o-combien', famille: 'L’œil du navigateur', texte: 'Combien de mots contient cette phrase ?', role: 'auto', kind: 'countWords', wide: true },
  { id: 'o-verbe', famille: 'L’œil du navigateur', texte: 'Quel est le verbe de cette phrase ?', role: 'auto', kind: 'findVerb', wide: true },
  { id: 'o-fail', famille: 'L’œil du navigateur', texte: 'Où se trouve le فاعل ?', role: 'auto', kind: 'findFail', wide: true },
  { id: 'o-jarr', famille: 'L’œil du navigateur', texte: 'Repère les حروف الجر.', role: 'auto', kind: 'findJarr', wide: true },
  { id: 'c-ile', famille: 'Le capitaine enquêteur', texte: 'Pourquoi cette phrase appartient-elle à cette île ?', role: 'auto', kind: 'whyIsland', wide: true },
  { id: 'c-mansoub', famille: 'Le capitaine enquêteur', texte: 'Pourquoi ce mot est-il منصوب ?', role: 'auto', kind: 'whyMansub', wide: true },
  { id: 'c-sans-inna', famille: 'Le capitaine enquêteur', texte: 'Que se passerait-il si on retirait إنّ ?', role: 'auto', kind: 'withoutInna', wide: true },
  { id: 'c-haraka-cause', famille: 'Le capitaine enquêteur', texte: 'Qui a provoqué le changement de haraka ?', role: 'auto', kind: 'whoChanged', wide: true },
  { id: 'c-haraka-manque', famille: 'Le capitaine enquêteur', texte: 'Une haraka a disparu. Laquelle manque ?', role: 'auto', kind: 'missingHaraka', wide: true },
  { id: 'p-inna', famille: 'Le pouvoir des transformations', texte: 'Transforme cette phrase nominale avec إنّ.', role: 'auto', kind: 'toInna', wide: true },
  { id: 'p-kana', famille: 'Le pouvoir des transformations', texte: 'Transforme cette phrase nominale avec كان.', role: 'famille', nominalOnly: true, wide: true },
  { id: 'p-naat', famille: 'Le pouvoir des transformations', texte: 'Ajoute un نعت à ce منعوت.', role: 'reserve', wide: true },
  { id: 'a-mauvais-mot', famille: 'Attention aux pirates !', texte: 'Un équipage a attaqué le mauvais mot. Trouve son erreur !', role: 'auto', kind: 'wrongTarget', wide: true },
  { id: 'a-canon-inna', famille: 'Attention aux pirates !', texte: 'Le canon de إنّ a touché le خبر. Est-ce correct ?', role: 'auto', kind: 'cannonInna', wide: true },
  { id: 'a-echange', famille: 'Attention aux pirates !', texte: 'Deux mots ont échangé leurs harakât. Retrouve-les !', role: 'auto', kind: 'swapped', wide: true },
  { id: 'a-nominale', famille: 'Attention aux pirates !', texte: 'Le capitaine affirme que cette phrase est nominale. A-t-il raison ?', role: 'auto', kind: 'claimNominal', wide: true },
  { id: 'tc-irab', famille: 'Le trésor caché', texte: 'Fais l’i3rab d’un mot sans regarder tes fiches.', role: 'auto', kind: 'irabNoHelp', wide: true },
  { id: 'tc-marfou', famille: 'Le trésor caché', texte: 'Donne trois exemples de mots مرفوع.', role: 'famille', wide: true },
  { id: 'g2-matelot', famille: 'Grade', texte: 'Tu deviens Matelot !', role: 'reserve', wide: true },
  { id: 'g2-lieutenant', famille: 'Grade', texte: 'Tu deviens Lieutenant !', role: 'reserve', wide: true },
  { id: 'g2-capitaine', famille: 'Grade', texte: 'Tu deviens Capitaine !', role: 'reserve', wide: true },
  { id: 's-inventer', famille: 'Carte surprise', texte: 'Invente une phrase et donne son île et ses équipages !', role: 'famille', wide: true },
  { id: 's-observer', famille: 'Carte surprise', texte: 'Observe la phrase pendant 20 secondes et explique sa construction.', role: 'famille', timer: 20, wide: true },
  { id: 's-negation', famille: 'Carte surprise', texte: 'Transforme une phrase en phrase négative avec لا.', role: 'reserve', wide: true }
];

export const cardById = (id: string) => CARDS.find(c => c.id === id)!;
/** Carte de chaque grade (null : la planche n'a pas de carte « Navigateur », on garde l'image du pack). */
export const GRADE_CARD: Record<string, string | null> = { matelot: 'g1-matelot', navigateur: null, lieutenant: 'g1-lieutenant', capitaine: 'g1-capitaine' };
