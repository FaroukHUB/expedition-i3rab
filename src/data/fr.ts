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
    ],
    "naat": [
      "na’t",
      "l’adjectif : il décrit le nom juste avant et le suit",
      "Cherche le mot qui décrit le nom placé juste avant lui."
    ],
    "harfNasb": [
      "harf nasb",
      "particule qui rend le présent mansoûb",
      ""
    ],
    "harfJazm": [
      "harf jazm",
      "particule qui rend le présent majzoûm",
      ""
    ],
    "harfNafy": [
      "harf nafy",
      "particule de négation (ne… pas)",
      ""
    ],
    "fiilMudariNasb": [
      "fi’l moudâri’",
      "le verbe au présent (après une particule de nasb)",
      "Cherche le verbe au présent placé juste après la particule."
    ],
    "fiilMudariJazm": [
      "fi’l moudâri’",
      "le verbe au présent (après une particule de jazm)",
      "Cherche le verbe au présent placé juste après la particule."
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
    ],
    "jazm": [
      "majzoûm",
      "jazm"
    ]
  },
  "signs": {
    "damma": "la damma",
    "fatha": "la fatha",
    "kasra": "la kasra",
    "sukun": "le soukoûn",
    "alif": "l’alif",
    "waw": "le wâw",
    "ya": "le yâ’"
  },
  "bina": {
    "الفتح": "la fatha",
    "السكون": "le soukoûn",
    "الكسر": "la kasra",
    "الضم": "la damma"
  },
  "nat": {
    "ضمير منفصل": "pronom personnel",
    "اسم إشارة": "démonstratif",
    "اسم موصول": "pronom relatif"
  },
  "labs": {
    "حرف توكيد ونصب": "particule d’insistance (harf tawkîd wa nasb)",
    "حرف ترجٍّ ونصب": "particule d’espoir (harf tarajjî wa nasb)",
    "حرف نفي ونصب واستقبال": "particule qui nie le futur (lan) et rend le verbe mansoûb",
    "حرف نفي وجزم وقلب": "particule qui nie le passé (lam) et rend le verbe majzoûm",
    "حرف نفي": "particule de négation (lâ)"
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
    "in": "tanwîn kasr",
    "aa": "alif",
    "ww": "wâw",
    "yy": "yâ’"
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
    "أنت": "toi (caché)",
    "لن": "ne… pas (futur)",
    "يكذب": "ment",
    "المسلم": "le musulman",
    "لم": "ne… pas (passé)",
    "يحضر": "vient",
    "لا": "ne… pas",
    "يترك": "délaisse",
    "الصلاة": "la prière",
    "المجتهد": "travailleur",
    "مفيد": "utile",
    "الكبير": "grand(e)",
    "الذي": "celui qui",
    "نجح": "a réussi",
    "التي": "celle qui",
    "تقرأ": "lit (elle)",
    "معلمة": "une enseignante",
    "كافأ": "a récompensé",
    "الفائز|jamMudhakkar": "les gagnants",
    "المسلم|jamMudhakkar": "les musulmans",
    "صادق|jamMudhakkar": "sincères",
    "المعلمات": "les enseignantes",
    "مجتهدات": "travailleuses",
    "نظر": "a regardé",
    "العصفور|muthanna": "les deux moineaux",
    "الأولاد": "les enfants",
    "الحديقة": "le jardin",
    "الطالب|muthanna": "les deux élèves",
    "هي": "elle (cachée)"
  }
};
