# Portfolio de Samy Cherief

Un portfolio à parcourir comme un jeu : un mini-Samy se promène dans une petite ville en 3D, et chaque bâtiment raconte une étape du parcours (formation, expériences, étude de cas, projets, compétences). Une **version rapide** présente tout sur une seule page classique (`#quick`), pour les recruteurs pressés ou les navigateurs sans 3D.

## Lancer le site en local

```bash
npm install
npm run dev
```

Puis ouvrir l'adresse affichée (par défaut http://localhost:5173).

## Modifier le contenu

Tous les textes sont dans `src/content/`, en français et en anglais :

| Fichier | Contenu |
|---|---|
| `profile.ts` | nom, accroche, contact, langues, certifications, centres d'intérêt, domaines visés, qualités |
| `stations.ts` | les 10 étapes du parcours et l'étude de cas Data Quality |
| `skills.ts` | les compétences, leur catégorie, leur niveau (`mission`, `formation`, `discovery`) et l'étape qui les débloque |
| `projects.ts` | les projets de la Place des projets |
| `ui.ts` | les textes de l'interface |

Le bouton « Télécharger mon CV » pointe vers `public/cv-samy-cherief.pdf` : déposer le PDF sous ce nom pour qu'il fonctionne.

## Images : portrait, aperçu de partage et icônes

- `public/portrait.png` est un rendu de l'avatar 3D. Pour le régénérer (après une modification de `src/world/Avatar.tsx`), lancer `npm run dev` puis ouvrir http://localhost:5173/?portrait : le fichier est enregistré automatiquement (outil de développement, absent du site publié).
- `public/og-image.png` (aperçu quand le lien est partagé sur LinkedIn ou dans une messagerie) et les icônes PNG sont produits par `python3 scripts/social-image.py`, à relancer après un changement de portrait, de titre ou d'accroche.

## Publier

```bash
npm run build
```

Le dossier `dist/` est un site statique, publié par GitHub Pages à chaque push sur `main`. Il est prévu pour être servi à la racine d'un domaine (samycherief.me).

## Référencement

Le site a deux pages : `/` (la ville en 3D) et `/rapide/` (la version rapide). Au build, `scripts/prerender.mjs` écrit leur contenu directement dans le HTML (`dist/index.html` et `dist/rapide/index.html`) : les moteurs de recherche lisent tout le texte sans exécuter de JavaScript.

- Titres, descriptions et données structurées (schema.org) : `src/seo.ts`. Les trois prénoms (Samy, Yacine, Yacine-Samy) y figurent volontairement.
- Après une modification importante, mettre à jour la date `lastmod` de `public/sitemap.xml`.
- Les anciennes adresses `/#quick`, `/#projets`… redirigent vers `/rapide/`.

## Organisation du code

- `src/world/` : la scène 3D (React Three Fiber). `layout.ts` contient le plan de la ville, les collisions et la route ; `Buildings.tsx` les bâtiments ; `Avatar.tsx` le personnage ; `Player.tsx` les déplacements, la caméra et le trajet automatique.
- `src/ui/` : l'interface (barre du haut, panneaux d'étape, sac à compétences, version rapide).
- `src/audio.ts` : musique et bruitages synthétisés en direct (Web Audio), sans fichier audio.
