---
name: portfolio-ci
description: Exécute ou adapte les vérifications TypeScript, ESLint et Playwright du portfolio et diagnostique les échecs de GitHub Actions.
---

# Vérifier le portfolio

- Depuis `frontend/`, reproduis la CI avec la version de Node indiquée dans `.nvmrc` à la racine. Installe via `npm ci` et `npx playwright install chromium`, puis lance `npm run check`.
- Pour isoler un échec navigateur, lance `npm test -- -g "nom du scénario"`. Playwright reconstruit le site dans `.test-dist` et le sert sous `/Cyril-Salamite/`. Vérifie que les navigations et les ressources restent accessibles sous ce préfixe.
- Ajoute les assertions sous `frontend/tests/` en ciblant les éléments visibles ou les liens accessibles. Vérifie les destinations externes sans dépendre de leur disponibilité pendant la CI.
- Sur GitHub Actions, identifie la première étape en échec avant de modifier le workflow. Mets à jour le script `check` quand une vérification doit aussi s’exécuter localement.
