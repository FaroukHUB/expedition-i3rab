/* Fichier de données pédagogiques. Voir docs/GUIDE-CONTENU.md pour le modifier. */
import type { Sentence } from '../engine/types';

/** Missions, dans l'ordre de la carte. Chaque phrase doit être validée par un enseignant (statut « à valider » par défaut). */
export const SENTENCES: Sentence[] = [
  {
    "id": "v1", "chapter": "verbal", "structure": "verbal", "fr": "L’élève a écrit la leçon.", "distractor": "mubtada", "rules": ["r-madi", "r-fail", "r-maful", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "كَتَبَ", "f": "fiil"},
      {"id": "w2", "t": "الطَّالِب", "f": "fail", "def": true},
      {"id": "w3", "t": "الدَّرْس", "f": "maful", "def": true}
    ]
  },
  {
    "id": "v2", "chapter": "verbal", "structure": "verbal", "fr": "L’enfant a lu le livre.", "distractor": "fiilMudari", "rules": ["r-madi", "r-fail", "r-maful", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "قَرَأَ", "f": "fiil"},
      {"id": "w2", "t": "الْوَلَد", "f": "fail", "def": true},
      {"id": "w3", "t": "الْكِتَاب", "f": "maful", "def": true}
    ]
  },
  {
    "id": "v3", "chapter": "verbal", "structure": "verbal", "fr": "L’enseignant a ouvert la porte.", "distractor": "mubtada", "rules": ["r-madi", "r-fail", "r-maful", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "فَتَحَ", "f": "fiil"},
      {"id": "w2", "t": "الْمُعَلِّم", "f": "fail", "def": true},
      {"id": "w3", "t": "الْبَاب", "f": "maful", "def": true}
    ]
  },
  {
    "id": "m1", "chapter": "mudari", "structure": "verbal", "fr": "L’élève écrit la leçon.", "distractor": "fiil", "rules": ["r-mudari", "r-fail", "r-maful", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "يَكْتُب", "f": "fiilMudari"},
      {"id": "w2", "t": "الطَّالِب", "f": "fail", "def": true},
      {"id": "w3", "t": "الدَّرْس", "f": "maful", "def": true}
    ]
  },
  {
    "id": "m2", "chapter": "mudari", "structure": "verbal", "fr": "L’enfant lit le livre.", "distractor": "fiilAmr", "rules": ["r-mudari", "r-fail", "r-maful", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "يَقْرَأ", "f": "fiilMudari"},
      {"id": "w2", "t": "الْوَلَد", "f": "fail", "def": true},
      {"id": "w3", "t": "الْكِتَاب", "f": "maful", "def": true}
    ]
  },
  {
    "id": "a1", "chapter": "mudari", "structure": "verbal", "fr": "Lis un livre !", "distractor": "fiilMudari", "rules": ["r-amr", "r-mustatir", "r-maful", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "اِقْرَأْ", "f": "fiilAmr"},
      {"id": "g1", "t": "أَنْتَ", "f": "fail", "ghost": true},
      {"id": "w2", "t": "كِتَاب", "f": "maful", "def": false}
    ]
  },
  {
    "id": "n1", "chapter": "nominal", "structure": "nominal", "fr": "L’élève est travailleur.", "distractor": "fiil", "rules": ["r-ibtida", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "الطَّالِب", "f": "mubtada", "def": true},
      {"id": "w2", "t": "مُجْتَهِد", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "n2", "chapter": "nominal", "structure": "nominal", "fr": "Le temps est beau.", "distractor": "fail", "rules": ["r-ibtida", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "الْجَوّ", "f": "mubtada", "def": true},
      {"id": "w2", "t": "جَمِيل", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "n3", "chapter": "nominal", "structure": "nominal", "fr": "La maison est grande.", "distractor": "maful", "rules": ["r-ibtida", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "الْبَيْت", "f": "mubtada", "def": true},
      {"id": "w2", "t": "كَبِير", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "l1", "chapter": "jazm", "structure": "verbal", "fr": "Le musulman ne mentira pas.", "distractor": "maful", "rules": ["r-lan", "r-huruf", "r-fail"],
    "w": [
      {"id": "w1", "t": "لَنْ", "f": "harfNasb", "lab": "حرف نفي ونصب واستقبال"},
      {"id": "w2", "t": "يَكْذِب", "f": "fiilMudariNasb"},
      {"id": "w3", "t": "الْمُسْلِم", "f": "fail", "def": true}
    ]
  },
  {
    "id": "l2", "chapter": "jazm", "structure": "verbal", "fr": "Aucun élève n’est venu.", "distractor": "mubtada", "rules": ["r-lam", "r-huruf", "r-fail", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "لَمْ", "f": "harfJazm", "lab": "حرف نفي وجزم وقلب"},
      {"id": "w2", "t": "يَحْضُر", "f": "fiilMudariJazm"},
      {"id": "w3", "t": "طَالِب", "f": "fail", "def": false}
    ]
  },
  {
    "id": "l3", "chapter": "jazm", "structure": "verbal", "fr": "Le musulman ne ment pas.", "distractor": "maful", "rules": ["r-la", "r-mudari", "r-huruf", "r-fail"],
    "w": [
      {"id": "w1", "t": "لَا", "f": "harfNafy", "lab": "حرف نفي"},
      {"id": "w2", "t": "يَكْذِب", "f": "fiilMudari"},
      {"id": "w3", "t": "الْمُسْلِم", "f": "fail", "def": true}
    ]
  },
  {
    "id": "l4", "chapter": "jazm", "structure": "verbal", "fr": "L’enfant ne délaissera pas la prière.", "distractor": "mubtada", "rules": ["r-lan", "r-huruf", "r-fail", "r-maful"],
    "w": [
      {"id": "w1", "t": "لَنْ", "f": "harfNasb", "lab": "حرف نفي ونصب واستقبال"},
      {"id": "w2", "t": "يَتْرُك", "f": "fiilMudariNasb"},
      {"id": "w3", "t": "الْوَلَد", "f": "fail", "def": true},
      {"id": "w4", "t": "الصَّلَاة", "f": "maful", "def": true}
    ]
  },
  {
    "id": "k1", "chapter": "kana", "structure": "nominal", "nasikh": "kana", "ambiguous": true, "fr": "Le temps était beau.", "distractor": "khabar", "rules": ["r-kana", "r-madi", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w0", "t": "كَانَ", "f": "fiilNaqis"},
      {"id": "w1", "t": "الْجَوّ", "f": "ismKana", "def": true},
      {"id": "w2", "t": "جَمِيل", "f": "khabarKana", "def": false}
    ]
  },
  {
    "id": "k2", "chapter": "kana", "structure": "nominal", "nasikh": "kana", "ambiguous": true, "fr": "L’enfant était travailleur.", "distractor": "mubtada", "rules": ["r-kana", "r-madi", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w0", "t": "كَانَ", "f": "fiilNaqis"},
      {"id": "w1", "t": "الْوَلَد", "f": "ismKana", "def": true},
      {"id": "w2", "t": "مُجْتَهِد", "f": "khabarKana", "def": false}
    ]
  },
  {
    "id": "k3", "chapter": "kana", "structure": "nominal", "nasikh": "kana", "ambiguous": true, "fr": "Le temps est devenu beau (au matin).", "distractor": "khabar", "rules": ["r-kana", "r-madi", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w0", "t": "أَصْبَحَ", "f": "fiilNaqis"},
      {"id": "w1", "t": "الْجَوّ", "f": "ismKana", "def": true},
      {"id": "w2", "t": "جَمِيل", "f": "khabarKana", "def": false}
    ]
  },
  {
    "id": "i1", "chapter": "inna", "structure": "nominal", "nasikh": "inna", "fr": "Certes, l’élève est travailleur.", "distractor": "mubtada", "rules": ["r-inna", "r-huruf", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w0", "t": "إِنَّ", "f": "harfInna"},
      {"id": "w1", "t": "الطَّالِب", "f": "ismInna", "def": true},
      {"id": "w2", "t": "مُجْتَهِد", "f": "khabarInna", "def": false}
    ]
  },
  {
    "id": "i2", "chapter": "inna", "structure": "nominal", "nasikh": "inna", "fr": "Certes, la maison est grande.", "distractor": "khabar", "rules": ["r-inna", "r-huruf", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w0", "t": "إِنَّ", "f": "harfInna"},
      {"id": "w1", "t": "الْبَيْت", "f": "ismInna", "def": true},
      {"id": "w2", "t": "كَبِير", "f": "khabarInna", "def": false}
    ]
  },
  {
    "id": "i3", "chapter": "inna", "structure": "nominal", "nasikh": "inna", "fr": "Peut-être que le temps sera beau.", "distractor": "mubtada", "rules": ["r-inna", "r-huruf", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w0", "t": "لَعَلَّ", "f": "harfInna", "lab": "حرف ترجٍّ ونصب"},
      {"id": "w1", "t": "الْجَوّ", "f": "ismInna", "def": true},
      {"id": "w2", "t": "جَمِيل", "f": "khabarInna", "def": false}
    ]
  },
  {
    "id": "j1", "chapter": "jarr", "structure": "verbal", "fr": "L’élève s’est assis dans la maison.", "distractor": "maful", "rules": ["r-madi", "r-fail", "r-huruf", "r-jarr", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "جَلَسَ", "f": "fiil"},
      {"id": "w2", "t": "الطَّالِب", "f": "fail", "def": true},
      {"id": "w3", "t": "فِي", "f": "harfJarr"},
      {"id": "w4", "t": "الْبَيْت", "f": "majrur", "def": true, "gov": "w3"}
    ]
  },
  {
    "id": "j2", "chapter": "jarr", "structure": "verbal", "fr": "L’enfant est allé à l’école.", "distractor": "maful", "rules": ["r-madi", "r-fail", "r-huruf", "r-jarr", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "ذَهَبَ", "f": "fiil"},
      {"id": "w2", "t": "الْوَلَد", "f": "fail", "def": true},
      {"id": "w3", "t": "إِلَى", "f": "harfJarr"},
      {"id": "w4", "t": "الْمَدْرَسَة", "f": "majrur", "def": true, "gov": "w3"}
    ]
  },
  {
    "id": "a2", "chapter": "jarr", "structure": "verbal", "fr": "Assieds-toi dans la maison !", "distractor": "fiil", "rules": ["r-amr", "r-mustatir", "r-huruf", "r-jarr", "r-mufrad"],
    "w": [
      {"id": "w1", "t": "اِجْلِسْ", "f": "fiilAmr"},
      {"id": "g1", "t": "أَنْتَ", "f": "fail", "ghost": true},
      {"id": "w3", "t": "فِي", "f": "harfJarr"},
      {"id": "w4", "t": "الْبَيْت", "f": "majrur", "def": true, "gov": "w3"}
    ]
  },
  {
    "id": "t1", "chapter": "naat", "structure": "verbal", "fr": "L’élève travailleur est venu.", "distractor": "khabar", "rules": ["r-madi", "r-fail", "r-naat"],
    "w": [
      {"id": "w1", "t": "جَاءَ", "f": "fiil"},
      {"id": "w2", "t": "الطَّالِب", "f": "fail", "def": true},
      {"id": "w3", "t": "الْمُجْتَهِد", "f": "naat", "def": true, "of": "w2", "st": "raf"}
    ]
  },
  {
    "id": "t2", "chapter": "naat", "structure": "verbal", "fr": "L’enfant a lu un livre utile.", "distractor": "hal", "rules": ["r-madi", "r-fail", "r-maful", "r-naat", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "قَرَأَ", "f": "fiil"},
      {"id": "w2", "t": "الْوَلَد", "f": "fail", "def": true},
      {"id": "w3", "t": "كِتَاب", "f": "maful", "def": false},
      {"id": "w4", "t": "مُفِيد", "f": "naat", "def": false, "of": "w3", "st": "nasb"}
    ]
  },
  {
    "id": "t3", "chapter": "naat", "structure": "verbal", "fr": "L’enfant s’est assis dans la grande maison.", "distractor": "khabar", "rules": ["r-madi", "r-fail", "r-huruf", "r-jarr", "r-naat"],
    "w": [
      {"id": "w1", "t": "جَلَسَ", "f": "fiil"},
      {"id": "w2", "t": "الْوَلَد", "f": "fail", "def": true},
      {"id": "w3", "t": "فِي", "f": "harfJarr"},
      {"id": "w4", "t": "الْبَيْت", "f": "majrur", "def": true, "gov": "w3"},
      {"id": "w5", "t": "الْكَبِير", "f": "naat", "def": true, "of": "w4", "st": "jarr"}
    ]
  },
  {
    "id": "p1", "chapter": "damir", "structure": "nominal", "fr": "Il est travailleur.", "distractor": "fail", "rules": ["r-ibtida", "r-damir", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "هُوَ", "f": "mubtada", "nat": "ضمير منفصل", "mabni": "الفتح"},
      {"id": "w2", "t": "مُجْتَهِد", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "p2", "chapter": "damir", "structure": "nominal", "fr": "Je suis élève.", "distractor": "fiil", "rules": ["r-ibtida", "r-damir", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "أَنَا", "f": "mubtada", "nat": "ضمير منفصل", "mabni": "السكون"},
      {"id": "w2", "t": "طَالِب", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "p3", "chapter": "damir", "structure": "nominal", "fr": "Ceci est une maison.", "distractor": "maful", "rules": ["r-ibtida", "r-ishara", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "هَذَا", "f": "mubtada", "nat": "اسم إشارة", "mabni": "السكون"},
      {"id": "w2", "t": "بَيْت", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "p4", "chapter": "damir", "structure": "nominal", "fr": "Ceci est une école.", "distractor": "fail", "rules": ["r-ibtida", "r-ishara", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "هَذِهِ", "f": "mubtada", "nat": "اسم إشارة", "mabni": "الكسر"},
      {"id": "w2", "t": "مَدْرَسَة", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "r1", "chapter": "mawsul", "structure": "nominal", "fr": "Celui qui a réussi est travailleur.", "distractor": "maful", "rules": ["r-mawsul", "r-madi", "r-mustatir-jawaz", "r-ibtida", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "الَّذِي", "f": "mubtada", "nat": "اسم موصول", "mabni": "السكون"},
      {"id": "w2", "t": "نَجَحَ", "f": "fiil"},
      {"id": "g1", "t": "هُوَ", "f": "fail", "ghost": true, "jawaz": true},
      {"id": "w3", "t": "مُجْتَهِد", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "r2", "chapter": "mawsul", "structure": "nominal", "fr": "Celle qui lit est une enseignante.", "distractor": "maful", "rules": ["r-mawsul", "r-mudari", "r-mustatir-jawaz", "r-ibtida", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "الَّتِي", "f": "mubtada", "nat": "اسم موصول", "mabni": "السكون"},
      {"id": "w2", "t": "تَقْرَأ", "f": "fiilMudari"},
      {"id": "g1", "t": "هِيَ", "f": "fail", "ghost": true, "jawaz": true},
      {"id": "w3", "t": "مُعَلِّمَة", "f": "khabar", "def": false}
    ]
  },
  {
    "id": "r3", "chapter": "mawsul", "structure": "nominal", "fr": "C’est celui qui a écrit la leçon.", "distractor": "hal", "rules": ["r-ishara", "r-mawsul", "r-madi", "r-mustatir-jawaz", "r-maful"],
    "w": [
      {"id": "w1", "t": "هَذَا", "f": "mubtada", "nat": "اسم إشارة", "mabni": "السكون"},
      {"id": "w2", "t": "الَّذِي", "f": "khabar", "nat": "اسم موصول", "mabni": "السكون"},
      {"id": "w3", "t": "كَتَبَ", "f": "fiil"},
      {"id": "g1", "t": "هُوَ", "f": "fail", "ghost": true, "jawaz": true},
      {"id": "w4", "t": "الدَّرْس", "f": "maful", "def": true}
    ]
  },
  {
    "id": "d1", "chapter": "muthanna", "structure": "verbal", "fr": "Les deux élèves sont venus.", "distractor": "maful", "rules": ["r-madi", "r-fail", "r-muthanna"],
    "w": [
      {"id": "w1", "t": "جَاءَ", "f": "fiil"},
      {"id": "w2", "t": "الطَّالِب", "f": "fail", "def": true, "decl": "muthanna"}
    ]
  },
  {
    "id": "d2", "chapter": "muthanna", "structure": "verbal", "fr": "L’enseignant a récompensé les gagnants.", "distractor": "mubtada", "rules": ["r-madi", "r-fail", "r-maful", "r-jam-mudh"],
    "w": [
      {"id": "w1", "t": "كَافَأَ", "f": "fiil"},
      {"id": "w2", "t": "الْمُعَلِّم", "f": "fail", "def": true},
      {"id": "w3", "t": "الْفَائِز", "f": "maful", "def": true, "decl": "jamMudhakkar"}
    ]
  },
  {
    "id": "d3", "chapter": "muthanna", "structure": "nominal", "fr": "Les musulmans sont sincères.", "distractor": "fail", "rules": ["r-ibtida", "r-jam-mudh"],
    "w": [
      {"id": "w1", "t": "الْمُسْلِم", "f": "mubtada", "def": true, "decl": "jamMudhakkar"},
      {"id": "w2", "t": "صَادِق", "f": "khabar", "def": false, "decl": "jamMudhakkar"}
    ]
  },
  {
    "id": "d4", "chapter": "muthanna", "structure": "nominal", "nasikh": "inna", "fr": "Les enseignantes sont vraiment travailleuses.", "distractor": "maful", "rules": ["r-inna", "r-jam-muan", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "إِنَّ", "f": "harfInna"},
      {"id": "w2", "t": "الْمُعَلِّمَات", "f": "ismInna", "def": true, "decl": "jamMuannath"},
      {"id": "w3", "t": "مُجْتَهِدَات", "f": "khabarInna", "def": false, "decl": "jamMuannath"}
    ]
  },
  {
    "id": "d5", "chapter": "muthanna", "structure": "verbal", "fr": "Le petit enfant a regardé les deux moineaux.", "distractor": "maful", "rules": ["r-madi", "r-fail", "r-huruf", "r-jarr", "r-muthanna"],
    "w": [
      {"id": "w1", "t": "نَظَرَ", "f": "fiil"},
      {"id": "w2", "t": "الطِّفْل", "f": "fail", "def": true},
      {"id": "w3", "t": "إِلَى", "f": "harfJarr"},
      {"id": "w4", "t": "الْعُصْفُور", "f": "majrur", "def": true, "gov": "w3", "decl": "muthanna"}
    ]
  },
  {
    "id": "d6", "chapter": "muthanna", "structure": "verbal", "fr": "Les enfants se sont assis dans le jardin.", "distractor": "maful", "rules": ["r-madi", "r-fail", "r-taksir", "r-huruf", "r-jarr"],
    "w": [
      {"id": "w1", "t": "جَلَسَ", "f": "fiil"},
      {"id": "w2", "t": "الْأَوْلَاد", "f": "fail", "def": true},
      {"id": "w3", "t": "فِي", "f": "harfJarr"},
      {"id": "w4", "t": "الْحَدِيقَة", "f": "majrur", "def": true, "gov": "w3"}
    ]
  },
  {
    "id": "h1", "chapter": "hal", "structure": "verbal", "fr": "L’élève est venu en souriant.", "distractor": "maful", "rules": ["r-madi", "r-fail", "r-hal", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "جَاءَ", "f": "fiil"},
      {"id": "w2", "t": "الطَّالِب", "f": "fail", "def": true},
      {"id": "w3", "t": "مُبْتَسِم", "f": "hal", "def": false}
    ]
  },
  {
    "id": "h2", "chapter": "hal", "structure": "verbal", "fr": "L’enfant est revenu content.", "distractor": "khabar", "rules": ["r-madi", "r-fail", "r-hal", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "رَجَعَ", "f": "fiil"},
      {"id": "w2", "t": "الْوَلَد", "f": "fail", "def": true},
      {"id": "w3", "t": "مَسْرُور", "f": "hal", "def": false}
    ]
  },
  {
    "id": "h3", "chapter": "hal", "structure": "verbal", "fr": "Le petit enfant a bu le lait froid (alors qu’il était froid).", "distractor": "khabar", "rules": ["r-madi", "r-fail", "r-maful", "r-hal", "r-mufrad", "r-tanwin"],
    "w": [
      {"id": "w1", "t": "شَرِبَ", "f": "fiil"},
      {"id": "w2", "t": "الطِّفْل", "f": "fail", "def": true},
      {"id": "w3", "t": "الْحَلِيب", "f": "maful", "def": true},
      {"id": "w4", "t": "بَارِد", "f": "hal", "def": false}
    ]
  }
];
