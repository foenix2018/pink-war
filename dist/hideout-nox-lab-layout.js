// Données du laboratoire de NOX-1 (aile « Laboratoire et ingénierie ») : sans Three, lisibles par la navigation et les tests.
export const NOX_LAB = Object.freeze({
  room: 'aegis-engineering', bounds: Object.freeze([11.15, 2.25, 26.8, 11.35]),
  table: Object.freeze({ x: 18.5, z: 5.6, w: 3.2, d: 1.15, top: .94 }),
  station: Object.freeze({ id: 'quarter-nox-lab', name: 'Laboratoire de NOX', action: 'Parler à NOX', x: 18.5, z: 4.3, radius: 1.55 }),
  glb: './assets/nox/nox-lab.glb', loadDistance: 24
});
// Volumes pleins du labo (navigation) : la table, la servante, le support d'endosquelette, le rayonnage et les caisses.
export const NOX_LAB_COLLIDERS = Object.freeze([
  { kind: 'AEGIS / table de fabrication NOX', x: 18.5, z: 5.6, w: 3.2, d: 1.15, h: .98 },
  { kind: 'AEGIS / servante d\'outils', x: 21.7, z: 4.1, w: .95, d: .55, h: .9 },
  { kind: 'AEGIS / support d\'endosquelette', x: 13.6, z: 5.2, w: .9, d: .9, h: 1.9 },
  { kind: 'AEGIS / rayonnage de pièces', x: 26.5, z: 10.3, w: .5, d: 1.9, h: 2.1 },
  { kind: 'AEGIS / caisses de pièces', x: 12.4, z: 10.4, w: 1.2, d: .9, h: 1.0 }
]);
