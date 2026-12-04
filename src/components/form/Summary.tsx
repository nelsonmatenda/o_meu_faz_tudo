import type { QuoteDraft } from '@/types/orcamento';

interface Props {
  draft: QuoteDraft;
  photoCount: number;
}

export default function Summary({ draft, photoCount }: Props) {
  const rows = [
    ['Serviço', draft.servico || 'Não indicado'],
    ['Localidade', draft.localidade || 'Não indicado'],
    ['Urgência', draft.urgente ? 'Sim, situação urgente' : 'Não'],
    ['Fotografias', photoCount ? `${photoCount} fotografia(s)` : 'Sem fotografias'],
    ['Nome', draft.nome || 'Não indicado'],
    ['Telemóvel', draft.telemovel ? `${draft.indicador || '+351'} ${draft.telemovel}` : 'Não indicado'],
  ];

  return (
    <div class="rounded-xl border border-white/10 bg-ink-900 p-4">
      <p class="text-xs font-semibold uppercase tracking-[0.14em] text-gold-400">Resumo do pedido</p>
      <dl class="mt-3 space-y-2 text-sm">
        {rows.map(([label, value]) => (
          <div class="flex items-start justify-between gap-4" key={label}>
            <dt class="text-silver-500">{label}</dt>
            <dd class="max-w-[65%] text-right text-silver-300">{value}</dd>
          </div>
        ))}
      </dl>
      {draft.descricao && (
        <div class="mt-3 border-t border-white/10 pt-3">
          <p class="text-xs text-silver-500">Descrição</p>
          <p class="mt-1 line-clamp-3 text-sm text-silver-300">{draft.descricao}</p>
        </div>
      )}
    </div>
  );
}
