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
          <li
            key={label}
            class={[
              'flex items-center gap-2.5',
              index < labels.length - 1 ? 'flex-1' : 'shrink-0',
            ].join(' ')}
            aria-current={active ? 'step' : undefined}
          >
            <span
              class={[
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition-colors duration-200',
                active
                  ? 'border-gold-500 bg-gold-500 text-ink-950'
                  : done
                    ? 'border-gold-500/40 bg-gold-500/12 text-gold-300'
                    : 'border-white/15 bg-ink-900 text-silver-400',
              ].join(' ')}
            >
              {done ? (
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              ) : (
                `0${number}`
              )}
            </span>
            <span
              class={[
                'whitespace-nowrap text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-200',
                active
                  ? 'text-white'
                  : done
                    ? 'hidden text-silver-300 sm:block'
                    : 'hidden text-silver-500 sm:block',
              ].join(' ')}
            >
              {label}
            </span>
            {index < labels.length - 1 && (
              <span
                class={[
                  'h-px flex-1 transition-colors duration-200',
                  done ? 'bg-gold-500/45' : 'bg-white/10',
                ].join(' ')}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
