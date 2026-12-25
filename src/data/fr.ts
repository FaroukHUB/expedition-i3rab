/* Fichier de données pédagogiques. Voir docs/GUIDE-CONTENU.md pour le modifier. */


/** Couche française : translittération (à valider avec le client), sens, glossaire. */
import type { FrLayer } from '../engine/types';

export const FR: FrLayer = {
  "funcs": {
    "mubtada": [
      "moubtada’",
      "le sujet de la phrase nominale",
      "Cherche le nom par lequel commence la phrase."
    ],
    "khabar": [
      "khabar",
      "l’attribut : ce qu’on dit du moubtada’",
      "Cherche le mot qui nous apprend quelque chose sur le moubtada’."
    ],
    "fiil": [
      "fi’l mâdî",
      "le verbe au passé",
      "Cherche le verbe d’une action déjà faite (au passé)."
    ],
    "fiilMudari": [
      "fi’l moudâri’",
      "le verbe au présent",
      "Cherche le verbe au présent : il commence par أ، ن، ي ou ت."
    ],
    "fiilAmr": [
      "fi’l amr",
      "le verbe à l’impératif",
      "Cherche le verbe qui donne un ordre."
    ],
    "fail": [
      "fâ’il",
      "le sujet : celui qui fait l’action",
      "Cherche le mot qui fait l’action."
    ],
    "maful": [
      "maf’oûl bihi",
      "le complément d’objet : ce qui subit l’action",
      "Cherche le mot qui subit l’action (ce qu’on écrit, lit, ouvre…)."
    ],
    "harfJarr": [
      "harf jarr",
      "la préposition",
      "Cherche la petite particule placée juste avant un nom."
    ],
    "majrur": [
      "ism majroûr",
      "le nom qui suit la préposition",
      "Cherche le nom placé juste après la préposition."
    ],
    "harfInna": [
      "harf nasb",
      "particule de la famille de inna",
      ""
    ],
    "ismInna": [
      "ism {N}",
      "le sujet de « {N} »",
      "Cherche le nom placé juste après « {N} »."
    ],
    "khabarInna": [
      "khabar {N}",
      "l’attribut de « {N} »",
      "Cherche le mot qui nous apprend quelque chose sur le sujet de « {N} »."
    ],
    "fiilNaqis": [
      "fi’l nâqis",
      "verbe incomplet (famille de kâna)",
      ""
    ],
    "ismKana": [
      "ism {N}",
      "le sujet de « {N} »",
      "Cherche le nom placé juste après « {N} »."
    ],
    "hal": [
      "hâl",
      "le complément d’état : comment était-il au moment de l’action ?",
      "Cherche le mot qui répond à la question « comment ? » (souriant, content, froid…)."
    ],
    "khabarKana": [
      "khabar {N}",
      "l’attribut de « {N} »",
      "Cherche le mot qui nous apprend quelque chose sur le sujet de « {N} »."
    ]
  },
  "states": {
    "raf": [
      "marfoû’",
      "raf’"
    ],
    "nasb": [
      "mansoûb",
      "nasb"
    ],
    "jarr": [
      "majroûr",
      "jarr"
    ]
  },
  "signs": {
    "damma": "la damma",
    "fatha": "la fatha",
    "kasra": "la kasra"
  },
  "bina": {
    "الفتح": "la fatha",
    "السكون": "le soukoûn",
    "الكسر": "la kasra",
    "الضم": "la damma"
  },
  "nat": {
    "ضمير منفصل": "pronom personnel",
    "اسم إشارة": "démonstratif"
  },
  "labs": {
    "حرف توكيد ونصب": "particule d’insistance (harf tawkîd wa nasb)",
    "حرف ترجٍّ ونصب": "particule d’espoir (harf tarajjî wa nasb)"
  },
  "tools": {
    "إن": "inna",
    "لعل": "la’alla",
    "كان": "kâna",
    "أصبح": "asbaha"
  },
  "marks": {
    "u": "damma",
    "a": "fatha",
    "i": "kasra",
    "sk": "soukoûn",
    "un": "tanwîn damm",
    "an": "tanwîn fath",
    "in": "tanwîn kasr"
  },
  "gloss": {
    "جاء": "est venu",
    "مبتسم": "souriant",
    "رجع": "est revenu",
    "مسرور": "content",
    "شرب": "a bu",
    "الطفل": "le petit enfant",
    "الحليب": "le lait",
    "بارد": "froid",
    "الطالب": "l’élève",
    "مجتهد": "travailleur",
    "الجو": "le temps",
    "جميل": "beau",
    "البيت": "la maison",
    "كبير": "grand(e)",
    "هو": "il / lui",
    "أنا": "je / moi",
    "هذا": "ceci (masc.)",
    "هذه": "ceci (fém.)",
    "طالب": "un élève",
    "بيت": "une maison",
    "مدرسة": "une école",
    "كتب": "a écrit",
    "الدرس": "la leçon",
    "قرأ": "a lu",
    "الولد": "l’enfant",
    "الكتاب": "le livre",
    "فتح": "a ouvert",
    "المعلم": "l’enseignant",
    "الباب": "la porte",
    "يكتب": "écrit",
    "يقرأ": "lit",
    "اقرأ": "lis !",
    "كتاب": "un livre",
    "إن": "certes",
    "لعل": "peut-être que",
    "كان": "était",
    "أصبح": "est devenu",
    "جلس": "s’est assis",
    "في": "dans",
    "ذهب": "est allé",
    "إلى": "vers, à",
    "المدرسة": "l’école",
    "اجلس": "assieds-toi !",
    "أنت": "toi (caché)"
  }
};
