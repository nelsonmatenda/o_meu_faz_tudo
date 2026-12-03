import { site } from '@/data/site';
import { validateWhatsApp } from '@/lib/validation';
import type { QuoteDraft } from '@/types/orcamento';

export function whatsappUrl(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const generalWhatsApp = whatsappUrl(
  'Bom dia. Gostaria de solicitar um orçamento para uma reparação. Obrigado.',
);

function toNormalizedDraft(draft: Partial<QuoteDraft>): QuoteDraft {
  return {
    servico: draft.servico?.trim() ?? '',
    localidade: draft.localidade?.trim() ?? '',
    descricao: draft.descricao?.trim() ?? '',
    urgente: Boolean(draft.urgente),
    nome: draft.nome?.trim() ?? '',
    telemovel: draft.telemovel?.trim() ?? '',
    consentimento: Boolean(draft.consentimento),
  };
}

export function quoteWhatsAppMessage(draft: Partial<QuoteDraft>): string {
  const clean = toNormalizedDraft(draft);
  const lines = [
    'Bom dia. Gostaria de solicitar um orçamento.',
    clean.servico ? `Serviço: ${clean.servico}` : '',
    clean.localidade ? `Localidade: ${clean.localidade}` : '',
    clean.descricao ? `Descrição: ${clean.descricao.slice(0, 700)}` : '',
    clean.nome ? `Nome: ${clean.nome}` : '',
    clean.urgente ? 'Situação urgente: sim' : '',
    'Envio as fotografias nesta conversa.',
  ].filter(Boolean);

  return whatsappUrl(lines.join('\n'));
}

export function quoteWhatsAppUrl(draft: Partial<QuoteDraft>): string | null {
  const clean = toNormalizedDraft(draft);
  const errors = validateWhatsApp(clean);
  if (Object.keys(errors).length > 0) {
    return null;
  }
  return quoteWhatsAppMessage(clean);
}
