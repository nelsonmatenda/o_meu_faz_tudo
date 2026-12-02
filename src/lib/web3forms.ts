import type { QuoteDraft } from '@/types/orcamento';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type LeadPayload = QuoteDraft & {
  fotos: string[];
  pagina: string;
  fotosFalhadas?: number;
};

function isMockMode(): boolean {
  const key = import.meta.env.PUBLIC_WEB3FORMS_ACCESS_KEY ?? '';
  return !key || key.startsWith('mock');
}

export async function submitLead(payload: LeadPayload): Promise<void> {
  if (isMockMode()) {
    await wait(900);
    console.info('[MOCK] Pedido de orçamento (nenhum email foi enviado):', payload);
    return;
  }

  const response = await fetch('https://api.web3forms.com/submit', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      access_key: import.meta.env.PUBLIC_WEB3FORMS_ACCESS_KEY,
      subject: `[Orçamento] ${payload.servico} - ${payload.localidade}${payload.urgente ? ' - URGENTE' : ''}`,
      from_name: 'Website O Meu Faz-Tudo',
      botcheck: '',
      'Serviço': payload.servico,
      'Localidade': payload.localidade,
      'Descrição': payload.descricao,
      'Nome': payload.nome,
      'Telemóvel': payload.telemovel,
      'Fotografias': payload.fotos.length ? payload.fotos.join('\n') : 'Sem fotografias',
      'Fotografias falhadas': payload.fotosFalhadas ?? 0,
      'Consentimento RGPD': 'Sim',
      'Origem': payload.pagina,
    }),
  });

  const json = (await response.json()) as { success?: boolean; message?: string };
  if (!response.ok || !json.success) {
    throw new Error(json.message ?? 'Não foi possível enviar o pedido.');
  }
}
