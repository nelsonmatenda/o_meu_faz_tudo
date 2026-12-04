export type QuoteDraft = {
  servico: string;
  localidade: string;
  descricao: string;
  urgente: boolean;
  nome: string;
  indicador: string;
  telemovel: string;
  consentimento: boolean;
};

export type PhotoItem = {
  id: string;
  file: File;
  preview: string;
  status: 'pendente' | 'a-comprimir' | 'a-enviar' | 'concluida' | 'erro';
  progress: number;
  url?: string;
};

export type SubmitState =
  | { status: 'idle' }
  | { status: 'enviando'; etapa: string; progresso?: number }
  | { status: 'sucesso' }
  | { status: 'erro'; mensagem: string; whatsapp: string | null };
