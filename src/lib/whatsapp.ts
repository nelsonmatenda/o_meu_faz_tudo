import { site } from '@/data/site';
import type { QuoteDraft } from '@/types/orcamento';

export function whatsappUrl(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const generalWhatsApp = whatsappUrl(
  'Bom dia. Gostaria de solicitar um orçamento para uma reparação. Obrigado.',
);

export function quoteWhatsAppMessage(draft: Partial<QuoteDraft>): string {
  const lines = [
    'Bom dia. Gostaria de solicitar um orçamento.',
    draft.servico ? `Serviço: ${draft.servico}` : '',
    draft.localidade ? `Localidade: ${draft.localidade}` : '',
    draft.descricao ? `Descrição: ${draft.descricao.slice(0, 700)}` : '',
    draft.nome ? `Nome: ${draft.nome}` : '',
    draft.urgente ? 'Situação urgente: sim' : '',
    'Envio as fotografias nesta conversa.',
  ].filter(Boolean);

  return whatsappUrl(lines.join('\n'));
}

export function quoteWhatsAppUrl(draft: Partial<QuoteDraft>): string {
  return quoteWhatsAppMessage(draft);
}
