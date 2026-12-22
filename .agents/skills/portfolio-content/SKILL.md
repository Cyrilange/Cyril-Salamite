---
name: portfolio-content
description: Met à jour les expériences, projets, la bio et les liens publics du portfolio de Cyril Salamite à partir de faits et de sources vérifiables.
---

# Mettre à jour le portfolio

- Rédige le contenu visible en anglais. La bio vit dans `frontend/src/page/Home.tsx`, les expériences et projets dans `frontend/src/components/Resume.tsx`, et les contacts dans `frontend/src/components/Footer.tsx`.
- Pour une expérience, reprends les dates, le poste et les missions fournis. Utilise un profil public du propriétaire pour confirmer les informations manquantes. Omet les détails qui restent inconnus.
- Pour un projet lié à GitHub, lis son README. Résume son usage et les technologies confirmées, et utilise l’URL du dépôt pour la carte.
- Vérifie la section et les liens mis à jour avec les tests Playwright dans `frontend/tests`. Étends un scénario lorsque l’ajout introduit un parcours ou un lien à protéger.
