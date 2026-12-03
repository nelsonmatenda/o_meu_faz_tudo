export type TrabalhoCategoria = 'canalizacao' | 'eletricidade' | 'avac' | 'montagens';

export const categoriaLabels: Record<TrabalhoCategoria, string> = {
  canalizacao: 'Canalização',
  eletricidade: 'Eletricidade',
  avac: 'Climatização',
  montagens: 'Montagens',
};

export const categoriasFiltro: { value: TrabalhoCategoria | 'todos'; label: string }[] = [
  { value: 'todos', label: 'Todos' },
  { value: 'canalizacao', label: 'Canalização' },
  { value: 'eletricidade', label: 'Eletricidade' },
  { value: 'avac', label: 'Climatização' },
  { value: 'montagens', label: 'Montagens' },
];
