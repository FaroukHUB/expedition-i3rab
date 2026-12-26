/* Types partagés par les données pédagogiques et le moteur. */

/** Marques finales. aa / ww / yy : lettres (ألف، واو، ياء) qui remplacent les voyelles (duel, pluriel masculin). */
export type MarkId = 'u' | 'a' | 'i' | 'sk' | 'un' | 'an' | 'in' | 'aa' | 'ww' | 'yy';
export type MarkAnswer = MarkId | 'mabni';
export type StateId = 'raf' | 'nasb' | 'jarr' | 'jazm';
export type Vowel = 'damma' | 'fatha' | 'kasra';
/** Signe d'i'rab : une voyelle, le soukoûn, ou une lettre (marque secondaire). */
export type Sign = Vowel | 'sukun' | 'alif' | 'waw' | 'ya';
export type Structure = 'nominal' | 'verbal';
export type StepId = 'observe' | 'island' | 'cards' | 'units' | 'harakat' | 'justify' | 'end';
export type SkillId = 'island' | 'cards' | 'units' | 'irab';

export type FuncId =
  | 'mubtada' | 'khabar' | 'fiil' | 'fiilMudari' | 'fiilAmr' | 'fail' | 'maful'
  | 'harfJarr' | 'majrur' | 'harfInna' | 'ismInna' | 'khabarInna' | 'fiilNaqis' | 'ismKana' | 'khabarKana' | 'hal'
  | 'naat' | 'harfNasb' | 'harfJazm' | 'harfNafy' | 'fiilMudariNasb' | 'fiilMudariJazm';

export interface Mark { ch: string; ar: string; vowel: Sign; tanwin: boolean }

export interface Func {
  /** Nom arabe ; « {N} » est remplacé par l'outil (إنّ، لعلّ، كان، أصبح…). */
  ar: string;
  /** Forme avec article, pour les explications (« الفاعل »). */
  def?: string;
  /** Si défini : nom déclinable (مُعرَب) et son état. */
  state?: StateId;
  /** Si défini : mot construit (مبني) et sa voyelle de construction. */
  mabni?: string;
  verb?: boolean;
  /** Classe de déclinaison par défaut (voir DECLENSIONS). */
  decl?: string;
  /** Mot déjà étiqueté (particule, verbe nâqis) : pas de carte à poser. */
  given?: boolean;
  seek?: string;
}

export interface Word {
  id: string;
  /** Texte arabe. Mot déclinable : SANS sa marque finale (voyelles internes gardées). */
  t: string;
  f: FuncId;
  /** Nom défini (avec ال) : pas de tanwîn. */
  def?: boolean;
  /** Id du mot régissant (préposition). */
  gov?: string;
  /** Nature d'un nom mabnî (ضمير منفصل، اسم إشارة). */
  nat?: string;
  /** Voyelle de construction d'un nom mabnî (الفتح، السكون، الكسر). */
  mabni?: string;
  /** Étiquette d'une particule ou d'un verbe nâqis (حرف ترجٍّ ونصب…). */
  lab?: string;
  /** Sujet caché (ضمير مستتر) affiché comme une place vide. */
  ghost?: boolean;
  /** Sujet caché facultatif (مستتر جوازًا : هو، هي) ; sinon obligatoire (وجوبًا : أنت). */
  jawaz?: boolean;
  decl?: string;
  /** Na’t (نعت) : id du mot qu'il qualifie (المنعوت). */
  of?: string;
  /** État imposé par la phrase (نعت : même état que son منعوت). */
  st?: StateId;
}

export interface Sentence {
  id: string;
  chapter: string;
  structure: Structure;
  nasikh?: 'inna' | 'kana';
  /** Classification ambiguë (كان…) : la réponse « verbale » est acceptée sans pénalité. */
  ambiguous?: boolean;
  /** Traduction française. */
  fr: string;
  /** Carte piège proposée en plus. */
  distractor: FuncId;
  w: Word[];
  rules: string[];
  /** « à valider » tant qu'un enseignant n'a pas relu la phrase. */
  status?: string;
}

export interface Rule { ar: string; fr: string; src: string }

export interface Unit {
  id: string;
  kind: 'air' | 'sea';
  ar: string;
  fr: string;
  /** Fonction visée par le canon. */
  target: FuncId;
  /** Fonction du mot régissant (l'équipier présent dans la phrase). */
  gov?: FuncId;
  effect: StateId;
  rule: string;
  captain: string;
  coat: string;
  canon: string;
  crew: string[];
  mission: string;
  missionFr: string;
}

export interface Chapter { id: string; ar: string; fr: string }
export interface Grade { id: string; ar: string; fr: string; skill: SkillId; need: number; how: string; howFr: string }

export interface Declension {
  ar: string;
  sign: Partial<Record<StateId, Sign>>;
  /** Jamais de tanwîn (duel, pluriel masculin). */
  noTanwin?: boolean;
  /** Terminaison écrite pour une marque-lettre (ex. aa → « َانِ »). */
  suffix?: Partial<Record<MarkId, string>>;
  /** Raison de la marque secondaire (« لأنه مثنى »), en arabe et en français. */
  why?: [string, string];
}
export type DeclensionTable = Record<string, Declension>;

export interface FrLayer {
  /** [translittération, sens, consigne de recherche] — « {N} » = outil (inna, kâna…). */
  funcs: Record<FuncId, [string, string, string]>;
  states: Record<StateId, [string, string]>;
  signs: Record<Sign, string>;
  bina: Record<string, string>;
  nat: Record<string, string>;
  labs: Record<string, string>;
  tools: Record<string, string>;
  marks: Record<MarkId, string>;
  /** Traduction mot à mot (clé : mot sans voyelles). */
  gloss: Record<string, string>;
}
