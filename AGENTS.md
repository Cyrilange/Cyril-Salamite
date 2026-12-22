# Portfolio Cyril Salamite

Le site statique React, TypeScript et Vite se trouve dans `frontend/`. Garde les textes du portfolio en anglais et utilise les sources fournies par le propriétaire pour les expériences et les projets.

Le thème Tailwind CSS est défini dans `frontend/src/index.css`. Les liens du menu utilisent des ancres HTML et pilotent la scène Three.js du kart. Le menu doit rester utilisable quand WebGL est indisponible.

## Vérifications

- Utilise la version de Node indiquée dans `.nvmrc`. Depuis `frontend/`, installe les dépendances avec `npm ci` et Chromium avec `npx playwright install chromium`.
- Avant de livrer une modification, exécute `npm run check`. La commande lance ESLint, TypeScript et Playwright sur un build de production.
- Ajoute un test de régression lorsqu’une modification affecte un parcours du portfolio. Les tests navigateur sont dans `frontend/tests/`.

## Skills du dépôt

- [portfolio-content](.agents/skills/portfolio-content/SKILL.md) pour la bio, les expériences, les projets et les liens.
- [portfolio-ci](.agents/skills/portfolio-ci/SKILL.md) pour les vérifications locales et GitHub Actions.

## Hébergement

Le site utilise le préfixe `/Cyril-Salamite/` de GitHub Pages. Les tests valident ce chemin. Le job de publication envoie le build vérifié sur `gh-pages` après un push sur `main`. La migration vers Vercel est prévue ultérieurement.
