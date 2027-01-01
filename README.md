# Zikof

Application web (React, TypeScript, Vite, Tailwind) pour apprendre la guitare et le ukulélé. Pensée pour le téléphone, installable, utilisable hors connexion, déployée sur GitHub Pages.

## Fonctionnalités

- **Parcours** : 12 leçons de guitare et 9 de ukulélé, du premier accord au premier solo. Chaque étape se joue : pose des doigts, changements d'accords chronométrés, groupe.
- **Accords et triades** : toutes les positions sur un manche qu'on gratte au doigt, avec doigtés ou degrés.
- **Gammes** : modes, pentatoniques, blues, mineures, par position ou sur tout le manche, avec lecture au tempo.
- **Jam** : un groupe (batterie, basse, guitare) joue un morceau dans la tonalité choisie ; chaque instrument peut être coupé.
- **Tempo** : métronome (mesures, subdivisions, tempo tapé) et rythmiques de main droite.
- **Accordeur** : au micro, corde par corde, ou à l'oreille.
- **Tablature** : éditeur par mesures avec lecture et annulation.
- **Théorie** : intervalles, accords, gammes, tonalité.

## Organisation

- `src/lib/music` : théorie et positions, sans interface.
- `src/lib/audio` : cordes pincées (`pluck.ts`), batterie (`drums.ts`), jeu du groupe (`band.ts`), chaîne sonore (`engine.ts`), horloge (`metronome.ts`).
- `src/lib/course` : contenu des leçons (`lessons.ts`) et progression sur l'appareil (`progress.ts`).
- `src/components`, `src/pages` : interface. Les couleurs et polices sont définies dans `src/index.css`.

## Développement

```bash
npm install
npm run dev
```

## Tests

```bash
npm test
```

Les tests vérifient tous les accords (20 types × 12 fondamentales × 2 instruments) : notes justes, basse, doigté jouable à quatre doigts, positions de référence. Toute forme ajoutée dans `chordShapes.ts` est contrôlée automatiquement.

## Build

```bash
npm run build
```

## Déploiement

Le workflow `.github/workflows/deploy.yml` build et publie automatiquement sur GitHub Pages à chaque push sur `main` (Settings → Pages → Source : GitHub Actions).
