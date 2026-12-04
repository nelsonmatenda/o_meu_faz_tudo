import type { QuoteDraft } from '@/types/orcamento';
import { DEFAULT_PHONE_CODE } from '@/data/phoneCodes';

export interface SanitizeOptions {
  multiline?: boolean;
  maxLength?: number;
}

const CONTROL_AND_BIDI_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g;
const HTML_TAG_RE = /<[^>]*>/g;
const DANGEROUS_SCHEME_RE = /(?:javascript|data|vbscript)\s*:/gi;

export function sanitizeInput(value: unknown, options: SanitizeOptions = {}): string {
  if (typeof value !== 'string') return '';

  const { multiline = false, maxLength } = options;

  let cleaned = value
    .replace(CONTROL_AND_BIDI_RE, '')
    .replace(HTML_TAG_RE, '')
    .replace(DANGEROUS_SCHEME_RE, '');

  if (multiline) {
    cleaned = cleaned
      .replace(/\r\n?/g, '\n')
      .replace(/[^\S\n]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  } else {
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
  }

  if (typeof maxLength === 'number' && maxLength > 0 && cleaned.length > maxLength) {
    cleaned = cleaned.slice(0, maxLength).trim();
  }

  return cleaned;
}

export function sanitizeCountryCode(value: unknown): string {
  if (typeof value !== 'string') return DEFAULT_PHONE_CODE;
  const trimmed = sanitizeInput(value, { maxLength: 10 }).replace(/^00/, '+');
  if (!trimmed) return '';
  const digits = trimmed.replace(/\D/g, '').slice(0, 4);
  if (!digits) return trimmed.startsWith('+') ? '+' : '';
  return `+${digits}`;
}

export function sanitizeQuoteDraft(draft: Partial<QuoteDraft>): QuoteDraft {
  return {
    servico: sanitizeInput(draft.servico, { maxLength: 100 }),
    localidade: sanitizeInput(draft.localidade, { maxLength: 100 }),
    descricao: sanitizeInput(draft.descricao, { multiline: true, maxLength: 1200 }),
    urgente: Boolean(draft.urgente),
    nome: sanitizeInput(draft.nome, { maxLength: 100 }),
    indicador: sanitizeCountryCode(draft.indicador),
    telemovel: sanitizeInput(draft.telemovel, { maxLength: 25 }),
    consentimento: Boolean(draft.consentimento),
  };
}
