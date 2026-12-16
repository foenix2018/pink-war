# Fluidité en mode écran et en VR

Sur PC, tablette tactile et iPhone, la résolution interne descend plus tôt si plusieurs images dépassent régulièrement le budget ; le HUD, la géométrie, les textures et les réglages d’ombres ne sont pas modifiés par cette passe. Auto et Équilibré conservent leurs effets, et Ultra conserve sa limite de réduction existante. Les réglages Mac économes existants et le repli WebGL iOS restent en place.

Dans les missions WebXR, la fovéation est ajustée en premier. Si elle est déjà au maximum et que le ralentissement persiste, le jeu peut demander la cadence immédiatement inférieure proposée par le casque (par exemple 90 → 80 → 72 Hz si les trois sont disponibles). Minimum de 72 Hz, aucun changement forcé en absence de l’API ; pas de requête pendant l’inactivité ou si une autre demande est en cours. Les refus n’entraînent pas de tentatives rapprochées.

Validation : mesures synthétiques de temps d’image sur les profils Windows, tablette et iPhone, faux runtime WebXR pour les cadences, la suspension, les refus et les runtimes non compatibles. Aucun FPS mesuré sur appareil physique.
