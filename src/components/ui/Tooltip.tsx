import { useEffect, useRef, useState } from 'preact/hooks';

interface Props {
  id: string;
  label: string;
  content: string;
}

export default function Tooltip({ id, label, content }: Props) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setPinned(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setPinned(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  return (
    <span
      ref={containerRef}
      class="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => {
        if (!pinned) setOpen(false);
      }}
    >
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onClick={(event) => {
          event.preventDefault();
          setPinned((prev) => {
            const next = !prev;
            setOpen(next);
            return next;
          });
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          if (!pinned) setOpen(false);
        }}
        class={[
          'inline-flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400',
          open
            ? 'border-gold-500/70 bg-gold-500/15 text-gold-300'
            : 'border-white/15 bg-ink-900 text-silver-400 hover:border-gold-500/50 hover:text-gold-300',
        ].join(' ')}
      >
        ?
      </button>

      {open && (
        <span
          id={id}
          role="tooltip"
          class="absolute bottom-full left-1/2 z-40 mb-2.5 w-64 max-w-[calc(100vw-3rem)] -translate-x-1/2 rounded-lg border border-gold-500/35 bg-ink-900/95 p-3 text-left text-xs font-normal leading-relaxed text-silver-200 shadow-2xl backdrop-blur-md sm:left-0 sm:w-72 sm:translate-x-0"
        >
          {content}
        </span>
      )}
    </span>
  );
}
