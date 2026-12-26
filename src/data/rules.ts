/* Fichier de données pédagogiques. Voir docs/GUIDE-CONTENU.md pour le modifier. */
import type { Rule } from '../engine/types';

export const RULES: Record<string, Rule> = {
  "r-ibtida": {
    "ar": "المبتدأ والخبر مرفوعان",
    "fr": "Le moubtada’ et le khabar sont marfoû’.",
    "src": "الآجرومية — باب المبتدأ والخبر"
  },
  "r-damir": {
    "ar": "الضمائر مبنية، فإذا كان الضمير مبتدأ قلنا: في محل رفع",
    "fr": "Les pronoms sont mabnî (invariables) : quand un pronom est moubtada’, on dit qu’il est « fî mahall raf’ » (en position de raf’).",
    "src": "قاعدة عامة — المبني من الأسماء"
  },
  "r-ishara": {
    "ar": "أسماء الإشارة (هذا، هذه، هؤلاء) مبنية",
    "fr": "Les démonstratifs هذا، هذه، هؤلاء sont mabnî (هذان / هاتان se déclinent : niveau futur).",
    "src": "قاعدة عامة — المبني من الأسماء"
  },
  "r-fail": {
    "ar": "الفاعل مرفوع",
    "fr": "Le fâ’il est marfoû’.",
    "src": "الآجرومية — باب الفاعل"
  },
  "r-mustatir": {
    "ar": "فاعل فعل الأمر ضمير مستتر وجوبًا تقديره «أنت»",
    "fr": "Le sujet de l’impératif est un pronom caché obligatoire : « anta » (toi).",
    "src": "قاعدة عامة — الضمير المستتر"
  },
  "r-maful": {
    "ar": "المفعول به منصوب",
    "fr": "Le maf’oûl bihi est mansoûb.",
    "src": "الآجرومية — باب المفعول به"
  },
  "r-inna": {
    "ar": "إنّ وأخواتها تنصب الاسم وترفع الخبر",
    "fr": "Inna et ses sœurs rendent leur ism mansoûb et laissent leur khabar marfoû’.",
    "src": "الآجرومية — باب العوامل الداخلة على المبتدأ والخبر"
  },
  "r-kana": {
    "ar": "كان وأخواتها ترفع الاسم وتنصب الخبر",
    "fr": "Kâna et ses sœurs laissent leur ism marfoû’ et rendent leur khabar mansoûb.",
    "src": "الآجرومية — باب العوامل الداخلة على المبتدأ والخبر"
  },
  "r-jarr": {
    "ar": "الاسم الذي يأتي بعد حرف الجر مجرور",
    "fr": "Le nom placé après une préposition est majroûr.",
    "src": "الآجرومية — باب المخفوضات (الخفض = الجر)"
  },
  "r-madi": {
    "ar": "الفعل الماضي مبني على الفتح",
    "fr": "Le verbe au passé (mâdî) est mabnî sur la fatha.",
    "src": "الآجرومية — باب الأفعال"
  },
  "r-mudari": {
    "ar": "الفعل المضارع مرفوع إذا لم يسبقه ناصب ولا جازم",
    "fr": "Le verbe au présent (moudâri’) est marfoû’ quand rien ne le précède pour le rendre mansoûb ou majzoûm.",
    "src": "الآجرومية — باب الأفعال"
  },
  "r-amr": {
    "ar": "فعل الأمر مبني على السكون",
    "fr": "L’impératif (amr) est mabnî sur le soukoûn (verbe régulier).",
    "src": "الآجرومية — باب الأفعال"
  },
  "r-huruf": {
    "ar": "الحروف كلها مبنية لا تتغير",
    "fr": "Les particules (hourouf) sont toutes mabnî : elles ne changent jamais.",
    "src": "قاعدة عامة في النحو"
  },
  "r-mufrad": {
    "ar": "الاسم المفرد يُرفع بالضمة ويُنصب بالفتحة ويُجرّ بالكسرة",
    "fr": "Nom singulier : damma au raf’, fatha au nasb, kasra au jarr.",
    "src": "الآجرومية — باب معرفة علامات الإعراب"
  },
  "r-hal": {
    "ar": "الحال اسم منصوب يبيّن هيئة صاحبه، ويكون نكرةً، ويأتي بعد تمام الكلام، وصاحبه معرفة",
    "fr": "Le hâl est un nom mansoûb qui dit dans quel état était quelqu’un au moment de l’action. Il est indéfini, vient une fois la phrase complète, et la personne (ou la chose) qu’il décrit est définie.",
    "src": "الآجرومية — باب الحال ؛ التحفة السنية ؛ النحو الواضح (المرحلة الثانوية)"
  },
  "r-tanwin": {
    "ar": "الاسم النكرة (بلا «ال») يأخذ التنوين، والفعل لا ينوَّن",
    "fr": "Le nom indéfini (sans « al- ») prend le tanwîn ; le verbe, jamais.",
    "src": "قاعدة عامة"
  },
  "r-lan": {
    "ar": "«لن» حرف نفي ونصب واستقبال: تنصب الفعل المضارع، وعلامة نصبه الفتحة",
    "fr": "« لن » nie le futur et rend le verbe au présent mansoûb : sa marque est la fatha.",
    "src": "الآجرومية — باب نواصب الفعل"
  },
  "r-lam": {
    "ar": "«لم» حرف نفي وجزم وقلب: تجزم الفعل المضارع، وعلامة جزمه السكون",
    "fr": "« لم » nie le passé et rend le verbe au présent majzoûm : sa marque est le soukoûn.",
    "src": "الآجرومية — باب جوازم الفعل"
  },
  "r-la": {
    "ar": "«لا» النافية لا تعمل في الفعل المضارع، فيبقى مرفوعًا",
    "fr": "« لا » (négation) ne change rien au verbe au présent : il reste marfoû’, avec la damma.",
    "src": "الآجرومية — باب الأفعال: المضارع مرفوع أبدًا حتى يدخل عليه ناصب أو جازم"
  },
  "r-naat": {
    "ar": "النعت تابع للمنعوت في رفعه ونصبه وخفضه، وتعريفه وتنكيره",
    "fr": "Le na’t (l’adjectif) suit le nom qu’il décrit : même état (raf’, nasb ou jarr), et avec « al- » seulement si ce nom a « al- ».",
    "src": "الآجرومية — باب النعت"
  },
  "r-mawsul": {
    "ar": "الاسم الموصول (الذي، التي) مبني، وبعده جملة تسمى صلة الموصول لا محل لها من الإعراب",
    "fr": "Les pronoms relatifs الذي (celui qui) et التي (celle qui) sont mabnî. La petite phrase qui les suit s’appelle la « sila » : elle n’a pas d’i’rab propre.",
    "src": "النحو الواضح — الأسماء الموصولة"
  },
  "r-mustatir-jawaz": {
    "ar": "قد يكون الفاعل ضميرًا مستترًا جوازًا تقديره «هو» أو «هي»",
    "fr": "Le fâ’il peut être un pronom caché, sous-entendu « houwa » (lui) ou « hiya » (elle).",
    "src": "التحفة السنية — باب الفاعل"
  },
  "r-muthanna": {
    "ar": "المثنى يُرفع بالألف، ويُنصب ويُجرّ بالياء",
    "fr": "Le duel (deux) prend l’alif (ـانِ) au raf’, et le yâ’ (ـَيْنِ) au nasb et au jarr.",
    "src": "الآجرومية — باب علامات الإعراب"
  },
  "r-jam-mudh": {
    "ar": "جمع المذكر السالم يُرفع بالواو، ويُنصب ويُجرّ بالياء",
    "fr": "Le pluriel masculin régulier prend le wâw (ـونَ) au raf’, et le yâ’ (ـِينَ) au nasb et au jarr.",
    "src": "الآجرومية — باب علامات الإعراب"
  },
  "r-jam-muan": {
    "ar": "جمع المؤنث السالم يُرفع بالضمة، ويُنصب ويُجرّ بالكسرة",
    "fr": "Le pluriel féminin régulier (ـات) prend la damma au raf’, et la kasra au nasb comme au jarr.",
    "src": "الآجرومية — باب علامات الإعراب"
  },
  "r-taksir": {
    "ar": "جمع التكسير يُعرب مثل الاسم المفرد: بالضمة والفتحة والكسرة",
    "fr": "Le pluriel irrégulier (الأولاد…) se comporte comme un nom singulier : damma, fatha, kasra.",
    "src": "الآجرومية — باب علامات الإعراب"
  }
};
