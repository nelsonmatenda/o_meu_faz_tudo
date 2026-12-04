import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  DEFAULT_PHONE_CODE,
  PHONE_CODES,
  findPhoneCodeOption,
  isPresetPhoneCode,
} from '@/data/phoneCodes';
import { isValidCountryCode, normalizeCountryCode } from '@/lib/validation';

interface Props {
  indicador: string;
  telemovel: string;
  customMode: boolean;
  hasIndicadorError?: boolean;
  hasPhoneError?: boolean;
  describedBy?: string;
  focusCustomSignal: number;
  onSelectCode: (code: string) => void;
  onEnterCustomMode: () => void;
  onCustomCodeInput: (raw: string) => void;
  onCustomCodeBlur: () => void;
  onPhoneInput: (raw: string) => void;
  onPhoneBlur: () => void;
}

export default function CountryCodeField({
  indicador,
  telemovel,
  customMode,
  hasIndicadorError = false,
  hasPhoneError = false,
  describedBy,
  focusCustomSignal,
  onSelectCode,
  onEnterCustomMode,
  onCustomCodeInput,
  onCustomCodeBlur,
  onPhoneInput,
  onPhoneBlur,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const customInputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const selectedOption = findPhoneCodeOption(indicador);
  const isPortugal = normalizeCountryCode(indicador) === DEFAULT_PHONE_CODE;
  const phonePlaceholder = selectedOption
    ? `Ex.: ${selectedOption.example}`
    : 'Ex.: número sem indicador';
  const hasError = hasIndicadorError || hasPhoneError;

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PHONE_CODES;
    const digitsOnly = q.replace(/[^\d+]/g, '');
    return PHONE_CODES.filter((item) => {
      const matchCountry = item.country.toLowerCase().includes(q);
      const matchIso = item.iso.toLowerCase().includes(q);
      const matchCode =
        item.code.includes(q) || (digitsOnly.length > 0 && item.code.includes(digitsOnly));
      return matchCountry || matchIso || matchCode;
    });
  }, [query]);

  const parsedCustomSearch = useMemo(() => {
    const raw = query.trim();
    if (!raw) return null;
    const candidate = raw.startsWith('+') || raw.startsWith('00') ? raw : `+${raw}`;
    if (!/^(\+|00)?\d{1,4}$/.test(raw)) return null;
    const normalized = normalizeCountryCode(candidate);
    if (!isValidCountryCode(normalized) || isPresetPhoneCode(normalized)) return null;
    return normalized;
  }, [query]);

  useEffect(() => {
    if (focusCustomSignal > 0 && customMode) {
      requestAnimationFrame(() => customInputRef.current?.focus());
    }
  }, [focusCustomSignal, customMode]);

  useEffect(() => {
    if (!open) return;

    const currentIdx = filteredOptions.findIndex((item) => item.code === indicador);
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);

    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });

    const handleOutsideClick = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    return () => document.removeEventListener('pointerdown', handleOutsideClick);
  }, [open]);

  useEffect(() => {
    if (highlightedIndex >= filteredOptions.length) {
      setHighlightedIndex(Math.max(0, filteredOptions.length - 1));
    }
  }, [filteredOptions.length, highlightedIndex]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.children[highlightedIndex] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [highlightedIndex, open]);

  const chooseOption = (code: string) => {
    setOpen(false);
    setQuery('');
    onSelectCode(code);
  };

  const handlePopoverKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      setQuery('');
      requestAnimationFrame(() => triggerRef.current?.focus());
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length,
      );
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length,
      );
      return;
    }

    if (event.key === 'Enter') {
      event.preventDefault();
      const target = filteredOptions[highlightedIndex];
      if (target) {
        chooseOption(target.code);
      } else if (parsedCustomSearch) {
        chooseOption(parsedCustomSearch);
      }
    }
  };

  return (
    <div ref={containerRef} class="relative">
      <div
        class={[
          'flex min-h-[46px] items-stretch rounded-lg border bg-ink-900 transition duration-150',
          hasError
            ? 'border-red-400/60 focus-within:border-red-400 focus-within:ring-2 focus-within:ring-red-400/20'
            : open
              ? 'border-gold-500/60 ring-2 ring-gold-500/20'
              : 'border-white/10 hover:border-white/20 focus-within:border-gold-500/60 focus-within:ring-2 focus-within:ring-gold-500/20',
        ].join(' ')}
      >
        {!customMode ? (
          <button
            ref={triggerRef}
            id="indicador"
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-controls={open ? 'indicador-listbox' : undefined}
            aria-label={`Indicador do país: ${selectedOption ? `${selectedOption.country} (${selectedOption.code})` : indicador || DEFAULT_PHONE_CODE}`}
            aria-invalid={hasIndicadorError}
            aria-describedby={describedBy}
            data-value={indicador || DEFAULT_PHONE_CODE}
            class="group flex min-w-[106px] shrink-0 items-center justify-between gap-2 rounded-l-lg border-r border-white/10 px-3 py-2.5 text-left transition-colors duration-150 hover:bg-white/[0.03] focus-visible:outline-none sm:min-w-[118px]"
          >
            <span class="flex items-baseline gap-1.5 whitespace-nowrap">
              <span class="text-[11px] font-semibold uppercase tracking-[0.08em] text-gold-400">
                {selectedOption?.iso ?? 'INT'}
              </span>
              <span class="text-sm font-semibold tabular-nums text-white">
                {indicador || DEFAULT_PHONE_CODE}
              </span>
            </span>
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class={[
                'shrink-0 text-silver-400 transition-transform duration-150 group-hover:text-gold-300',
                open ? 'rotate-180 text-gold-400' : '',
              ].join(' ')}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        ) : (
          <div class="flex w-[116px] shrink-0 items-center border-r border-white/10 sm:w-[126px]">
            <input
              ref={customInputRef}
              id="indicador"
              name="indicador"
              type="tel"
              inputMode="tel"
              autoComplete="tel-country-code"
              aria-label="Indicador internacional personalizado"
              maxLength={5}
              placeholder="+…"
              value={indicador}
              onInput={(event) => onCustomCodeInput(event.currentTarget.value)}
              onBlur={onCustomCodeBlur}
              aria-invalid={hasIndicadorError}
              aria-describedby={describedBy}
              class="w-full min-w-0 bg-transparent py-2.5 pl-3 pr-1 text-sm font-semibold tabular-nums text-white placeholder:text-silver-500 focus:outline-none"
            />
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                const fallback = isPresetPhoneCode(indicador) ? indicador : DEFAULT_PHONE_CODE;
                onSelectCode(fallback);
                setOpen(true);
              }}
              title="Escolher indicador da lista"
              aria-label="Escolher indicador da lista de países"
              class="mr-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-silver-400 transition-colors duration-150 hover:bg-white/[0.06] hover:text-gold-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
          </div>
        )}

        <input
          id="telemovel"
          name="telemovel"
          type="tel"
          required
          inputMode="tel"
          autoComplete="tel-national"
          maxLength={isPortugal ? 15 : 22}
          placeholder={phonePlaceholder}
          value={telemovel}
          onInput={(event) => onPhoneInput(event.currentTarget.value)}
          onBlur={onPhoneBlur}
          aria-invalid={hasPhoneError}
          aria-describedby={describedBy}
          class="w-full min-w-0 flex-1 rounded-r-lg bg-transparent px-3.5 py-3 text-sm tabular-nums text-white placeholder:text-silver-500 focus:outline-none"
        />
      </div>

      {open && (
        <div
          onKeyDown={handlePopoverKeyDown}
          class="absolute left-0 top-full z-30 mt-2 w-full overflow-hidden rounded-xl border border-white/15 bg-ink-850 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.85)] sm:w-80"
        >
          <div class="flex items-center gap-2 border-b border-white/10 bg-ink-900/75 px-3 py-2.5">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="shrink-0 text-silver-500"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onInput={(event) => {
                setQuery(event.currentTarget.value);
                setHighlightedIndex(0);
              }}
              placeholder="Pesquisar país ou +indicador…"
              aria-label="Pesquisar país ou indicador telefónico"
              class="w-full min-w-0 bg-transparent text-sm text-white placeholder:text-silver-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Limpar pesquisa"
                class="flex h-6 w-6 shrink-0 items-center justify-center rounded text-silver-400 transition-colors hover:text-white"
              >
                <svg
                  width="13"
                  height="13"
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
            )}
          </div>

          <ul
            ref={listRef}
            id="indicador-listbox"
            role="listbox"
            aria-label="Indicadores telefónicos por país"
            class="max-h-60 overflow-y-auto py-1"
          >
            {filteredOptions.length > 0 ? (
              filteredOptions.map((item, idx) => {
                const isSelected = item.code === indicador;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li key={item.code} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setHighlightedIndex(idx)}
                      onClick={() => chooseOption(item.code)}
                      class={[
                        'flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-sm transition-colors duration-100',
                        isSelected
                          ? 'bg-gold-500/12 text-white'
                          : isHighlighted
                            ? 'bg-white/[0.05] text-white'
                            : 'text-silver-300 hover:bg-white/[0.04]',
                      ].join(' ')}
                    >
                      <span
                        class={[
                          'w-10 shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em]',
                          isSelected ? 'text-gold-400' : 'text-silver-400',
                        ].join(' ')}
                      >
                        {item.iso}
                      </span>
                      <span class="min-w-0 flex-1 truncate">{item.country}</span>
                      <span
                        class={[
                          'shrink-0 font-semibold tabular-nums',
                          isSelected ? 'text-gold-300' : 'text-silver-200',
                        ].join(' ')}
                      >
                        {item.code}
                      </span>
                      <span class="flex w-4 shrink-0 justify-end" aria-hidden="true">
                        {isSelected && (
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            class="text-gold-400"
                          >
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })
            ) : (
              <li class="px-3.5 py-4 text-center text-xs text-silver-400">
                Nenhum país correspondente na lista rápida.
              </li>
            )}
          </ul>

          <div class="border-t border-white/10 bg-ink-900/75 p-1.5">
            {parsedCustomSearch ? (
              <button
                type="button"
                onClick={() => chooseOption(parsedCustomSearch)}
                class="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-gold-300 transition-colors hover:bg-gold-500/10"
              >
                <span>Usar indicativo personalizado</span>
                <span class="tabular-nums text-white">{parsedCustomSearch}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQuery('');
                  onEnterCustomMode();
                }}
                class="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-silver-300 transition-colors hover:bg-white/[0.05] hover:text-gold-300"
              >
                <span>Outro indicador internacional</span>
                <span class="tabular-nums text-silver-400">+…</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
