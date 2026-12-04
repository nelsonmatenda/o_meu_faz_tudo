import type { QuoteDraft } from '@/types/orcamento';
import { DEFAULT_PHONE_CODE } from '@/data/phoneCodes';

export type QuoteErrors = Partial<Record<keyof QuoteDraft, string>>;

export function normalizeCountryCode(value: string): string {
  const trimmed = value.trim().replace(/^00/, '+');
  const digits = trimmed.replace(/\D/g, '').slice(0, 4);
  if (!digits) return '';
  return `+${digits}`;
}

export function isValidCountryCode(value: string): boolean {
  const normalized = normalizeCountryCode(value);
  return /^\+[1-9]\d{0,3}$/.test(normalized);
}

export function formatCountryCodeInput(value: string): string {
  const trimmed = value.trim().replace(/^00/, '+');
  const digits = trimmed.replace(/\D/g, '').slice(0, 4);
  if (!digits) return trimmed.includes('+') ? '+' : '';
  return `+${digits}`;
}

export function normalizePhone(value: string, countryCode = DEFAULT_PHONE_CODE): string {
  const code = isValidCountryCode(countryCode) ? normalizeCountryCode(countryCode) : DEFAULT_PHONE_CODE;
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, '');
  if (!digits) return '';

  if (code === DEFAULT_PHONE_CODE) {
    if (trimmed.startsWith('+351')) return `+${digits}`;
    if (trimmed.startsWith('00351')) return `+351${digits.slice(5)}`;
    if (digits.startsWith('351') && digits.length === 12) return `+${digits}`;
    return `${code}${digits}`;
  }

  return `${code}${digits}`;
}

export function isValidPhone(value: string, countryCode = DEFAULT_PHONE_CODE): boolean {
  if (!isValidCountryCode(countryCode)) return false;
  const code = normalizeCountryCode(countryCode);
  const codeDigits = code.slice(1);
  const trimmed = value.trim();
  let digits = trimmed.replace(/\D/g, '');

  if (code === DEFAULT_PHONE_CODE) {
    if (trimmed.startsWith('+351') || trimmed.startsWith('00351') || (digits.startsWith('351') && digits.length === 12)) {
      digits = digits.replace(/^00351|^351/, '');
    }
    return /^[29]\d{8}$/.test(digits);
  }

  if (digits.length < 6 || digits.length > 14) return false;
  if (codeDigits.length + digits.length < 7 || codeDigits.length + digits.length > 15) return false;
  if (/^0+$/.test(digits)) return false;
  return true;
}

export function formatPhone(value: string, countryCode = DEFAULT_PHONE_CODE): string {
  const code = isValidCountryCode(countryCode) ? normalizeCountryCode(countryCode) : DEFAULT_PHONE_CODE;

  if (code === DEFAULT_PHONE_CODE) {
    let digits = value.replace(/\D/g, '');
    if (digits.startsWith('351') && digits.length > 9) {
      digits = digits.slice(3);
    }
    digits = digits.slice(0, 9);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)} ${digits.slice(3)}`;
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }

  const maxNationalDigits = Math.max(6, Math.min(14, 15 - code.slice(1).length));
  const digits = value.replace(/\D/g, '').slice(0, maxNationalDigits);
  return digits.replace(/(\d{3})(?=\d)/g, '$1 ').trim();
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

    case 'indicador': {
      const raw = draft.indicador.trim();
      if (!raw || raw === '+') {
        return 'Indique o indicador do país (ex.: +351, +55, +44).';
      }
      if (!isValidCountryCode(raw)) {
        return 'Indicador inválido. Utilize o formato + e 1 a 4 dígitos (ex.: +351, +55).';
      }
      return undefined;
    }

    case 'telemovel': {
      const digits = draft.telemovel.replace(/\D/g, '');
      if (!digits) {
        return 'Introduza o seu número de telemóvel.';
      }
      const code = normalizeCountryCode(draft.indicador);
      if (!isValidCountryCode(code)) {
        return undefined;
      }
      if (!isValidPhone(draft.telemovel, code)) {
        if (code === DEFAULT_PHONE_CODE) {
          return 'Introduza um número português válido (ex.: 912 345 678).';
        }
        return 'Introduza um número válido para o indicador selecionado (entre 6 e 14 dígitos).';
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
    const indicadorError = validateField('indicador', draft);
    const telemovelError = validateField('telemovel', draft);
    const consentimentoError = validateField('consentimento', draft);
    if (nomeError) errors.nome = nomeError;
    if (indicadorError) errors.indicador = indicadorError;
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
    const indicadorError = validateField('indicador', draft);
    const telemovelError = validateField('telemovel', draft);
    if (indicadorError) errors.indicador = indicadorError;
    if (telemovelError) errors.telemovel = telemovelError;
  }

  return errors;
}
