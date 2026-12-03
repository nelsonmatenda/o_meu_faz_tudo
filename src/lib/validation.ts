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

export function validateField<K extends keyof QuoteDraft>(
  field: K,
  draft: QuoteDraft,
): string | undefined {
  switch (field) {
    case 'servico': {
      if (!draft.servico.trim()) {
        return 'Selecione o serviço pretendido.';
      }
      return undefined;
    }

    case 'localidade': {
      const value = draft.localidade.trim();
      if (!value) {
        return 'Indique a localidade ou freguesia.';
      }
      if (value.length < 2) {
        return 'A localidade deve ter pelo menos 2 caracteres.';
      }
      if (value.length > 100) {
        return 'A localidade não pode exceder 100 caracteres.';
      }
      if (!/[a-zA-ZÀ-ÿ]{2,}/.test(value)) {
        return 'Introduza uma localidade válida (ex.: Aveiro, Ílhavo).';
      }
      return undefined;
    }

    case 'descricao': {
      const value = draft.descricao.trim();
      if (!value) {
        return 'Descreva a situação pretendida.';
      }
      if (value.length < 20) {
        const missing = 20 - value.length;
        return `Descreva a situação com pelo menos 20 caracteres (faltam ${missing}).`;
      }
      if (draft.descricao.length > 1200) {
        return 'A descrição não pode exceder 1200 caracteres.';
      }
      return undefined;
    }

    case 'nome': {
      const value = draft.nome.trim();
      if (!value) {
        return 'Indique o seu nome.';
      }
      if (value.length < 2) {
        return 'O nome deve ter pelo menos 2 caracteres.';
      }
      if (value.length > 100) {
        return 'O nome não pode exceder 100 caracteres.';
      }
      if (!/^[a-zA-ZÀ-ÿ][a-zA-ZÀ-ÿ\s'.-]*$/.test(value) || !/[a-zA-ZÀ-ÿ]{2,}/.test(value)) {
        return 'Introduza um nome válido (apenas letras).';
      }
      return undefined;
    }

    case 'telemovel': {
      const digits = draft.telemovel.replace(/\D/g, '');
      if (!digits) {
        return 'Introduza o seu número de telemóvel.';
      }
      if (!isValidPhone(draft.telemovel)) {
        return 'Introduza um número português válido (ex.: 912 345 678).';
      }
      return undefined;
    }

    case 'consentimento': {
      if (!draft.consentimento) {
        return 'É necessário aceitar a política de privacidade.';
      }
      return undefined;
    }

    default:
      return undefined;
  }
}

export function validateStep(step: number, draft: QuoteDraft): QuoteErrors {
  const errors: QuoteErrors = {};

  if (step === 1) {
    const servicoError = validateField('servico', draft);
    if (servicoError) errors.servico = servicoError;
  }

  if (step === 2) {
    const localidadeError = validateField('localidade', draft);
    const descricaoError = validateField('descricao', draft);
    if (localidadeError) errors.localidade = localidadeError;
    if (descricaoError) errors.descricao = descricaoError;
  }

  if (step === 3) {
    const nomeError = validateField('nome', draft);
    const telemovelError = validateField('telemovel', draft);
    const consentimentoError = validateField('consentimento', draft);
    if (nomeError) errors.nome = nomeError;
    if (telemovelError) errors.telemovel = telemovelError;
    if (consentimentoError) errors.consentimento = consentimentoError;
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

export function validateWhatsApp(draft: QuoteDraft): QuoteErrors {
  const errors: QuoteErrors = {};

  const servicoError = validateField('servico', draft);
  const localidadeError = validateField('localidade', draft);
  const descricaoError = validateField('descricao', draft);
  const nomeError = validateField('nome', draft);

  if (servicoError) errors.servico = servicoError;
  if (localidadeError) errors.localidade = localidadeError;
  if (descricaoError) errors.descricao = descricaoError;
  if (nomeError) errors.nome = nomeError;

  if (draft.telemovel.trim().length > 0) {
    const telemovelError = validateField('telemovel', draft);
    if (telemovelError) errors.telemovel = telemovelError;
  }

  return errors;
}
