# Guide : modifier le contenu du jeu

Tout le contenu pédagogique est dans `src/data/`. Après chaque modification, lancez `npm test` : les tests vérifient automatiquement chaque phrase (structure cohérente, traductions présentes, équipiers disponibles…).

## 1. Ajouter ou modifier une phrase

Fichier : `src/data/sentences.ts`. Exemple commenté :

```ts
{
  id: 'v4',                     // identifiant unique
  chapter: 'verbal',            // zone de la carte (voir chapters.ts)
  structure: 'verbal',          // île attendue : 'nominal' ou 'verbal'
  fr: 'L’enfant a ouvert le livre.',   // traduction affichée
  distractor: 'mubtada',        // carte piège proposée en plus
  rules: ['r-madi', 'r-fail', 'r-maful', 'r-mufrad'],   // règles affichées au bilan
  w: [
    { id: 'w1', t: 'فَتَحَ', f: 'fiil' },
    { id: 'w2', t: 'الْوَلَد', f: 'fail', def: true },
    { id: 'w3', t: 'الْكِتَاب', f: 'maful', def: true }
  ]
}
```

Règles d’écriture des mots :

- **Mot déclinable** (nom ou verbe مضارع) : écrire le mot **sans sa voyelle finale**, en gardant les voyelles internes (`الْوَلَد`, pas `الْوَلَدُ`). Le moteur ajoute la bonne marque.
- `def: true` si le nom a « ال » (pas de tanwîn), `def: false` sinon (tanwîn).
- **Mot construit** (verbe au passé, impératif, particule) : écrire le mot complet avec sa voyelle (`كَتَبَ`, `فِي`).
- **Pronom ou démonstratif** : ajouter `nat` et `mabni`, par exemple `{ t: 'هُوَ', f: 'mubtada', nat: 'ضمير منفصل', mabni: 'الفتح' }`.
- **Nom après une préposition** : `f: 'majrur'` et `gov: 'w3'` (id de la préposition).
- **Sujet caché de l’impératif** : `{ id: 'g1', t: 'أَنْتَ', f: 'fail', ghost: true }`.
- **Sujet caché facultatif** (après الذي / التي) : `{ id: 'g1', t: 'هُوَ', f: 'fail', ghost: true, jawaz: true }` (ou `هِيَ`).
- **Pronom relatif** : `{ t: 'الَّذِي', f: 'mubtada', nat: 'اسم موصول', mabni: 'السكون' }`.
- **نعت** : `{ t: 'الْكَبِير', f: 'naat', def: true, of: 'w4', st: 'jarr' }` — `of` = id du منعوت (juste avant), `st` = son état. Le contrôle refuse un نعت qui ne suit pas son منعوت (état, « ال », position).
- **Présent après لن / لم / لا** : `{ t: 'لَنْ', f: 'harfNasb', lab: 'حرف نفي ونصب واستقبال' }` puis `f: 'fiilMudariNasb'` ; `harfJazm` + `fiilMudariJazm` pour لم ; `harfNafy` + `fiilMudari` pour لا.
- **Duel et pluriels** : écrire le nom sans terminaison et ajouter `decl` : `muthanna` (`الطَّالِب` → الطَّالِبَانِ), `jamMudhakkar` (`الْفَائِز` → الْفَائِزِينَ), `jamMuannath` (`الْمُعَلِّمَات`). Pour la traduction, la clé est `mot|decl` (ex. `الطالب|muthanna`).
- **إنّ et ses sœurs / كان et ses sœurs** : ajouter `nasikh: 'inna'` ou `nasikh: 'kana'` à la phrase ; pour une sœur, préciser l’étiquette : `lab: 'حرف ترجٍّ ونصب'`.
- **Traduction mot à mot** : ajouter chaque mot nouveau (sans voyelles) dans `gloss` de `src/data/fr.ts`. Le test signale tout mot sans traduction.

Fonctions disponibles (`f`) : `mubtada`, `khabar`, `fiil`, `fiilMudari`, `fiilAmr`, `fail`, `maful`, `harfJarr`, `majrur`, `harfInna`, `ismInna`, `khabarInna`, `fiilNaqis`, `ismKana`, `khabarKana`, `hal`, `naat`, `harfNasb`, `harfJazm`, `harfNafy`, `fiilMudariNasb`, `fiilMudariJazm`.

Enfin, ajoutez l’expected dans `tests/engine.test.ts` (objet `expected`) : c’est la phrase entièrement vocalisée telle qu’un enseignant l’écrirait. Si le moteur ne produit pas exactement ce texte, le test échoue.

## 2. Ajouter une règle

Fichier : `src/data/rules.ts`.

```ts
'r-nat': { ar: 'النعت يتبع منعوته في الإعراب', fr: 'L’adjectif suit le nom qu’il qualifie dans son i’rab.', src: 'الآجرومية — باب النعت' }
```

Puis citez `'r-nat'` dans `rules` des phrases concernées.

## 3. Ajouter une fonction grammaticale

1. `src/engine/types.ts` : ajouter l’identifiant au type `FuncId`.
2. `src/data/grammar.ts` : décrire la fonction dans `FUNCS` (`ar`, `state` ou `mabni`, `seek`…).
3. `src/data/fr.ts` : translittération, sens et consigne dans `funcs`.
4. `src/ui/labels.ts` : libellé court de la carte dans `SHORT`.

TypeScript signale tout oubli (`npm run build`).

## 4. Ajouter une unité (capitaine, équipage, canon)

Fichier : `src/data/units.ts`. Exemple pour les نواصب (أن، لن) :

```ts
{
  id: 'nawasib', kind: 'sea', ar: 'النواصب', fr: 'Les particules du nasb',
  target: 'fiilMudariMansub',   // fonction visée (à créer, voir §3)
  gov: 'harfNasb',              // fonction de l’équipier présent dans la phrase
  effect: 'nasb', rule: 'r-nawasib',
  captain: 'قائد النواصب', coat: '#0b7a75', canon: 'الفعل بعده',
  crew: ['أن', 'لن', 'كي'],
  mission: 'تنصب الفعل المضارع', missionFr: 'Met le verbe au présent au nasb.'
}
```

Puis dans `src/ui/labels.ts`, ajouter les libellés français dans `UFR` (nom du capitaine, canon, nom d’image) et la prononciation des équipiers dans `CREWTR`. Les images attendues : `public/assets/avion-<img>.webp` ou `navire-<img>.webp`, `capitaine-<img>.webp`, `equipier-<img>.webp`.

L’unité apparaît automatiquement sur le plateau, et intervient dans toute phrase qui contient sa fonction cible.

## 5. Ajouter une classe de déclinaison (duel, pluriels…)

Fichier : `src/data/grammar.ts`, objet `DECLENSIONS`. Chaque classe donne la marque de chaque état (voyelle, soukoûn ou lettre `alif` / `waw` / `ya`), `noTanwin` si elle ne prend jamais le tanwîn, `suffix` pour écrire les terminaisons-lettres (`aa` → « َانِ »), et `why` pour l’i’rab (« نيابة عن الضمة لأنه مثنى »). Déjà en place : `mufrad`, `mudari`, `muthanna`, `jamMudhakkar`, `jamMuannath`. Les boutons-lettres (alif, wâw, yâ’) n’apparaissent que dans les phrases qui ont un duel ou un pluriel masculin.

## 6. Ajouter une zone

`src/data/chapters.ts` : ajouter la zone dans `CHAPTERS`, puis son nom français, son nom court et sa couleur dans `src/ui/labels.ts` (`CHFR`, `CHSHORT`, `CHCOL`).
