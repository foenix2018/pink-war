# Niveau 1 — Architecture et distribution, passe A
Base avant : e30ce5bf768a85f939baa04bd322e82ebfdb8142.
- Huit immeubles de Vesper, 43 niveaux de plancher existants, 962 fenêtres dont 310 intactes. Sur une sélection de baies intactes en étage : appuis et larmiers métalliques, ouvertures cassées préservées.
- Caserne : couverture industrielle shed sur la remise, couverture à deux pentes sur l'aile technique. Archives : couverture voûtée et serre à toit vitré, charpente triangulée.
- Distribution : deux bancs (vestiaires et accueil), armoire de salle de veille ; colliders ajoutés au layout autoritatif. Aucun mur ou objectif déplacé.
- Ressources CC0 de référence (pas d'import vérifié) : [Poly Haven Shelf 01](https://polyhaven.com/a/Shelf_01), [Vintage Wooden Drawer 01](https://polyhaven.com/a/vintage_wooden_drawer_01), [Office Lobby and Building Facilities](https://3dassets.dev/packs/office-lobby-and-facilities), [City Courthouse and Records Office](https://3dassets.dev/packs/city-courthouse-and-records-office), [Evidence shelving rack](https://3dassets.dev/assets/police-station-and-detective-office-evidence-shelving--c377c443). Les textures locales déjà présentes sont conservées.
- Tests : {
  "nav": [
    {
      "zone": 0,
      "old": 3050,
      "after": 3033,
      "targets": 8,
      "previouslyReachable": 8,
      "afterReachable": 8,
      "lost": 0
    },
    {
      "zone": 1,
      "old": 5359,
      "after": 5349,
      "targets": 7,
      "previouslyReachable": 7,
      "afterReachable": 7,
      "lost": 0
    }
  ],
  "qa": [
    {
      "low": true,
      "ext": {
        "roofSections": 4,
        "roofPanels": 17,
        "windowFittings": 0,
        "serviceDetails": 8,
        "batches": 4,
        "triangles": 5670
      },
      "urban": {
        "roofSections": 0,
        "roofPanels": 0,
        "windowFittings": 82,
        "serviceDetails": 0,
        "batches": 3,
        "triangles": 5904
      },
      "invalid": 0
    },
    {
      "low": false,
      "ext": {
        "roofSections": 4,
        "roofPanels": 17,
        "windowFittings": 0,
        "serviceDetails": 8,
        "batches": 4,
        "triangles": 12726
      },
      "urban": {
        "roofSections": 0,
        "roofPanels": 0,
        "windowFittings": 82,
        "serviceDetails": 0,
        "batches": 3,
        "triangles": 8528
      },
      "invalid": 0
    }
  ]
}
- Ne constitue pas une distribution entièrement repensée des 43 étages ni une validation de rendu navigateur. Les portes et objectifs sont inchangés. Comparateur campagne : extensions du M01 seulement, pas les immeubles du noyau.
