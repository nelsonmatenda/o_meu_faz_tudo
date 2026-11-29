const labels = ['Serviço', 'Detalhes', 'Contacto'];

interface Props {
  step: number;
}

export default function Steps({ step }: Props) {
  return (
    <ol class="flex items-center gap-2 sm:gap-4" aria-label="Progresso do pedido de orçamento">
      {labels.map((label, index) => {
        const number = index + 1;
        const active = step === number;
        const done = step > number;
        return (
          <li class="flex flex-1 items-center gap-2" aria-current={active ? 'step' : undefined}>
            <span
              class={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold',
                active
                  ? 'border-gold-500 bg-gold-500 text-ink-950'
                  : done
                    ? 'border-gold-500/40 bg-gold-500/10 text-gold-300'
                    : 'border-white/15 text-silver-500',
              ].join(' ')}
            >
              {done ? '✓' : number}
            </span>
            <span
              class={[
                'hidden text-xs font-semibold uppercase tracking-[0.12em] sm:block',
                active ? 'text-white' : 'text-silver-500',
              ].join(' ')}
            >
              {label}
            </span>
            {index < labels.length - 1 && <span class="ml-auto h-px flex-1 bg-white/10" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
