# Choix pédagogiques et points à faire valider

Ce document liste les règles utilisées, les conventions choisies pour avancer et les questions à poser au client. **Aucune phrase ne doit être publiée auprès d’enfants sans relecture d’un enseignant d’arabe** : toutes portent le statut « à valider ».

## Règles grammaticales utilisées

Références retenues avec le client (25/12/2026) :

- **النحو الواضح** (علي الجارم ومصطفى أمين), niveau primaire — ordre des leçons et esprit des exemples.
- **التحفة السنية بشرح المقدمة الآجرومية** (محمد محيي الدين عبد الحميد), abrégé du د. عصام الدين النقيلي — formulations d’i’rab.
- Le texte de la **الآجرومية** elle-même.

Les sources sont aussi affichées dans chaque bilan de mission.

### Ce qui a été aligné sur ces livres

- Formule d’i’rab de la Tuhfa : « فاعل مرفوع وعلامة رفعه الضمة الظاهرة **على آخره** » (le « على آخره » a été ajouté partout).
- Verbe au passé : « فعل ماض مبني على الفتح » ; pronom : « مبني … في محل رفع » — identiques à la Tuhfa.
- Ordre des zones calqué sur النحو الواضح : passé → présent et impératif → phrase nominale → كان → إنّ → حروف الجر → pronoms et démonstratifs (tome 2, « الإعراب المحلي ») → الحال (niveau secondaire du livre).
- Nouveau chapitre **الحال** d’après la Âjurrûmiyya et la Tuhfa : nom mansoûb indéfini, après une phrase complète, qui décrit une personne ou une chose définie. 3 missions : جَاءَ الطَّالِبُ مُبْتَسِمًا، رَجَعَ الْوَلَدُ مَسْرُورًا، شَرِبَ الطِّفْلُ الْحَلِيبَ بَارِدًا (cette dernière oblige à distinguer le hâl du maf’oûl bihi).

### Divergence entre les deux livres : l’impératif (à trancher)

- La **Âjurrûmiyya** et la **Tuhfa** disent que l’impératif est **مجزوم أبدًا** (avis des grammairiens de Koufa).
- **النحو الواضح** dit qu’il est **مبني على السكون** (avis de Bassora, le plus enseigné aujourd’hui).
- Le jeu utilise pour l’instant **مبني على السكون**. Si le client préfère la formulation de la Âjurrûmiyya, c’est une seule ligne à changer (`src/data/grammar.ts`, fonction `fiilAmr`), mais il faudra aussi adapter l’étape « harakât » (le bouton « mabnî » deviendrait une marque de jazm).

### Limite de lecture

Le PDF de النحو الواضح trouvé en ligne est une suite d’images scannées : son texte n’a pas pu être lu automatiquement. L’ordre des leçons vient d’un recueil de ses règles (« جامع قواعد النحو الواضح »). Pour aligner les exemples mot à mot, il faudra un PDF avec du texte, ou des photos des pages.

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
2. **Formulations d’i’rab** : « فاعل مرفوع وعلامة رفعه الضمة الظاهرة على آخره » (Tuhfa), « مبني على الفتح في محل رفع مبتدأ », « فاعل: ضمير مستتر وجوبًا تقديره «أنت» ». À aligner sur les formulations exactes utilisées en classe.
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


## Cartes illustrées (25/12/2026)

Toutes les cartes des deux planches sont dans le jeu. Points à valider :

1. **Deux dessins étaient masqués en vert** sur les planches : « Le pouvoir des transformations — كان » et « Attention aux pirates — le capitaine affirme… ». En attendant les vrais dessins, ils reprennent le dessin de la carte voisine de la même famille (parchemin et plume, bateau). Le texte de la carte pirate a été réécrit à l’identique, car le vert le recouvrait en partie.
2. **Cartes jouées seulement en mode famille** (les joueurs valident) : « Invente une phrase avec إنّ », « Donne trois exemples de mots مرفوع », « Invente une phrase et donne son île et ses équipages », « Observe la phrase pendant 20 secondes », « Transforme avec كان ».
3. **Cartes en réserve** : « Ajoute un نعت » et « Phrase négative avec لا » (il faut d’abord ajouter ces leçons) ; la 2ᵉ série de cartes Grade (casquette, veste, couronne) — le jeu utilise la 1ʳᵉ (médaille, casquette, couronne).
4. **Le grade « Navigateur »** n’a pas de carte : faut-il en dessiner une, ou supprimer ce grade ?
5. **Netteté** : les cartes viennent de planches de 1080 px (environ 210 px par carte) ; elles ont été agrandies 4 fois avec Real-ESRGAN (voir scripts/agrandir-cartes). Les fichiers originaux en haute définition resteraient le meilleur résultat.


## Nouvelles zones (26/12/2026)

16 missions ajoutées, avec 10 nouvelles règles et 2 nouveaux capitaines (Lan, Lam) :

- **Le présent avec لن، لم et لا** (4 missions) : لن rend le présent mansoûb (fatha), لم le rend majzoûm (soukoûn), لا ne change rien (marfoû’).
- **Le نعت** (3 missions) : il suit son منعوت en raf’, nasb et jarr, et en « ال » / tanwîn (texte de la Âjurrûmiyya).
- **Les pronoms relatifs الذي / التي** (3 missions) : mabnî sur le soukoûn, « en position de raf’ » comme moubtada’ ou comme khabar ; sujet caché « هو / هي » (مستتر جوازًا).
- **Le duel et les pluriels** (6 missions) : alif / yâ’ pour le duel, wâw / yâ’ pour le pluriel masculin, kasra au nasb pour le pluriel féminin, pluriel irrégulier comme le singulier. L’i’rab dit « نيابة عن الضمة لأنه مثنى ».

Points à valider :

1. **Noms des zones (provisoires)** : Récif de lan, lam et lâ ; Golfe du na’t ; Anse des pronoms relatifs ; Archipel du duel et des pluriels.
2. **Choix des phrases** : pour éviter des règles pas encore vues, aucune phrase n’a لم devant un mot en « ال » (le soukoûn deviendrait une kasra : لَمْ يَكْتُبِ الطَّالِبُ), ni de nom propre sans tanwîn (أحمد).
3. **Les capitaines Lan et Lam** utilisent provisoirement l’avion du complément d’objet en violet : il faudra leurs propres dessins.
4. **Cartes de la cliente** « Ajoute un نعت » et « Phrase négative avec لا » : maintenant jouées en mode famille.
