# Portfolio Cyril Salamite

Le portfolio est un site statique React, TypeScript et Vite dans `frontend/`. Le thème Tailwind CSS est défini dans `frontend/src/index.css`. Garde les textes du site en anglais et appuie-toi sur les sources fournies par le propriétaire pour les expériences et les projets.

## Skills du dépôt

- [portfolio-kart](.agents/skills/portfolio-kart/SKILL.md) pour le kart, le circuit, la caméra, les destinations et les assets 3D réalisés avec Blender MCP.
- [portfolio-content](.agents/skills/portfolio-content/SKILL.md) pour la bio, les expériences, les projets et les liens publics.
- [portfolio-ci](.agents/skills/portfolio-ci/SKILL.md) pour les vérifications locales et GitHub Actions.

## Navigation

Les ancres HTML donnent accès au portfolio depuis le menu principal et les liens directs. Le lien `#map` ouvre le mode kart, dont les boutons de destination affichent les mêmes sections dans des panneaux. Préserve l’accès au contenu sans WebGL et la navigation au clavier.

## Vérifications

- Utilise la version de Node indiquée dans `.nvmrc`. Depuis `frontend/`, installe les dépendances avec `npm ci` et Chromium avec `npx playwright install chromium`.
- Avant de livrer une modification, exécute `npm run check`. La commande lance ESLint, TypeScript et Playwright sur un build de production.
- Ajoute un test de régression lorsqu’une modification affecte un parcours du portfolio. Les tests navigateur sont dans `frontend/tests/`.

## Hébergement

Le site utilise le préfixe `/Cyril-Salamite/` de GitHub Pages. Les tests valident ce chemin. Le job de publication envoie le build vérifié sur `gh-pages` après un push sur `main`. La migration vers Vercel est prévue ultérieurement.
