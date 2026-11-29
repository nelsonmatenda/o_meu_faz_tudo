export type Location = {
  name: string;
  kind: 'cidade' | 'freguesia' | 'praia';
  /** Posição relativa no mapa esquemático (0–100). */
  x: number;
  y: number;
};

export const locations: Location[] = [
  { name: 'Aveiro', kind: 'cidade', x: 50, y: 48 },
  { name: 'Ílhavo', kind: 'cidade', x: 44, y: 64 },
  { name: 'Gafanha da Nazaré', kind: 'freguesia', x: 38, y: 76 },
  { name: 'Praia da Vagueira', kind: 'praia', x: 30, y: 88 },
  { name: 'Vagos', kind: 'cidade', x: 40, y: 92 },
  { name: 'Oliveira do Bairro', kind: 'cidade', x: 28, y: 28 },
  { name: 'Esgueira', kind: 'freguesia', x: 62, y: 42 },
  { name: 'São Bernardo', kind: 'freguesia', x: 58, y: 56 },
];

export const servedAreas = locations.map((location) => location.name);
