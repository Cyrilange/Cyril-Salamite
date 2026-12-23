# Blender MCP et Three.js

## Vérifier la connexion

1. Dans la session Codex, repère les outils Blender MCP. Pour le serveur communautaire MCP for Blender, vérifie que l’extension correspondante est active dans Blender et que son serveur a démarré. Inspecte d’abord la scène avec `get_scene_info` ou l’outil de lecture équivalent.
2. Si les outils sont absents, vérifie l’enregistrement avec `codex mcp list`. Le serveur communautaire se déclare avec `codex mcp add blender -- uvx mcp-for-blender`. Recharge la session Codex après modification de la configuration. Suis la procédure du serveur et de son extension pour les détails. [Documentation de MCP for Blender](https://github.com/ahujasid/mcp-for-blender#installation)
3. Si le serveur est listé mais que l’inspection échoue, vérifie l’extension et le port dans Blender. Sur Windows avec Codex dans WSL, vérifie où tourne chaque service et quel chemin est visible depuis Blender avant d’exporter. Blender et le serveur MCP peuvent tous deux tourner dans WSL pour utiliser la boucle locale.

Sans connexion, avance sur les tâches Three.js, les critères d’intégration ou l’examen des assets disponibles. Indique les opérations Blender qui restent à vérifier.

## Créer et exporter

- Pars de la scène ouverte ou de la source fournie. Inspecte les objets, les collections, les matériaux et les dimensions avant de retoucher. Pour une refonte, commence par un modèle simple afin de vérifier les proportions dans la caméra de suivi.
- Conserve le `.blend` comme source éditable. Exporte la sélection ou la collection utile en glTF binaire (`.glb`). Vérifie les normales, les matériaux et la présence des textures dans l’export. Garde des noms et des pivots stables pour les pièces animées, comme les quatre roues.
- Le kart actuel avance vers son axe local `+Z` dans Three.js et ses pneus touchent le sol à `Y = 0` avant mise à l’échelle. Vérifie ces repères après l’export et corrige l’orientation dans le modèle ou dans son groupe parent. Contrôle le rayon des roues et l’axe de rotation utilisé pour le roulement.
- Pour du décor répété, compare l’export de pièces réutilisables à un seul mesh lorsqu’ils couvrent le même besoin. Mesure la taille transférée, le nombre de triangles et les appels de rendu avant d’ajouter des détails ou des textures haute résolution.

## Intégrer par étapes

Pour une refonte du kart et du circuit, commence par faire un aller-retour sur un seul asset. Importe le premier `.glb` via Vite et charge-le avec `GLTFLoader` côté scène. Vérifie le modèle à l’arrêt et en déplacement sur le tracé existant avant de passer au décor ou à la piste. Le modèle procédural fournit un point de comparaison et peut servir pendant le chargement ou en cas d’erreur.

Si le tracé change, aligne la géométrie visible et la courbe de déplacement définie dans `kart-scene.ts`. Contrôle les points d’arrêt, les panneaux et le cadrage sur un tour complet. Compare le poids du build et le rendu sur ordinateur et en portrait avant d’ajuster les détails, l’éclairage ou les ombres.
