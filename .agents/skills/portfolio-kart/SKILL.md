---
name: portfolio-kart
description: Développe le mode kart du portfolio dans Three.js et intègre des modèles glTF créés avec Blender MCP. À utiliser pour le véhicule, le circuit, le décor, la caméra, les destinations ou les performances 3D.
---

# Développer le mode kart

- `frontend/src/components/PortfolioMap.tsx` gère les destinations, les panneaux et le repli sans WebGL. `KartPanel.tsx` affiche le contenu des sections du portfolio. Les destinations et leurs libellés viennent de `kart-stops.ts` et de `frontend/src/sections.ts`.
- `KartScene.tsx` relie React au cycle de vie WebGL. `kart-scene.ts` définit le circuit, la position des arrêts, la caméra et le déplacement. `kart-model.ts` génère le kart et ses roues.
- Utilise Blender MCP pour la création et la retouche d’assets 3D. Consulte [le workflow Blender MCP](references/blender-mcp.md) pour vérifier la connexion, préparer un export et l’intégrer. Les changements de déplacement, de caméra ou d’interface se testent dans le navigateur.

## Préserver les parcours

- Garde les liens directs du portfolio et le dialogue `#map`. Une destination ouvre son panneau à l’arrivée ou immédiatement sans WebGL. Le retour au circuit rend le focus au bouton de destination. Échap ferme d’abord le panneau, puis le dialogue.
- Préserve la préférence `prefers-reduced-motion` et les commandes en portrait à 320 px. Si le tracé change, vérifie que chaque arrêt correspond à son panneau et que les panneaux restent lisibles.
- Libère les ressources GPU et les rappels de rendu à la fermeture ou à la perte du contexte WebGL. Si tu ajoutes un chargement asynchrone, traite l’échec et l’arrivée tardive d’un asset après fermeture. Les panneaux doivent rester accessibles pendant le chargement.

## Vérifier

Utilise [portfolio-ci](../portfolio-ci/SKILL.md) et les scénarios dans `frontend/tests/portfolio.spec.ts`. Ajoute une régression pour tout parcours modifié. Pour un changement visuel, examine aussi le rendu du navigateur sur ordinateur et en portrait, au départ et pendant un trajet. Vérifie le chargement de tout nouvel asset sous `/Cyril-Salamite/`.
