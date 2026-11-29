import type { QuoteDraft } from '@/types/orcamento';

export type QuoteErrors = Partial<Record<keyof QuoteDraft, string>>;

export function normalizePhone(value: string): string {
  const digits = value.replace(/[^\d+]/g, '');
  if (digits.startsWith('00351')) return `+351${digits.slice(5)}`;
  if (digits.startsWith('351')) return `+${digits}`;
  if (digits.startsWith('+351')) return digits;
  return `+351${digits}`;
}

export function isValidPhone(value: string): boolean {
  const normalized = normalizePhone(value);
  return /^\+351[29]\d{8}$/.test(normalized);
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').replace(/^351/, '').slice(0, 9);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

export function validateStep(step: number, draft: QuoteDraft): QuoteErrors {
  const errors: QuoteErrors = {};

  if (step === 1) {
    if (!draft.servico) errors.servico = 'Selecione o serviço pretendido.';
  }

  if (step === 2) {
    if (draft.localidade.trim().length < 2) {
      errors.localidade = 'Indique a localidade ou freguesia.';
    }
    if (draft.descricao.trim().length < 20) {
      errors.descricao = 'Descreva a situação com pelo menos 20 caracteres.';
    }
    if (draft.descricao.length > 1200) {
      errors.descricao = 'A descrição não pode exceder 1200 caracteres.';
    }
  }

  if (step === 3) {
    if (draft.nome.trim().length < 2) {
      errors.nome = 'Indique o seu nome.';
    }
    if (!isValidPhone(draft.telemovel)) {
      errors.telemovel = 'Introduza um número português válido (ex.: 912 345 678).';
    }
    if (!draft.consentimento) {
      errors.consentimento = 'É necessário aceitar a política de privacidade.';
    }
  }

  return errors;
}

export function validateAll(draft: QuoteDraft): QuoteErrors {
  return {
    ...validateStep(1, draft),
    ...validateStep(2, draft),
    ...validateStep(3, draft),
  };
}
