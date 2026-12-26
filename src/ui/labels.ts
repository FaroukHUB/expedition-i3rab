/* Libellés d'interface (arabe / français) qui ne relèvent pas des données pédagogiques. */
import type { FuncId, StateId } from '../engine/types';
import type { IslandResult } from '../engine/grammar';
import { toolTr } from '../engine/grammar';
import type { Sentence } from '../engine/types';

export const CHFR: Record<string, string> = {
  nominal: 'Île des noms', damir: 'Baie des pronoms et démonstratifs', verbal: 'Port du passé', mudari: 'Détroit du présent et de l’impératif',
  inna: 'Ciel de inna et ses sœurs', kana: 'Ciel de kâna et ses sœurs', jarr: 'Mer des prépositions', hal: 'Lagon du hâl',
  jazm: 'Récif de lan, lam et lâ', naat: 'Golfe du na’t', mawsul: 'Anse des pronoms relatifs', muthanna: 'Archipel du duel et des pluriels'
};
export const CHSHORT: Record<string, [string, string]> = {
  nominal: ['الأسماء', 'Noms'], damir: ['الضمائر', 'Pronoms'], verbal: ['الماضي', 'Passé'], mudari: ['المضارع', 'Présent'],
  inna: ['إنّ', 'Inna'], kana: ['كان', 'Kâna'], jarr: ['الجر', 'Jarr'], hal: ['الحال', 'Hâl'],
  jazm: ['لن ولم', 'Lan / lam'], naat: ['النعت', 'Na’t'], mawsul: ['الموصول', 'Relatifs'], muthanna: ['المثنى والجمع', 'Duel et pluriels']
};
export const CHCOL: Record<string, string> = { nominal: '#2bb0c8', damir: '#0b7a75', verbal: '#ff6b4a', mudari: '#e8590c', inna: '#d9480f', kana: '#b45309', jarr: '#c2255c', hal: '#0b7a75', jazm: '#7048e8', naat: '#2f9e44', mawsul: '#1971c2', muthanna: '#a61e4d' };
export const FUTFR = ['Les cinq noms (أبو، أخو…)', 'Les noms sans tanwîn (أحمد، مساجد…)', 'Les cinq verbes (يكتبون، تكتبين…)', 'Le passif : le remplaçant du fâ’il', 'Les autres mots « suiveurs » (عطف، توكيد، بدل)'];
export const STEP_LABELS: [string, string][] = [['لاحظ', 'Observer'], ['الجزيرة', 'Île'], ['الوظائف', 'Fonctions'], ['الوحدات', 'Unités'], ['الحركات', 'Harakât'], ['الإعراب', 'I’rab']];
export const CAPS: Record<string, [string, string]> = {
  observe: ['لاحظ الجملة', 'Observe la phrase'], island: ['اختر الجزيرة', 'Choisis l’île'], cards: ['بطاقات الوظائف', 'Cartes des fonctions'],
  units: ['الوحدات', 'Les unités'], harakat: ['الحركات', 'Les harakât'], justify: ['الإعراب', 'L’i’rab'], end: ['تمت المهمة', 'Mission terminée']
};
const SHORT: Record<FuncId, string> = {
  mubtada: 'sujet (nominale)', khabar: 'attribut', fiil: 'verbe au passé', fiilMudari: 'verbe au présent', fiilAmr: 'impératif', fail: 'sujet de l’action',
  maful: 'complément d’objet', harfJarr: 'préposition', majrur: 'nom après préposition', ismInna: 'sujet de {N}', khabarInna: 'attribut de {N}',
  ismKana: 'sujet de {N}', khabarKana: 'attribut de {N}', harfInna: 'particule', fiilNaqis: 'verbe incomplet', hal: 'complément d’état',
  naat: 'adjectif', harfNasb: 'particule (nasb)', harfJazm: 'particule (jazm)', harfNafy: 'négation', fiilMudariNasb: 'verbe au présent', fiilMudariJazm: 'verbe au présent'
};
export const shortFr = (s: Sentence, f: FuncId) => SHORT[f].replace('{N}', toolTr(s));

/** Libellés français des unités (le reste est dans src/data/units.ts). */
export const UFR: Record<string, { cap: string; canon: string; sh: string; img: string }> = {
  inna: { cap: 'Capitaine Inna', canon: 'l’ism (le sujet)', sh: 'ism', img: 'inna' },
  kana: { cap: 'Capitaine Kâna', canon: 'le khabar', sh: 'khabar', img: 'kana' },
  maful: { cap: 'Capitaine Maf’oûl bihi', canon: 'le complément', sh: 'complément', img: 'maful' },
  jarr: { cap: 'Capitaine des prépositions', canon: 'le mot d’après', sh: 'mot suivant', img: 'jarr' },
  hal: { cap: 'Capitaine Hâl', canon: '« comment ? »', sh: 'comment ?', img: 'hal' },
  lan: { cap: 'Capitaine Lan', canon: 'le verbe au présent', sh: 'verbe', img: 'lan' },
  lam: { cap: 'Capitaine Lam', canon: 'le verbe au présent', sh: 'verbe', img: 'lam' }
};
export const CREWTR: Record<string, string> = {
  'إنّ': 'inna', 'أنّ': 'anna', 'كأنّ': 'ka-anna', 'لكنّ': 'lâkinna', 'ليت': 'layta', 'لعلّ': 'la’alla',
  'كان': 'kâna', 'أمسى': 'amsâ', 'أصبح': 'asbaha', 'أضحى': 'adhâ', 'ظلّ': 'dhalla', 'بات': 'bâta', 'صار': 'sâra', 'ليس': 'laysa',
  'لن': 'lan', 'أن': 'an', 'كي': 'kay', 'لم': 'lam', 'لمّا': 'lammâ', 'لا الناهية': 'lâ (interdiction)',
  'من': 'min', 'إلى': 'ilâ', 'عن': '’an', 'على': '’alâ', 'في': 'fî', 'الباء': 'bi', 'الكاف': 'ka', 'اللام': 'li'
};
export const crewTr = (c: string) => CREWTR[c] ?? CREWTR[c + 'ّ'] ?? '';
export const ST: Record<StateId, [string, string]> = { raf: ['مرفوع', 'marfoû’'], nasb: ['منصوب', 'mansoûb'], jarr: ['مجرور', 'majroûr'], jazm: ['مجزوم', 'majzoûm'] };
const NATFR: Record<string, string> = {
  'اسم': 'un nom', 'ضمير منفصل': 'un pronom personnel (les pronoms sont des noms)', 'اسم إشارة': 'un démonstratif (les démonstratifs sont des noms)', 'اسم موصول': 'un pronom relatif (les relatifs sont des noms)',
  'فعل ماضٍ': 'un verbe au passé', 'فعل مضارع': 'un verbe au présent', 'فعل أمر': 'un verbe à l’impératif', 'حرف': 'une particule'
};
export const PRAISE: [string, string][] = [['أحسنت!', 'Bravo !'], ['ممتاز!', 'Excellent !'], ['رائع!', 'Super !'], ['صحيح!', 'Exact !']];

/** Message bilingue après le choix d'une île. */
export function islandMsg(r: IslandResult): [string, string] {
  const f = '«' + r.first + '»', nat = r.nature;
  const PL: Record<string, string> = { 'ضمير منفصل': 'الضمائر', 'اسم إشارة': 'أسماء الإشارة', 'اسم موصول': 'الأسماء الموصولة' };
  const natAr = nat === 'اسم' || !PL[nat] ? nat : nat + '، و' + PL[nat] + ' أسماء';
  const nf = NATFR[nat] ?? nat;
  const M: Record<IslandResult['key'], [string, string]> = {
    islandNominal: [`أحسنت! الجملة اسمية لأنها تبدأ باسم: ${f} ${natAr}.`, `Bravo ! La phrase est nominale (الجملة الاسمية) : elle commence par ${f}, ${nf}.`],
    islandVerbal: [`أحسنت! الجملة فعلية لأنها تبدأ بفعل: ${f} ${nat}.`, `Bravo ! La phrase est verbale (الجملة الفعلية) : elle commence par ${f}, ${nf}.`],
    islandParticle: [`أحسنت! ${f} حرف، وبعده فعل مضارع، فالجملة فعلية.`, `Bravo ! ${f} est une petite particule ; juste après vient un verbe : la phrase est verbale.`],
    islandParticleWrong: [`${f} حرف صغير، والكلمة التي بعده فعل، فالجملة فعلية.`, `${f} est une petite particule, et le mot juste après est un verbe : la phrase est verbale. Essaie l’autre île.`],
    islandInna: [`أحسنت! ${f} حرف يدخل على الجملة الاسمية، فالجملة اسمية.`, `Bravo ! ${f} est une particule qui se place devant une phrase nominale : la phrase reste nominale.`],
    islandKana: [`أحسنت! ${f} دخلت على جملة اسمية في أصلها (مبتدأ وخبر).`, `Bravo ! ${f} s’est placé devant une phrase qui était nominale (moubtada’ + khabar). Dans ce jeu, on la range donc sur l’île nominale.`],
    islandKanaVerbal: [`ملاحظة ذكية: ${f} فعل! لكننا في هذه الرحلة نضع الجملة في جزيرة الجملة الاسمية لأن أصلها مبتدأ وخبر. لا خطأ هنا.`, `Bien vu : ${f} est un verbe ! Mais dans ce jeu, on range ces phrases sur l’île nominale, car au départ c’était une phrase nominale (moubtada’ + khabar). Ce n’est pas compté comme une erreur.`],
    islandWrongNominal: [`انظر إلى الكلمة الأولى ${f}: إنها ${natAr}، وليست فعلًا. جرّب الجزيرة الأخرى.`, `Regarde le premier mot ${f} : c’est ${nf}, pas un verbe. Essaie l’autre île.`],
    islandWrongVerbal: [`الكلمة الأولى ${f} ${nat}، والجملة التي تبدأ بفعل جملة فعلية.`, `Le premier mot ${f} est ${nf}. Une phrase qui commence par un verbe est verbale.`],
    islandInnaWrong: [`${f} حرف وليست فعلًا، وهي تدخل على الجملة الاسمية.`, `${f} est une particule, pas un verbe. Elle se place devant une phrase nominale.`]
  };
  return M[r.key];
}
