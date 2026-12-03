# Musée des Réussites de l’Humanité

> Vous revenez de 2046. Le voyage n’a duré qu’un instant, mais vos souvenirs du futur commencent
> déjà à s’effacer. Ce musée les conserve.

Projet réalisé pour **La Nuit de l’Info 2026**. Un couloir de musée en vue subjective, parcouru en
faisant défiler la page. On remonte le temps de **2046 à 2006** : 41 tableaux, un par année, alternés
à gauche et à droite et décalés pour qu’aucun ne fasse face à un autre. En approchant d’une œuvre, la
caméra se tourne doucement vers elle. Un clic l’ouvre en plein écran (image, vidéo, page interactive,
mini-jeu ou composant sur mesure), avec un cartel d’informations que l’on peut masquer.

- **Démo :** https://romainbeche.github.io/museum-n2i-2026/
- **Contenu :** seul 2046 possède une vraie peinture. Les autres années affichent une toile « souvenir
  à restaurer » portant l’année, et 2045 à 2042 montrent un exemple de chaque type de média. Tout
  est fait pour être remplacé (voir [Ajouter ou remplacer une œuvre](#ajouter-ou-remplacer-une-œuvre)).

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
| Performance et mémoire | Pas de post-traitement ni d’ombres temps réel. Les parties communes des 41 cadres sont **instanciées** (un appel de dessin pour tous). Seuls les ~8 tableaux proches de la caméra ont une texture, libérée dès qu’on s’éloigne. **4 projecteurs** suivent le visiteur. |
| Poids                  | Three.js (151 Ko gzip) est **chargé à la demande, seulement pour le couloir 3D**. Le reste de l’application pèse ~11 Ko gzip, et la visite simplifiée ne télécharge jamais Three.js. Textures du couloir générées par canvas : aucune image à télécharger.             |
| Maintenabilité         | Peu d’interface (frise, cartel, boîte de dialogue) : du TypeScript simple suffit. Un framework n’aurait pas apporté assez pour son poids. Données, navigation, rendu 3D et rendu plein écran sont séparés.                                                             |
| Évolutivité            | Une œuvre interactive est un module avec `mount(host, ctx) => unmount`. Un membre de l’équipe peut l’écrire en canvas, en Svelte, en React… sans toucher au reste.                                                                                                     |
| Compatibilité          | Le **défilement natif** de la page pilote la caméra : molette, pavé tactile, tactile, clavier, barre de défilement et technologies d’assistance fonctionnent sans code spécifique. Sans WebGL, la visite simplifiée prend le relais.                                   |
| Mobile                 | Sur petit écran ou tablette tactile, une **visite simplifiée** verticale garde le récit, les 41 œuvres et le même plein écran.                                                                                                                                         |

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
    placeholder.ts          Toile « souvenir à restaurer » (SVG généré avec l’année)
    validate.ts             Vérification des données (exécutée par les tests)
    copy.ts                 Tous les textes de l’interface, en français
  assets/artworks/          Peintures SVG originales
  exhibits/                 Modules interactifs (mini-jeu, composant), chargés à la demande
  state/store.ts            État de la visite (petit store observable)
  navigation/
    timeline.ts             Défilement → position et orientation de la caméra (fonction pure)
    scroll.ts               Défilement natif, sauvegarde / restauration de la position
  corridor/                 Rendu 3D uniquement (Three.js)
  modes/                    Les deux façons de visiter : couloir 3D ou visite simplifiée
  ui/                       Frise, boutons, plein écran, cartel, rendu des médias, clavier
  styles/                   CSS (variables de thème dans tokens.css)
tests/unit/                 Vitest
tests/e2e/                  Playwright
```

## Ajouter ou remplacer une œuvre

Chaque année de 2046 à 2006 a déjà son cadre. **Remplacer une toile « souvenir à restaurer »,
c’est ajouter une entrée pour cette année** dans `src/content/exhibits.ts`. La position dans le
couloir (mur gauche ou droit, distance) est calculée à partir de l’année : rien d’autre à régler.

```ts
{
  id: 'villes-qui-respirent',        // identifiant unique, en kebab-case
  year: 2035,                        // une seule œuvre par année
  title: 'Les villes qui respirent',
  shortDescription: 'Texte court affiché sur le cartel.',
  extendedDescription: 'Texte plus long (facultatif).',
  whyItMatters: 'Section « Pourquoi ce souvenir compte » (facultative).',
  cover: { src: maPeinture, alt: 'Description du tableau' }, // facultatif : sinon toile avec l’année
  media: { type: 'image', src: maPeinture, alt: 'Description de l’image' },
  accent: '#7fb39a',                 // facultatif : couleur du cadre en surbrillance et du cartel
}
```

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

`FIRST_YEAR` et `LAST_YEAR` sont dans `src/content/collection.ts`, l’espacement des cadres
(`FRAME_SPACING`) aussi. Le rythme de la visite (temps passé face à une œuvre, vitesse de marche) est
réglé par `TIMING` dans `src/navigation/timeline.ts`.

Après toute modification de contenu, `npm test` vérifie les données (identifiants, années, champs
obligatoires) et signale ce qui ne va pas.

## Commandes de visite

| Action                      | Souris / tactile                     | Clavier                                            |
| --------------------------- | ------------------------------------ | -------------------------------------------------- |
| Avancer / reculer           | Molette, pavé tactile, glisser       | ↓ ↑, Page suiv./préc., Espace, Début, Fin          |
| Œuvre suivante / précédente | Boutons › et ‹                       | → et ←                                             |
| Aller à une année           | Frise des années à droite            | Tab jusqu’à la frise, puis ↑ ↓, Début, Fin, Entrée |
| Entrer dans l’œuvre         | Clic sur le tableau ou sur le bouton | Entrée                                             |
| Masquer le cartel           | Bouton « Masquer les informations »  | I                                                  |
| Revenir au couloir          | Bouton « Retour »                    | Échap                                              |

## Accessibilité

- Toute l’interface est en français (`lang="fr"`), avec des libellés explicites sur chaque contrôle.
- Le canvas 3D est masqué aux technologies d’assistance : tout ce qu’il montre existe aussi dans le
  DOM (frise de 41 boutons, bouton d’entrée, région `aria-live` qui annonce l’œuvre en vue).
- La frise des années ne compte que pour **une seule tabulation** (tabindex itinérant). On s’y déplace
  ensuite avec les flèches.
- Le plein écran est un `<dialog>` modal natif : le focus y est piégé, le fond devient inerte, Échap
  ferme, et le focus revient sur le bouton d’origine.
- **Mouvement réduit** (`prefers-reduced-motion`) : pas d’inertie de caméra, pas de poussière, pas de
  zoom (fondu de 150 ms), pas de lecture automatique de la vidéo, et les modules reçoivent
  `reducedMotion: true`.
- Focus visible partout, contrastes AA, cibles tactiles de 44 px, textes alternatifs, description de
  la vidéo, iframe titrée. Le mini-jeu se joue entièrement au clavier.
- Aucun son : le site n’en diffuse jamais.
- Le bouton « Visite simplifiée » propose à tout moment un parcours sans 3D.

## Performance

- Rendu : environ 20 appels de dessin, résolution plafonnée à 2×, aucun post-traitement.
- La boucle de rendu s’arrête quand une œuvre est ouverte. En mouvement réduit, l’image n’est
  redessinée que si la caméra bouge.
- Les médias lourds (vidéo, iframe, modules) ne sont chargés qu’à l’ouverture et libérés à la
  fermeture.
- Mémoire GPU bornée : seules les toiles proches de la caméra ont une texture, quel que soit le nombre
  d’œuvres.

## Tests

```bash
npm test           # 43 tests unitaires
npm run test:e2e   # 8 scénarios Playwright sur le build de production
```

- **Unitaires :** données (41 années, alternance des murs, aucun cadre face à un autre, remplacement
  d’une toile, validation), trajectoire de la caméra, store, ouverture/fermeture (position de
  défilement et focus préservés), rendu de chaque type de média et nettoyage, raccourcis clavier,
  frise, mouvement réduit.
- **De bout en bout :** démarrage sans erreur console, ouverture/fermeture au même endroit, visite au
  clavier seul, les cinq types de média, clic sur un tableau, bascule vers la visite simplifiée,
  mouvement réduit, mobile (visite simplifiée, Three.js non chargé, pas de débordement horizontal).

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
- La visite simplifiée est choisie au chargement (petit écran, tablette tactile ou absence de WebGL).
  Redimensionner la fenêtre ne change pas de mode, pour ne pas perdre la place du visiteur. Le bouton
  de bascule reste disponible.

## Licence

Code sous licence [MIT](LICENSE). Police Fraunces sous licence SIL Open Font License. Peintures,
textures et médias de démonstration : créations originales du projet, générées par code.
