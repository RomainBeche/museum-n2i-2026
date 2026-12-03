# Musée des Réussites de l’Humanité

> Vous revenez de 2046. Le voyage n’a duré qu’un instant, mais vos souvenirs du futur commencent
> déjà à s’effacer. Ce musée les conserve.

Projet réalisé pour **La Nuit de l’Info 2026**. Un couloir de musée en vue subjective, parcouru en
faisant défiler la page. On remonte le temps de **2046 à 2007** : 20 tableaux de formats variés, un
par année retenue (deux pour 2007), alternés à gauche et à droite et décalés pour qu’aucun ne fasse face à un autre. En
approchant d’une œuvre, la caméra se tourne doucement vers elle. Un clic l’ouvre en plein écran (image,
vidéo, page interactive, mini-jeu ou composant sur mesure), avec un cartel d’informations que l’on peut
masquer. Les cadres dorés varient d’un tableau à l’autre (quatre profils de moulure). Seuls les deux
tableaux suivants sortent de l’ombre, et les plafonniers s’allument au fil de la marche. Au bout du
couloir, une très vieille porte en bois, vermoulue et couverte de toiles d’araignée, ouvre sur une pièce
noire qui compte les souvenirs retrouvés. Elle ne s’ouvre jamais deux fois de suite de la même façon. Et le musée garde un secret pour qui cherche à remonter encore plus loin…

- **Démo :** https://romainbeche.github.io/museum-n2i-2026/
- **Contenu :** quatre souvenirs ont leur vraie peinture et leur expérience :
  - 2046, « Les archives d’un avenir désirable » (image) ;
  - 2012, « CRISPR-Cas9, les ciseaux du vivant » : un mini-jeu où l’on guide Cas9 le long de l’ADN
    jusqu’à sa cible, pour couper puis choisir comment la cellule répare ;
  - 2007, « La première Nuit de l’Info » : une nuit entière en accéléré, du coucher au lever du soleil,
    avec son carnet de bord, puis les vingt éditions qui s’allument à l’aube ;
  - 2007, « Le premier iPhone » : un téléphone à manipuler (glisser pour déverrouiller, pincer pour
    zoomer, six applications qui racontent ce qui a changé).

  Les autres années affichent une toile « souvenir à restaurer » portant l’année, et 2045, 2043, 2041
  et 2040 montrent un exemple de chaque type de média. Tout est fait pour être remplacé (voir [Ajouter ou remplacer une œuvre](#ajouter-ou-remplacer-une-œuvre)).

## Sommaire

- [Démarrage rapide](#démarrage-rapide)
- [Scripts](#scripts)
- [Choix techniques](#choix-techniques)
- [Structure du projet](#structure-du-projet)
- [Ajouter ou remplacer une œuvre](#ajouter-ou-remplacer-une-œuvre)
- [Commandes de visite](#commandes-de-visite)
- [Accessibilité](#accessibilité)
- [Performance](#performance)
- [Tests](#tests)
- [Build et déploiement](#build-et-déploiement)
- [Limites connues](#limites-connues)

## Démarrage rapide

Prérequis : **Node.js 20.19 ou plus** (24 recommandé, voir `.nvmrc`) et npm.

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:5173.

Pour les tests de bout en bout, installer une fois le navigateur de Playwright :

```bash
npx playwright install chromium
```

## Scripts

| Commande              | Rôle                                                                     |
| --------------------- | ------------------------------------------------------------------------ |
| `npm run dev`         | Serveur de développement avec rechargement à chaud                       |
| `npm run build`       | Vérification des types puis build de production dans `dist/`             |
| `npm run preview`     | Sert le build de production sur http://localhost:4173                    |
| `npm run lint`        | ESLint (TypeScript)                                                      |
| `npm run format`      | Formate tout le code avec Prettier (`format:check` pour vérifier)        |
| `npm run typecheck`   | Vérification TypeScript stricte                                          |
| `npm test`            | Tests unitaires (Vitest + jsdom)                                         |
| `npm run test:e2e`    | Tests de bout en bout (Playwright, sur le build de production)           |
| `npm run check`       | lint + format + types + tests unitaires + build : à lancer avant un push |
| `npm run media:video` | Régénère la vidéo de démonstration `public/media/demo-video.webm`        |

## Choix techniques

**Vite + TypeScript + Three.js, sans framework d’interface.**

| Critère                | Choix et raison                                                                                                                                                                                                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Qualité visuelle       | Le **WebGL (Three.js)** donne une vraie perspective, des lampes chaudes, du brouillard et un rendu tonal cinématographique avec une géométrie très simple. Le CSS 3D aurait dû simuler la lumière avec des dégradés.                                                   |
| Performance et mémoire | Pas de post-traitement ni d’ombres temps réel. Les parties communes des 20 cadres sont **instanciées** (un appel de dessin pour tous). Seuls les ~8 tableaux proches de la caméra ont une texture, libérée dès qu’on s’éloigne. **4 projecteurs** suivent le visiteur. |
| Poids                  | Three.js (156 Ko gzip) est **chargé à la demande**, après l’affichage de l’introduction. Le reste de l’application pèse ~12 Ko gzip. Textures du couloir générées par canvas : aucune image à télécharger.                                                             |
| Maintenabilité         | Peu d’interface (frise, cartel, boîte de dialogue) : du TypeScript simple suffit. Un framework n’aurait pas apporté assez pour son poids. Données, navigation, rendu 3D et rendu plein écran sont séparés.                                                             |
| Évolutivité            | Une œuvre interactive est un module avec `mount(host, ctx) => unmount`. Un membre de l’équipe peut l’écrire en canvas, en Svelte, en React… sans toucher au reste.                                                                                                     |
| Compatibilité          | Le **défilement natif** de la page pilote la caméra : molette, pavé tactile, tactile, clavier, barre de défilement et technologies d’assistance fonctionnent sans code spécifique. La caméra suit le défilement à **vitesse de marche plafonnée**.                     |
| Mobile                 | Le même couloir sur tous les écrans : le glissé du doigt fait avancer, et le champ de vision s’élargit sur un écran en portrait pour que chaque tableau tienne en entier.                                                                                              |

Dépendances d’exécution : `three` et `@fontsource-variable/fraunces` (police sous licence OFL). Les
outils de développement sont Vite, TypeScript, ESLint, Prettier, Vitest/jsdom et Playwright.

> TypeScript est figé en 6.0 : `typescript-eslint` ne prend pas encore en charge TypeScript 7.

## Structure du projet

```
index.html                  Page d’accueil (le texte d’introduction s’affiche avant le JS)
public/
  media/demo-video.webm     Vidéo de démonstration (générée, sans son)
  exhibits/demo-interactive Page interactive autonome (affichée dans une iframe)
scripts/generate-video.mjs  Génère la vidéo de démo (Playwright + MediaRecorder, sans ffmpeg)
src/
  content/                  ← Données
    exhibits.ts             ✏️ LE fichier à modifier pour le contenu
    types.ts                Modèle de données (ExhibitEntry, Exhibit, ExhibitMedia…)
    collection.ts           Une œuvre par année + calcul de la position dans le couloir
    layout.ts               Dimensions du couloir et formats des tableaux
    placeholder.ts          Toile « souvenir à restaurer » (SVG généré avec l’année)
    validate.ts             Vérification des données (exécutée par les tests)
    copy.ts                 Tous les textes de l’interface, en français
  assets/artworks/          Peintures SVG originales
  exhibits/                 Modules interactifs, chargés à la demande : démos, crispr-2012,
                            nuit-2007, iphone-2007
  state/store.ts            État de la visite (petit store observable)
  navigation/
    timeline.ts             Défilement → position et orientation de la caméra (fonction pure)
    pacing.ts               Vitesse de marche plafonnée de la caméra
    scroll.ts               Défilement natif, sauvegarde / restauration de la position
  corridor/                 Rendu 3D uniquement (Three.js) : murs, cadres, plafonniers, porte…
  modes/corridorMode.ts     Relie défilement, rythme de marche, caméra et état de la visite
  ui/                       Frise, boutons, plein écran, cartel, pièce finale, médias, clavier
  styles/                   CSS (variables de thème dans tokens.css)
tests/unit/                 Vitest
tests/e2e/                  Playwright
```

## Ajouter ou remplacer une œuvre

Le couloir compte 20 cadres, listés dans `YEARS` (`src/content/collection.ts`) : de 2046 à 2007,
l’année de la première Nuit de l’Info, les autres années ayant été tirées au hasard une fois pour
toutes. Une année peut avoir deux cadres : il suffit de l’écrire deux fois dans `YEARS` (c’est le cas
de 2007), et ses entrées les remplissent dans l’ordre où elles sont écrites. **Remplacer
une toile « souvenir à restaurer », c’est ajouter une entrée pour cette année** dans
`src/content/exhibits.ts`. La position dans le couloir (mur gauche ou droit, distance) est calculée à
partir de la place de l’année dans la liste : rien d’autre à régler.

```ts
{
  id: 'villes-qui-respirent',        // identifiant unique, en kebab-case
  year: 2035,                        // une œuvre par cadre de cette année
  title: 'Les villes qui respirent',
  shortDescription: 'Texte court affiché sur le cartel.',
  extendedDescription: 'Texte plus long (facultatif).',
  whyItMatters: 'Section « Pourquoi ce souvenir compte » (facultative).',
  cover: { src: maPeinture, alt: 'Description du tableau' }, // facultatif : sinon toile avec l’année
  media: { type: 'image', src: maPeinture, alt: 'Description de l’image' },
  accent: '#7fb39a',                 // facultatif : couleur du cadre en surbrillance et du cartel
  format: 'landscape',               // facultatif : portrait, landscape, square, tall, wide, small
}
```

Sans `format`, chaque année reçoit un format par défaut, pour que le couloir reste varié. Les
dimensions de chaque format sont dans `src/content/layout.ts`. La hauteur d’accrochage est calculée
pour que le cadre reste toujours au-dessus de la cimaise en laiton. Prévoir une image de
couverture aux proportions du format choisi : sinon, elle est étirée pour remplir le cadre.

Les images placées dans `src/assets/` s’importent en haut du fichier
(`import maPeinture from '../assets/artworks/ma-peinture.svg';`). Vite les optimise et les versionne.
Formats conseillés : SVG, ou WebP/JPEG d’environ 1600 px de haut au maximum.

### Les cinq types de média

```ts
// Image
media: { type: 'image', src: monImage, alt: 'Ce que montre l’image' }

// Vidéo (fichier dans public/media/, chargé seulement à l’ouverture)
media: {
  type: 'video',
  src: `${import.meta.env.BASE_URL}media/mon-film.webm`,
  poster: monAffiche,                 // facultatif
  description: 'Ce qui se passe dans la vidéo, pour les lecteurs d’écran.',
}

// Contenu interactif : n’importe quelle page HTML autonome, dans une iframe isolée
// (dossier public/exhibits/mon-experience/index.html)
media: {
  type: 'interactive',
  src: `${import.meta.env.BASE_URL}exhibits/mon-experience/index.html`,
  title: 'Titre accessible de la page',
}

// Mini-jeu ou composant sur mesure : un module chargé à la demande
media: {
  type: 'game', // ou 'component'
  label: 'Mini-jeu : réparer le bol',
  load: () => import('../exhibits/mon-jeu/index').then((m) => m.default),
}
```

Un module de jeu ou de composant exporte par défaut un objet `ExhibitModule` :

```ts
import type { ExhibitModule } from '../../content/types';

const monJeu: ExhibitModule = {
  mount(host, { exhibit, reducedMotion }) {
    const root = document.createElement('div');
    host.append(root);
    // … dessiner, écouter les événements, lancer des animations
    // (les réduire ou les couper si reducedMotion vaut true)
    return () => {
      // nettoyage appelé à la fermeture : retirer écouteurs, timers, éléments
      root.remove();
    };
  },
};
export default monJeu;
```

Les exemples complets sont dans `src/exhibits/demo-game` et `src/exhibits/demo-component`.

### Changer la période

Les années exposées sont la liste `YEARS` de `src/content/collection.ts` (de la plus récente à la
plus ancienne) : ajouter, retirer ou changer une année suffit, le couloir s’adapte. L’espacement des
cadres (`FRAME_SPACING`) est dans le même fichier. Le rythme de la visite (temps passé face à une œuvre, durée des rotations)
est réglé par `TIMING` dans `src/navigation/timeline.ts`, et la vitesse de marche maximale par `PACE`
dans `src/navigation/pacing.ts`.

Après toute modification de contenu, `npm test` vérifie les données (identifiants, années, champs
obligatoires) et signale ce qui ne va pas.

## Commandes de visite

| Action                      | Souris / tactile                     | Clavier                                            |
| --------------------------- | ------------------------------------ | -------------------------------------------------- |
| Avancer / reculer           | Molette, pavé tactile, glisser       | ↓ ↑, Page suiv./préc., Espace, Début, Fin          |
| Œuvre suivante / précédente | Boutons › et ‹                       | → et ←                                             |
| Aller à une année           | Frise des années à droite            | Tab jusqu’à la frise, puis ↑ ↓, Début, Fin, Entrée |
| Entrer dans l’œuvre         | Clic sur le tableau ou sur le bouton | Entrée                                             |
| Ouvrir la porte (au bout)   | Clic sur la porte ou sur le bouton   | Entrée                                             |
| Masquer le cartel           | Bouton icône en haut à droite        | I                                                  |
| Revenir au couloir          | Bouton « Retour »                    | Échap                                              |

## Accessibilité

- Toute l’interface est en français (`lang="fr"`), avec des libellés explicites sur chaque contrôle.
- Le canvas 3D est masqué aux technologies d’assistance : tout ce qu’il montre existe aussi dans le
  DOM (frise de 20 boutons, bouton d’entrée, région `aria-live` qui annonce l’œuvre en vue).
- La frise des années ne compte que pour **une seule tabulation** (tabindex itinérant). On s’y déplace
  ensuite avec les flèches.
- Le plein écran est un `<dialog>` modal natif : le focus y est piégé, le fond devient inerte, Échap
  ferme, et le focus revient sur le bouton d’origine.
- **Mouvement réduit** (`prefers-reduced-motion`) : la caméra va directement à sa place, sans marche ni
  rotation animée, pas de poussière, pas de zoom (fondu de 150 ms), porte ouverte sans animation, pas
  de lecture automatique de la vidéo, et les modules reçoivent `reducedMotion: true`.
- Focus visible partout, contrastes AA, cibles tactiles de 44 px, textes alternatifs, description de
  la vidéo, iframe titrée. Le mini-jeu se joue entièrement au clavier.
- Aucun son : le site n’en diffuse jamais.
- La porte finale et la pièce noire sont aussi accessibles au clavier (Entrée, puis un `<dialog>`
  modal avec deux boutons ; Échap ramène dans le couloir).

## Performance

- Rendu : environ 25 appels de dessin, résolution plafonnée à 2×, aucun post-traitement. Le nombre
  de lumières ne change jamais (projecteurs et plafonniers réaffectés), donc aucun shader n’est
  recompilé pendant la visite.
- Un brouillard linéaire masque le couloir au-delà des deux tableaux suivants.
- La boucle de rendu s’arrête quand une œuvre est ouverte. En mouvement réduit, l’image n’est
  redessinée que si la caméra bouge.
- Les médias lourds (vidéo, iframe, modules) ne sont chargés qu’à l’ouverture et libérés à la
  fermeture.
- Mémoire GPU bornée : seules les toiles proches de la caméra ont une texture, quel que soit le nombre
  d’œuvres.

## Tests

```bash
npm test           # 78 tests unitaires
npm run test:e2e   # 10 scénarios Playwright sur le build de production
```

- **Unitaires :** données (20 cadres de 2046 à 2007, deux pour 2007, alternance des murs, aucun cadre face à un autre, formats
  variés, cadres au-dessus de la cimaise, remplacement d’une toile, validation), trajectoire de la
  caméra, vitesse de marche plafonnée, plafonniers allumés, store, ouverture/fermeture (position de
  défilement et focus préservés), rendu de chaque type de média et nettoyage, pièce finale et
  décompte des souvenirs, ouvertures de la porte (fermée au départ, passage libre à la fin),
  raccourcis clavier, frise, mouvement réduit ; les trois expériences de 2012 et 2007 (chaque niveau
  du jeu CRISPR a une seule bonne coupe, la nuit va du coucher au lever du soleil, le téléphone se
  déverrouille et ouvre ses six applications).
- **De bout en bout :** démarrage sans erreur console, ouverture/fermeture au même endroit, visite au
  clavier seul, les cinq types de média, clic sur un tableau, défilement très rapide freiné, porte et
  pièce finale, secret, mouvement réduit, mobile (même couloir, pas de débordement horizontal).

Les tests E2E utilisent un WebGL logiciel (SwiftShader) et tournent sur deux workers en local, un
seul en CI.

## Build et déploiement

```bash
npm run build      # produit dist/
npm run preview    # vérifie le build en local
```

`dist/` est un site **100 % statique** : il peut être servi par n’importe quel hébergeur (GitHub
Pages, Netlify, Vercel, un serveur nginx…).

- **GitHub Pages (configuré) :** chaque push sur `main` lance `.github/workflows/deploy.yml`, qui
  construit le site avec `BASE_PATH=/<nom-du-dépôt>/` et le publie. Dans les réglages du dépôt,
  _Pages → Source_ doit être sur **GitHub Actions**.
- **Autre hébergeur à la racine d’un domaine :** `npm run build` suffit.
- **Autre hébergeur dans un sous-dossier :** `BASE_PATH=/mon-sous-dossier/ npm run build`.

La CI (`.github/workflows/ci.yml`) lance lint, format, types, tests unitaires, build puis tests E2E
sur chaque push et pull request.

## Limites connues

- Quand le focus est **à l’intérieur d’une page interactive** (iframe), la touche Échap reste dans cette
  page : utiliser le bouton « Retour », toujours visible.
- Le musée a besoin de **WebGL**. Sans lui, l’introduction l’explique et la visite ne démarre pas.
- Safari peut redimensionner une image SVG affichée à l’écran et utilisée en même temps comme
  texture. Les toiles du couloir sont donc décodées à partir d’une copie (`blob:`) et redessinées dans
  un canvas à leur taille d’origine.
- Un défilement très rapide est volontairement freiné : la barre de défilement revient vers la
  caméra. Pour aller loin d’un coup, utiliser la frise des années (fondu au noir).

## Licence

Code sous licence [MIT](LICENSE). Police Fraunces sous licence SIL Open Font License. Peintures,
textures et médias de démonstration : créations originales du projet, générées par code.
« iPhone » est une marque d’Apple Inc. Le téléphone de l’exposition est un dessin original, et ce
projet n’a aucun lien avec Apple.
