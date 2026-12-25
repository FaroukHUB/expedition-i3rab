/* Fichier de données pédagogiques. Voir docs/GUIDE-CONTENU.md pour le modifier. */
import type { DeclensionTable, Func, FuncId, Mark, MarkId, StateId } from '../engine/types';

export const MARKS: Record<MarkId, Mark> = {
  "u": {
    "ch": "ُ",
    "ar": "ضمة",
    "vowel": "damma",
    "tanwin": false
  },
  "a": {
    "ch": "َ",
    "ar": "فتحة",
    "vowel": "fatha",
    "tanwin": false
  },
  "i": {
    "ch": "ِ",
    "ar": "كسرة",
    "vowel": "kasra",
    "tanwin": false
  },
  "sk": {
    "ch": "ْ",
    "ar": "سكون",
    "vowel": "sukun",
    "tanwin": false
  },
  "un": {
    "ch": "ٌ",
    "ar": "تنوين ضم",
    "vowel": "damma",
    "tanwin": true
  },
  "an": {
    "ch": "ً",
    "ar": "تنوين فتح",
    "vowel": "fatha",
    "tanwin": true
  },
  "in": {
    "ch": "ٍ",
    "ar": "تنوين كسر",
    "vowel": "kasra",
    "tanwin": true
  }
};

export const MARK_ORDER: MarkId[] = ["u","a","i","sk","un","an","in"];

export const STATES: Record<StateId, { ar: string; sign: string; mahall: string }> = {
  "raf": {
    "ar": "مرفوع",
    "sign": "رفعه",
    "mahall": "رفع"
  },
  "nasb": {
    "ar": "منصوب",
    "sign": "نصبه",
    "mahall": "نصب"
  },
  "jarr": {
    "ar": "مجرور",
    "sign": "جره",
    "mahall": "جر"
  }
};

export const SIGN_NAMES = {
  "damma": "الضمة",
  "fatha": "الفتحة",
  "kasra": "الكسرة"
} as const;

/** Classes de déclinaison. Ajouter ici المثنى، جمع المذكر السالم… avec leurs marques (voir le guide). */
export const DECLENSIONS: DeclensionTable = {
  "mufrad": {
    "ar": "الاسم المفرد",
    "sign": {
      "raf": "damma",
      "nasb": "fatha",
      "jarr": "kasra"
    }
  },
  "mudari": {
    "ar": "الفعل المضارع الصحيح الآخر",
    "sign": {
      "raf": "damma",
      "nasb": "fatha"
    }
  }
};

export const FUNCS: Record<FuncId, Func> = {
  "mubtada": {
    "ar": "مبتدأ",
    "def": "المبتدأ",
    "state": "raf",
    "seek": "ابحث عن الاسم الذي بدأنا به الكلام."
  },
  "khabar": {
    "ar": "خبر",
    "def": "الخبر",
    "state": "raf",
    "seek": "ابحث عن الكلمة التي تخبرنا عن المبتدأ."
  },
  "fiil": {
    "ar": "فعل ماضٍ",
    "mabni": "الفتح",
    "verb": true,
    "seek": "ابحث عن الفعل الذي حدث في الزمن الماضي."
  },
  "fiilMudari": {
    "ar": "فعل مضارع",
    "def": "الفعل المضارع",
    "state": "raf",
    "verb": true,
    "decl": "mudari",
    "seek": "ابحث عن الفعل الذي يحدث الآن، ويبدأ بحرف من «أنيت»."
  },
  "fiilAmr": {
    "ar": "فعل أمر",
    "mabni": "السكون",
    "verb": true,
    "seek": "ابحث عن الفعل الذي نطلب به شيئًا."
  },
  "fail": {
    "ar": "فاعل",
    "def": "الفاعل",
    "state": "raf",
    "seek": "ابحث عن الكلمة التي قامت بالفعل."
  },
  "maful": {
    "ar": "مفعول به",
    "def": "المفعول به",
    "state": "nasb",
    "seek": "ابحث عن الكلمة التي وقع عليها الفعل."
  },
  "harfJarr": {
    "ar": "حرف جر",
    "mabni": "السكون",
    "seek": "ابحث عن الحرف الذي يأتي قبل الاسم المجرور."
  },
  "majrur": {
    "ar": "اسم مجرور",
    "def": "الاسم المجرور",
    "state": "jarr",
    "seek": "ابحث عن الاسم الذي يأتي بعد حرف الجر."
  },
  "harfInna": {
    "ar": "حرف توكيد ونصب",
    "mabni": "الفتح",
    "given": true
  },
  "ismInna": {
    "ar": "اسم {N}",
    "def": "اسم {N}",
    "state": "nasb",
    "seek": "ابحث عن الاسم الذي يأتي بعد «{N}» مباشرة."
  },
  "khabarInna": {
    "ar": "خبر {N}",
    "def": "خبر {N}",
    "state": "raf",
    "seek": "ابحث عن الكلمة التي تخبرنا عن اسم {N}."
  },
  "fiilNaqis": {
    "ar": "فعل ماضٍ ناقص",
    "mabni": "الفتح",
    "given": true,
    "verb": true
  },
  "ismKana": {
    "ar": "اسم {N}",
    "def": "اسم {N}",
    "state": "raf",
    "seek": "ابحث عن الاسم الذي يأتي بعد «{N}»."
  },
  "khabarKana": {
    "ar": "خبر {N}",
    "def": "خبر {N}",
    "state": "nasb",
    "seek": "ابحث عن الكلمة التي تخبرنا عن اسم {N}."
  },
  "hal": {
    "ar": "حال",
    "def": "الحال",
    "state": "nasb",
    "seek": "ابحث عن الكلمة التي تبيّن هيئة صاحبها حين وقع الفعل: كيف كان؟"
  }
};
