import { site } from '@/data/site';
import { sanitizeInput, sanitizeQuoteDraft } from '@/lib/sanitize';
import { validateWhatsApp } from '@/lib/validation';
import type { QuoteDraft } from '@/types/orcamento';

export function whatsappUrl(message: string): string {
  const cleanPhone = site.whatsapp.replace(/\D/g, '');
  const cleanMessage = sanitizeInput(message, { multiline: true, maxLength: 1500 });
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(cleanMessage)}`;
}

export const generalWhatsApp = whatsappUrl(
  'Bom dia. Gostaria de solicitar um orçamento para uma reparação. Obrigado.',
);

export function quoteWhatsAppMessage(draft: Partial<QuoteDraft>): string {
  const clean = sanitizeQuoteDraft(draft);
  const lines = [
    'Bom dia. Gostaria de solicitar um orçamento.',
    clean.servico ? `Serviço: ${clean.servico}` : '',
    clean.localidade ? `Localidade: ${clean.localidade}` : '',
    clean.descricao ? `Descrição: ${clean.descricao.slice(0, 700)}` : '',
    clean.nome ? `Nome: ${clean.nome}` : '',
    clean.telemovel ? `Contacto: ${clean.indicador || '+351'} ${clean.telemovel}` : '',
    clean.urgente ? 'Situação urgente: sim' : '',
    'Envio as fotografias nesta conversa.',
  ].filter(Boolean);

  return whatsappUrl(lines.join('\n'));
}

export function quoteWhatsAppUrl(draft: Partial<QuoteDraft>): string | null {
  const clean = sanitizeQuoteDraft(draft);
  const errors = validateWhatsApp(clean);
  if (Object.keys(errors).length > 0) {
    return null;
  }
  return quoteWhatsAppMessage(clean);
}
