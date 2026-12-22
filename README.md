_My Portfolio_

<img width="1772" height="740" alt="image" src="https://github.com/user-attachments/assets/461df099-5676-4864-aa69-ce0da67b9bdd" />

## Développement et tests

Depuis `frontend/`, avec Node.js 24, installer les dépendances, lancer les vérifications, puis démarrer le site.

```bash
npm ci
npx playwright install chromium
npm run check
npm run dev
```

Le site local est accessible sur `http://localhost:5173/Cyril-Salamite/`. `npm run check` exécute ESLint, TypeScript et les tests Playwright sur un build de production. Les scénarios couvrent la navigation, le kart Three.js, le repli sans WebGL et les liens du portfolio dans Chromium avec des tailles d’écran ordinateur et mobile.

GitHub Actions lance les mêmes vérifications sur les pull requests et les pushs sur `main`.

## Publication sur GitHub Pages

Après validation d’un push sur `main`, GitHub Actions publie le build vérifié sur `gh-pages` et contrôle la révision servie. Pour publier manuellement depuis `frontend/`, `npm run deploy` exécute `npm run build` via `predeploy`, puis publie `dist`.

## Circuit 3D

L’expérience kart ouvre les mêmes rubriques que le portfolio dans une vue plein écran. Le circuit utilise deux ressources CC0 de Poly Haven. [Asphalt Track](https://polyhaven.com/a/asphalt_track) · [Kloofendal 48d Partly Cloudy](https://polyhaven.com/a/kloofendal_48d_partly_cloudy)

## Migration vers Vercel

Lors de la migration, utiliser `frontend` comme répertoire racine, `npm run build` comme commande de build et `dist` comme répertoire de sortie. Adapter le préfixe Vite et les URL de partage au domaine Vercel, puis vérifier les liens directs et les ressources sur le déploiement de prévisualisation. Activer le déploiement continu après validation de la CI.
