/* Fichier de données pédagogiques. Voir docs/GUIDE-CONTENU.md pour le modifier. */
import type { Unit } from '../engine/types';

/** Capitaines, équipages et canons. Voir le guide pour ajouter une unité. */
export const UNITS: Unit[] = [
  {
    "id": "inna",
    "kind": "air",
    "ar": "إنّ وأخواتها",
    "fr": "Inna et ses sœurs",
    "target": "ismInna",
    "gov": "harfInna",
    "effect": "nasb",
    "rule": "r-inna",
    "captain": "القائد إنّ",
    "coat": "#c2410c",
    "canon": "الاسم",
    "crew": [
      "إنّ",
      "أنّ",
      "كأنّ",
      "لكنّ",
      "ليت",
      "لعلّ"
    ],
    "mission": "تنصب المبتدأ فيصير اسمَها",
    "missionFr": "Met le mubtada au naṣb : il devient son ism."
  },
  {
    "id": "kana",
    "kind": "air",
    "ar": "كان وأخواتها",
    "fr": "Kāna et ses sœurs",
    "target": "khabarKana",
    "gov": "fiilNaqis",
    "effect": "nasb",
    "rule": "r-kana",
    "captain": "القائد كان",
    "coat": "#b45309",
    "canon": "الخبر",
    "crew": [
      "كان",
      "أصبح",
      "أمسى",
      "أضحى",
      "ظلّ",
      "بات",
      "صار",
      "ليس"
    ],
    "mission": "تنصب الخبر فيصير خبرَها",
    "missionFr": "Met le khabar au naṣb : il devient son khabar."
  },
  {
    "id": "maful",
    "kind": "air",
    "ar": "المفعول به",
    "fr": "Le complément d’objet",
    "target": "maful",
    "effect": "nasb",
    "rule": "r-maful",
    "captain": "قائد المفعول به",
    "coat": "#1d4ed8",
    "canon": "المفعول به",
    "crew": [],
    "mission": "تبحث عن الكلمة التي وقع عليها الفعل",
    "missionFr": "Repère le mot qui reçoit l’action (manṣūb)."
  },
  {
    "id": "jarr",
    "kind": "sea",
    "ar": "حروف الجر",
    "fr": "Les prépositions",
    "target": "majrur",
    "gov": "harfJarr",
    "effect": "jarr",
    "rule": "r-jarr",
    "captain": "قائد حروف الجر",
    "coat": "#1e3a8a",
    "canon": "بعده",
    "crew": [
      "من",
      "إلى",
      "عن",
      "على",
      "في",
      "الباء",
      "الكاف",
      "اللام"
    ],
    "mission": "تجرّ الاسم الذي بعدها",
    "missionFr": "Met au jarr le nom qui la suit."
  },
  {
    "id": "hal",
    "kind": "sea",
    "ar": "الحال",
    "fr": "Le complément d’état",
    "target": "hal",
    "effect": "nasb",
    "rule": "r-hal",
    "captain": "قائد الحال",
    "coat": "#0b7a75",
    "canon": "كيف؟",
    "crew": [],
    "mission": "تبحث عن الكلمة التي تبيّن الهيئة",
    "missionFr": "Repère le mot qui dit « comment » était quelqu’un pendant l’action (mansoûb)."
  },
  {
    "id": "lan",
    "kind": "air",
    "ar": "لن وأخواتها",
    "fr": "Lan et ses sœurs",
    "target": "fiilMudariNasb",
    "gov": "harfNasb",
    "effect": "nasb",
    "rule": "r-lan",
    "captain": "القائد لن",
    "coat": "#7c3aed",
    "canon": "الفعل",
    "crew": [
      "لن",
      "أن",
      "كي"
    ],
    "mission": "تنصب الفعل المضارع الذي بعدها",
    "missionFr": "Met au nasb le verbe au présent qui la suit."
  },
  {
    "id": "lam",
    "kind": "air",
    "ar": "لم وأخواتها",
    "fr": "Lam et ses sœurs",
    "target": "fiilMudariJazm",
    "gov": "harfJazm",
    "effect": "jazm",
    "rule": "r-lam",
    "captain": "القائد لم",
    "coat": "#4338ca",
    "canon": "الفعل",
    "crew": [
      "لم",
      "لمّا",
      "لا الناهية"
    ],
    "mission": "تجزم الفعل المضارع الذي بعدها",
    "missionFr": "Met au jazm le verbe au présent qui la suit (soukoûn)."
  }
];
