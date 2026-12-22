/* Fichier de données pédagogiques. Voir docs/GUIDE-CONTENU.md pour le modifier. */
import type { Chapter, Grade } from '../engine/types';

export const CHAPTERS: Chapter[] = [
  {
    "id": "nominal",
    "ar": "جزيرة الأسماء الظاهرة",
    "fr": "Phrases nominales (nom apparent)"
  },
  {
    "id": "damir",
    "ar": "خليج الضمائر والإشارة",
    "fr": "Nominales avec pronom ou démonstratif"
  },
  {
    "id": "verbal",
    "ar": "مرفأ الفعل الماضي",
    "fr": "Verbales au passé"
  },
  {
    "id": "mudari",
    "ar": "مضيق المضارع والأمر",
    "fr": "Verbales au présent et à l’impératif"
  },
  {
    "id": "inna",
    "ar": "سماء إنّ وأخواتها",
    "fr": "Phrases avec إنّ et ses sœurs"
  },
  {
    "id": "kana",
    "ar": "سماء كان وأخواتها",
    "fr": "Phrases avec كان et ses sœurs"
  },
  {
    "id": "jarr",
    "ar": "بحر حروف الجر",
    "fr": "Phrases avec حرف جر"
  }
];

export const FUTURE_ZONES = [
  {
    "ar": "الأسماء الموصولة",
    "fr": "Pronoms relatifs (الذي، التي) — صلة et sujet caché"
  },
  {
    "ar": "النعت",
    "fr": "L’adjectif (تابع) — la barque qui suit son bateau"
  },
  {
    "ar": "المثنى والجمع",
    "fr": "Duel et pluriels (هذان، هاتان…)"
  },
  {
    "ar": "الجوازم والنواصب",
    "fr": "لم، لن، أن : le sukūn de jazm"
  }
];

/** Grades (noms provisoires, à valider avec le client). */
export const GRADES: Grade[] = [
  {
    "id": "matelot",
    "ar": "بَحَّار",
    "fr": "Matelot",
    "skill": "island",
    "need": 5,
    "how": "خمس جزر صحيحة من أول مرة",
    "howFr": "5 bonnes îles du premier coup"
  },
  {
    "id": "navigateur",
    "ar": "مَلَّاح",
    "fr": "Navigateur",
    "skill": "cards",
    "need": 5,
    "how": "خمس جمل بطاقاتها كلها صحيحة",
    "howFr": "5 phrases avec toutes les cartes justes"
  },
  {
    "id": "lieutenant",
    "ar": "مُلَازِم",
    "fr": "Lieutenant",
    "skill": "units",
    "need": 5,
    "how": "خمس رميات صحيحة للوحدات",
    "howFr": "5 missions où les unités tirent juste"
  },
  {
    "id": "capitaine",
    "ar": "قُبْطَان",
    "fr": "Capitaine",
    "skill": "irab",
    "need": 5,
    "how": "خمسة إعرابات كاملة بلا خطأ",
    "howFr": "5 i’rab complets sans erreur"
  }
];

/** Points du mode compétitif, par étape réussie du premier coup. */
export const POINTS = {
  "island": 1,
  "cards": 2,
  "units": 2,
  "harakat": 2,
  "justify": 3
} as const;
