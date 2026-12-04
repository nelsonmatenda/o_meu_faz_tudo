export type LocationTier = 'local' | 'orcamento';

export type Location = {
  name: string;
  kind: 'cidade' | 'freguesia' | 'praia';
  tier: LocationTier;
  /** Posição relativa no mapa esquemático (0–100). */
  x: number;
  y: number;
};

export const localLocations: Location[] = [
  { name: 'Aveiro', kind: 'cidade', tier: 'local', x: 50, y: 49 },
  { name: 'Ílhavo', kind: 'cidade', tier: 'local', x: 44, y: 59 },
  { name: 'Gafanha da Nazaré', kind: 'freguesia', tier: 'local', x: 39, y: 52 },
  { name: 'Praia da Vagueira', kind: 'praia', tier: 'local', x: 37, y: 69 },
  { name: 'Vagos', kind: 'cidade', tier: 'local', x: 49, y: 73 },
  { name: 'Oliveira do Bairro', kind: 'cidade', tier: 'local', x: 36, y: 36 },
  { name: 'Esgueira', kind: 'freguesia', tier: 'local', x: 58, y: 40 },
  { name: 'São Bernardo', kind: 'freguesia', tier: 'local', x: 56, y: 56 },
];

export const distantLocations: Location[] = [
  { name: 'Porto', kind: 'cidade', tier: 'orcamento', x: 18, y: 24 },
  { name: 'Coimbra', kind: 'cidade', tier: 'orcamento', x: 84, y: 58 },
  { name: 'Braga', kind: 'cidade', tier: 'orcamento', x: 24, y: 12 },
  { name: 'Guimarães', kind: 'cidade', tier: 'orcamento', x: 74, y: 12 },
  { name: 'Viseu', kind: 'cidade', tier: 'orcamento', x: 82, y: 27 },
  { name: 'Figueira da Foz', kind: 'cidade', tier: 'orcamento', x: 16, y: 61 },
  { name: 'Leiria', kind: 'cidade', tier: 'orcamento', x: 18, y: 80 },
  { name: 'Santarém', kind: 'cidade', tier: 'orcamento', x: 80, y: 78 },
  { name: 'Lisboa', kind: 'cidade', tier: 'orcamento', x: 26, y: 92 },
  { name: 'Setúbal', kind: 'cidade', tier: 'orcamento', x: 72, y: 92 },
];

export const locations: Location[] = [...localLocations, ...distantLocations];

/** Áreas da zona base (~30 km de Aveiro), usadas no rodapé local. */
export const servedAreas = localLocations.map((location) => location.name);

/** Lista completa (zona base + principais cidades sob orçamento) para sugestões do formulário. */
export const allServedAreas = locations.map((location) => location.name);
