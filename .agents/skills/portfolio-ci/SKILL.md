---
name: portfolio-ci
description: Exécute les vérifications TypeScript, ESLint et Playwright du portfolio ou diagnostique les échecs de GitHub Actions et de GitHub Pages.
---

# Vérifier le portfolio

- Sélectionne la version de Node indiquée dans `.nvmrc` à la racine. Depuis `frontend/`, lance `npm ci`, `npx playwright install chromium`, puis `npm run check`.
- Pour isoler un échec, utilise `npm test -- -g "nom du scénario"`. Ajoute `--project=mobile` ou `--project=desktop` pour cibler un environnement. `playwright.config.ts` reconstruit le site dans `.test-dist` et le sert sous `/Cyril-Salamite/`.
- Ajoute les régressions dans `frontend/tests/` à partir des actions et des résultats observables. Vérifie les destinations externes par leur `href`. Pour un nouvel asset, contrôle son chargement sous le préfixe du build de production.
- Pour GitHub Actions, pars de la première étape en échec dans `.github/workflows/ci.yml`. Distingue la vérification du frontend, la publication de l’artefact vérifié sur `gh-pages` et la confirmation de la révision publique via `revision.txt`.
