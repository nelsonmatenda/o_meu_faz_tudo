import { useEffect } from 'preact/hooks';

interface Props {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  duration?: number;
  variant?: 'whatsapp' | 'gold';
}

export default function Toast({
  open,
  title,
  description,
  onClose,
  duration = 6000,
  variant = 'whatsapp',
}: Props) {
  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(onClose, duration);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, duration, onClose, title, description]);

  if (!open) return null;

  const isWhatsapp = variant === 'whatsapp';

  return (
    <div
      class="fixed inset-x-4 bottom-5 z-50 sm:left-auto sm:right-6 sm:bottom-6 sm:w-full sm:max-w-sm"
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      <div class="flex items-start gap-3.5 rounded-[var(--radius-card)] border border-white/15 bg-ink-850/95 p-4 shadow-2xl backdrop-blur-md">
        <span
          class={[
            'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border',
            isWhatsapp
              ? 'border-wa-500/40 bg-wa-500/15 text-wa-500'
              : 'border-gold-500/40 bg-gold-500/15 text-gold-400',
          ].join(' ')}
          aria-hidden="true"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </span>

        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-white">{title}</p>
          {description && (
            <p class="mt-1 text-xs leading-relaxed text-silver-400">{description}</p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar notificação"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-silver-400 transition hover:bg-white/10 hover:text-white"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
