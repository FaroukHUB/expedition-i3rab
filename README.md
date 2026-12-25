# L’expédition de l’I’rab — رحلة الإعراب

Jeu éducatif web pour apprendre l’**i’rab** (analyse grammaticale arabe) à des enfants **francophones**.
L’enfant commande une expédition : une phrase arabe flotte au milieu de la mer, il choisit l’île (phrase nominale ou verbale), glisse des cartes de fonctions sous les mots, envoie des avions et des bateaux qui « tirent » la bonne voyelle finale, puis justifie son analyse.

- Interface en **français** par défaut (bouton pour passer en arabe).
- Chaque mot est traduit, chaque terme est translittéré et expliqué.
- **25 missions** dans 8 zones (ordre calqué sur *النحو الواضح*), formulations alignées sur *التحفة السنية*, carnet de bord avec tampons et grades.
- **Mode famille** de 2 à 6 joueurs sur le même appareil (coopératif ou compétitif).
- Aucun compte, aucun serveur : la progression reste sur l’appareil.

## Démarrer

```bash
npm install
npm run dev        # http://localhost:5173
```

| Commande | Rôle |
|---|---|
| `npm run dev` | serveur de développement |
| `npm run build` | vérification TypeScript + build de production dans `dist/` |
| `npm run preview` | sert le build de production |
| `npm test` | tests de la grammaire et de la progression (Vitest) |
| `npm run test:e2e` | parties complètes dans un navigateur (Playwright, tablette + téléphone) |

Première fois pour les tests navigateur : `npx playwright install chromium`.

## Organisation

```
src/
  data/          ← CONTENU PÉDAGOGIQUE (à modifier sans toucher au code du jeu)
    sentences.ts   les missions (phrases, mots, fonctions)
    grammar.ts     harakât, états, classes de déclinaison, fonctions grammaticales
    rules.ts       règles affichées dans les bilans, avec leur source
    units.ts       capitaines, équipages, canons
    chapters.ts    zones de la carte, grades, points
    fr.ts          translittération, sens, traduction mot à mot
  engine/        ← MOTEUR (pur, déterministe, testé)
    grammar.ts     rendu des mots, i’rab, validation de chaque étape
    progress.ts    sauvegarde locale, tampons, grades
  components/    ← INTERFACE React (Game = une mission, Screens = accueil, carte, carnet…)
  ui/            ← langue, libellés d’interface, images
public/assets/   ← images du pack « Aventure 2D » (détourées, WebP)
tests/           ← tests Vitest
e2e/             ← tests Playwright
docs/            ← guide de contenu, choix à valider avec le client
```

Le principe : **les composants n’inventent jamais une analyse**. Ils demandent au moteur, qui calcule tout à partir des données. Ajouter une phrase ou une unité ne demande pas de toucher à l’interface.

## Documentation

- [docs/GUIDE-CONTENU.md](docs/GUIDE-CONTENU.md) — ajouter une phrase, une règle, une unité, une classe de déclinaison.
- [docs/VALIDATION-CLIENT.md](docs/VALIDATION-CLIENT.md) — règles utilisées, choix pédagogiques et questions à faire valider.

## Références pédagogiques

- **النحو الواضح** (Ali al-Jârim et Moustafa Amîn), niveau primaire : ordre des leçons, exemples pour enfants.
- **التحفة السنية بشرح المقدمة الآجرومية** (Mouhyî ad-Dîn ʿAbd al-Hamîd), version abrégée du Dr ʿIsâm ad-Dîn an-Naqîlî : formulations d’i’rab et chapitre du hâl.

## État au 25/12/2026

**Fonctionne :** parcours complet des 22 missions (6 étapes), glisser-déposer des cartes, capitaine → équipier → visée → tir avec animation, harakât avec « mabnî », justification bilingue, bilan, carnet (tampons, 4 grades), mode famille coopératif et compétitif, interface FR/AR, mise en page tablette (panneau latéral) et téléphone.

**Tests :** 118 tests Vitest et 32 parcours Playwright (16 scénarios × tablette et téléphone) passent.

**Reste à faire :** validation des phrases par un enseignant, translittération à confirmer, sons (désactivés par défaut, à fournir), mode hors ligne (PWA avec service worker), nouvelles zones (relatifs, نعت, duel et pluriels, جوازم).
