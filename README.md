# Zikof — Boîte à outils guitare

Application web (React + TypeScript + Vite + Tailwind) pensée pour mobile, déployée sur GitHub Pages.

## Fonctionnalités

- **Accords** — bibliothèque complète (majeurs, mineurs, 7, maj7, sus, dim, aug, 9…) avec plusieurs positions/renversements par accord, diagrammes façon partition, lecture audio.
- **Gammes** — les 7 modes, pentatoniques, blues, mineures harmonique/mélodique, affichées sur un manche réaliste, par position ou sur tout le manche.
- **Tablature** — éditeur multi-mesures tactile avec métronome intégré et lecture audio synchronisée.
- **Rythmiques** — patterns de gratte courants, joués sur un accord de démonstration au tempo choisi.
- **Métronome** — tempo, signature rythmique, tap tempo.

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
