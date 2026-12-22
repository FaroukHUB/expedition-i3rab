# Choix pédagogiques et points à faire valider

Ce document liste les règles utilisées, les conventions choisies pour avancer et les questions à poser au client. **Aucune phrase ne doit être publiée auprès d’enfants sans relecture d’un enseignant d’arabe** : toutes portent le statut « à valider ».

## Règles grammaticales utilisées

Référence principale : **الآجرومية** (ابن آجروم). Les sources sont aussi affichées dans chaque bilan de mission.

| Règle | Source |
|---|---|
| المبتدأ والخبر مرفوعان | باب المبتدأ والخبر |
| الفاعل مرفوع | باب الفاعل |
| المفعول به منصوب | باب المفعول به |
| إنّ وأخواتها تنصب الاسم وترفع الخبر | باب العوامل الداخلة على المبتدأ والخبر |
| كان وأخواتها ترفع الاسم وتنصب الخبر | même chapitre |
| الاسم بعد حرف الجر مجرور | باب المخفوضات (la الآجرومية dit « الخفض » pour le jarr) |
| الفعل الماضي مبني على الفتح | باب الأفعال |
| المضارع مرفوع ما لم يسبقه ناصب أو جازم | باب الأفعال |
| فعل الأمر مبني على السكون | باب الأفعال (verbe sain) |
| الضمائر وأسماء الإشارة مبنية (في محل رفع) | règle générale du مبني |
| علامات الإعراب الأصلية : الضمة، الفتحة، الكسرة | باب معرفة علامات الإعراب |

Niveau couvert : nom singulier régulier, verbe مضارع sans suffixe, marques apparentes (ظاهرة). Les autres cas (duel, pluriels, الأسماء الخمسة, الأفعال الخمسة, marques estimées, جوازم) sont prévus dans l’architecture mais **pas activés** tant qu’ils n’ont pas été validés.

## Conventions choisies (à confirmer)

1. **Phrases avec كان (et أصبح)** : rangées sur l’île de la **phrase nominale**, selon leur structure d’origine (moubtada’ + khabar). Si l’enfant choisit l’île verbale, la réponse est **acceptée sans pénalité**, avec une explication.
2. **Formulations d’i’rab** : « فاعل مرفوع وعلامة رفعه الضمة الظاهرة », « مبني على الفتح في محل رفع مبتدأ », « فاعل: ضمير مستتر وجوبًا تقديره «أنت» ». À aligner sur les formulations exactes utilisées en classe.
3. **Sujet caché de l’impératif** : affiché comme une case vide « (أنت) » sous laquelle l’enfant pose la carte « فاعل ».
4. **Démonstratifs** : seulement هذا / هذه (mabnî). هذان / هاتان (qui se déclinent) sont reportés au niveau « duel ».
5. **Translittération** : écriture simple pour familles francophones (moubtada’, fâ’il, marfoû’, mansoûb, majroûr, mabnî, soukoûn, tanwîn). Si le client utilise une autre convention (« mubtada »…), elle se change à un seul endroit (`src/data/fr.ts`).
6. **Canons** : chaque canon porte le nom de sa cible (« الاسم », « الخبر », « المفعول به », « بعده »), comme sur l’illustration du bateau fournie par le client.
7. **Grades** (noms provisoires) : بَحَّار Matelot, مَلَّاح Navigateur, مُلَازِم Lieutenant, قُبْطَان Capitaine — 5 réussites du premier coup dans la compétence concernée. Rejouer la même mission ne compte pas deux fois.
8. **Mode famille** : 2 à 6 joueurs **sur le même appareil**. Le jeu en ligne sur plusieurs appareils demanderait un serveur (coût mensuel).
9. **Interface** : français par défaut, arabe disponible par un bouton.
10. **Personnages** : sans visage, conformément au brief. Aucune croix, ancre, tête de mort ni symbole religieux dans les visuels (le moulin de la première maquette, dont les pales formaient une croix, a été remplacé par un volcan).

## Questions pour le client

1. Âge et niveau scolaire des enfants ?
2. Quel livre ou quel cours suivent-ils (pour reprendre exactement leurs formulations) ?
3. Quelles règles ont-ils déjà étudiées (المبني والمعرب، في محل رفع…) ?
4. Classification attendue des phrases avec كان : nominale (choix actuel) ou verbale ?
5. Translittération : quelle convention ?
6. Nombre de niveaux souhaité, et ordre des prochaines zones (relatifs, نعت, duel et pluriels, جوازم) ?
7. Appareils principalement utilisés (tablette, ordinateur, téléphone) ?
8. Faut-il un mode enseignant (tableau de suivi, ajout de phrases sans développeur) ?
9. Faut-il garder l’interface en arabe ?
10. Les cartes Mission / Événement / Défi / Trésor : jeu de cartes physique en plus, ou seulement dans le jeu ? Les défis ouverts (« invente une phrase ») ne peuvent pas être corrigés automatiquement : validation par les autres joueurs ?
11. Sons et musique : souhaités ? (désactivés par défaut)
