---
name: portfolio-content
description: Met à jour la bio, les expériences, les projets et les liens publics du portfolio de Cyril Salamite à partir des sources du propriétaire.
---

# Mettre à jour le contenu

- Rédige le contenu visible en anglais. La bio est dans `frontend/src/page/Home.tsx`, les expériences et projets dans `frontend/src/components/Resume.tsx`, et les contacts dans `frontend/src/components/Footer.tsx`.
- Pour une expérience, reprends les dates, le poste et les missions confirmés par le propriétaire ou son profil public. Pour un projet GitHub, vérifie le README du dépôt indiqué avant de résumer son usage et ses technologies. Utilise l’URL du dépôt pour la carte. Omet les détails qui restent inconnus.
- Modifie le contenu dans la section d’origine. En mode kart, `KartPanel.tsx` reprend cette section à partir de son ancre. Si tu changes un identifiant ou un intitulé de destination, vérifie le menu, les liens directs et les panneaux avec [portfolio-kart](../portfolio-kart/SKILL.md).
- Vérifie le texte et les liens avec les scénarios Playwright de `frontend/tests/`. Ajoute une régression lorsque le changement affecte un parcours.
