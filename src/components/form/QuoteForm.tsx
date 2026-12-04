import { useEffect, useRef, useState } from 'preact/hooks';
import type { PhotoItem, QuoteDraft, SubmitState } from '@/types/orcamento';
import { MAX_FILE_BYTES, MAX_FILE_MB, MAX_PHOTOS, compressImage, uploadPhoto } from '@/lib/cloudinary';
import { submitLead } from '@/lib/web3forms';
import {
  formatCountryCodeInput,
  formatPhone,
  normalizeCountryCode,
  normalizePhone,
  validateAll,
  validateField,
  validateStep,
  validateWhatsApp,
  type QuoteErrors,
} from '@/lib/validation';
import { quoteWhatsAppUrl } from '@/lib/whatsapp';
import { sanitizeInput, sanitizeQuoteDraft } from '@/lib/sanitize';
import {
  DEFAULT_PHONE_CODE,
  isPresetPhoneCode,
  splitInternationalPhone,
} from '@/data/phoneCodes';
import { resolveGeolocationErrorMessage, reverseGeocodeLocality } from '@/lib/geolocation';
import CountryCodeField from './CountryCodeField';
import Field from './Field';
import Steps from './Steps';
import PhotoUploader from './PhotoUploader';
import Summary from './Summary';
import Toast from '@/components/ui/Toast';

interface Props {
  services: { slug: string; titulo: string; icon: string }[];
  localities: string[];
}

const STORAGE_KEY = 'omft:orcamento';
const MIN_DESCRIPTION_LENGTH = 20;
const MAX_DESCRIPTION_LENGTH = 1200;
const NEAR_LIMIT_THRESHOLD = 120;
const emptyDraft: QuoteDraft = {
  servico: '',
  localidade: '',
  descricao: '',
  urgente: false,
  nome: '',
  indicador: DEFAULT_PHONE_CODE,
  telemovel: '',
  consentimento: false,
};

const inputBase =
  'w-full rounded-lg border border-white/10 bg-ink-900 px-4 py-3 text-sm text-white placeholder:text-silver-500 transition focus:border-gold-500/60 focus:outline-none focus:ring-2 focus:ring-gold-500/20';
const inputErrorClass = 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20';

const fieldMeta: { key: keyof QuoteDraft; label: string; step: number }[] = [
  { key: 'servico', label: 'Serviço pretendido', step: 1 },
  { key: 'localidade', label: 'Localidade ou freguesia', step: 2 },
  { key: 'descricao', label: 'Descrição da situação', step: 2 },
  { key: 'nome', label: 'Nome', step: 3 },
  { key: 'indicador', label: 'Indicador do país', step: 3 },
  { key: 'telemovel', label: 'Telemóvel / WhatsApp', step: 3 },
  { key: 'consentimento', label: 'Política de Privacidade', step: 3 },
];

export default function QuoteForm({ services, localities }: Props) {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<QuoteDraft>(emptyDraft);
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof QuoteDraft, boolean>>>({});
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [photoError, setPhotoError] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [startedAt, setStartedAt] = useState(0);
  const [submit, setSubmit] = useState<SubmitState>({ status: 'idle' });
  const [locating, setLocating] = useState(false);
  const [geoFeedback, setGeoFeedback] = useState<{ type: 'info' | 'error'; text: string } | null>(null);
  const [customIndicador, setCustomIndicador] = useState(false);
  const [focusCustomSignal, setFocusCustomSignal] = useState(0);
  const [toast, setToast] = useState<{ title: string; description: string; variant?: 'whatsapp' | 'gold' } | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const draftRef = useRef<QuoteDraft>(emptyDraft);
  const customIndicadorRef = useRef(false);
  const restored = useRef(false);

  draftRef.current = draft;
  customIndicadorRef.current = customIndicador;

  useEffect(() => {
    if (!restored.current) {
      restored.current = true;
      setStartedAt(Date.now());
      let initialDraft: QuoteDraft = { ...emptyDraft };
      let restoredStep = 1;

      try {
        const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as
            | { draft?: Partial<QuoteDraft>; step?: unknown }
            | Partial<QuoteDraft>;

          const storedDraft =
            parsed && typeof parsed === 'object' && 'draft' in parsed && parsed.draft
              ? parsed.draft
              : (parsed as Partial<QuoteDraft>);

          initialDraft = sanitizeQuoteDraft({
            ...initialDraft,
            ...storedDraft,
          });

          const rawStep =
            parsed && typeof parsed === 'object' && 'step' in parsed ? parsed.step : undefined;
          if (typeof rawStep === 'number' && Number.isInteger(rawStep)) {
            restoredStep = Math.min(3, Math.max(1, rawStep));
          }
        }
      } catch {
        // Rascunho inválido: ignora.
      }

      try {
        const params = new URLSearchParams(window.location.search);
        const paramLoc = sanitizeInput(params.get('localidade'), { maxLength: 100 });
        const paramServ = sanitizeInput(params.get('servico'), { maxLength: 100 });
        if (paramLoc) initialDraft.localidade = paramLoc;
        if (paramServ) {
          const allOptions = [...services, { slug: 'outro', titulo: 'Não sei / Outro', icon: 'wrench' }];
          const matched = allOptions.find(
            (item) =>
              item.titulo.toLowerCase() === paramServ.toLowerCase() ||
              item.slug.toLowerCase() === paramServ.toLowerCase(),
          );
          if (matched) initialDraft.servico = matched.titulo;
        }
      } catch {
        // Query string indisponível.
      }

      if (restoredStep >= 2 && Object.keys(validateStep(1, initialDraft)).length > 0) {
        restoredStep = 1;
      } else if (restoredStep >= 3 && Object.keys(validateStep(2, initialDraft)).length > 0) {
        restoredStep = 2;
      }

      if (initialDraft.indicador && !isPresetPhoneCode(initialDraft.indicador)) {
        setCustomIndicador(true);
      }

      setDraft(initialDraft);
      setStep(restoredStep);
      return;
    }

    const isEmptyDraft =
      !draft.servico &&
      !draft.localidade &&
      !draft.descricao &&
      !draft.urgente &&
      !draft.nome &&
      draft.indicador === DEFAULT_PHONE_CODE &&
      !draft.telemovel &&
      !draft.consentimento &&
      step === 1;

    try {
      if (isEmptyDraft) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ draft, step }));
      }
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Armazenamento indisponível: o formulário continua a funcionar.
    }
  }, [draft, step]);

  const commitDraft = (next: QuoteDraft) => {
    draftRef.current = next;
    setDraft(next);
  };

  const update = <K extends keyof QuoteDraft>(key: K, value: QuoteDraft[K]) => {
    const next = { ...draftRef.current, [key]: value };
    commitDraft(next);
    if (touched[key] || errors[key]) {
      const fieldError = validateField(key, next);
      setErrors((previous) => ({ ...previous, [key]: fieldError }));
    }
    if (key === 'localidade' && geoFeedback) {
      setGeoFeedback(null);
    }
    if (submit.status === 'erro') {
      setSubmit({ status: 'idle' });
    }
  };

  const handleBlur = <K extends keyof QuoteDraft>(key: K) => {
    setTouched((previous) => ({ ...previous, [key]: true }));
    let nextDraft = draftRef.current;
    if (key === 'nome') {
      const sanitizedName = sanitizeInput(nextDraft.nome, { maxLength: 100 });
      if (sanitizedName !== nextDraft.nome) {
        nextDraft = { ...nextDraft, nome: sanitizedName };
        commitDraft(nextDraft);
      }
    }
    const fieldError = validateField(key, nextDraft);
    setErrors((previous) => ({ ...previous, [key]: fieldError }));
  };

  const enterCustomCountryCode = () => {
    customIndicadorRef.current = true;
    setCustomIndicador(true);
    commitDraft({ ...draftRef.current, indicador: '+' });
    setTouched((previous) => ({ ...previous, indicador: false }));
    setErrors((previous) => ({ ...previous, indicador: undefined }));
    setFocusCustomSignal((count) => count + 1);
  };

  const handleCountryCodeSelect = (value: string) => {
    const isCustom = !isPresetPhoneCode(value);
    customIndicadorRef.current = isCustom;
    setCustomIndicador(isCustom);
    const current = draftRef.current;
    const formattedPhone = current.telemovel ? formatPhone(current.telemovel, value) : '';
    const next = { ...current, indicador: value, telemovel: formattedPhone };
    commitDraft(next);
    setErrors((previous) => ({
      ...previous,
      indicador: undefined,
      telemovel:
        touched.telemovel || previous.telemovel ? validateField('telemovel', next) : previous.telemovel,
    }));
    if (submit.status === 'erro') setSubmit({ status: 'idle' });
  };

  const handleCustomCodeInput = (raw: string) => {
    const formattedCode = formatCountryCodeInput(raw);
    const next = { ...draftRef.current, indicador: formattedCode };
    commitDraft(next);
    if (touched.indicador || errors.indicador || touched.telemovel || errors.telemovel) {
      setErrors((previous) => ({
        ...previous,
        indicador: validateField('indicador', next),
        telemovel:
          touched.telemovel || previous.telemovel ? validateField('telemovel', next) : previous.telemovel,
      }));
    }
    if (submit.status === 'erro') setSubmit({ status: 'idle' });
  };

  const handleCustomCodeBlur = () => {
    if (!customIndicadorRef.current) return;
    setTouched((previous) => ({ ...previous, indicador: true }));
    const current = draftRef.current;
    const normalized = normalizeCountryCode(current.indicador);
    const nextCode = normalized || (current.indicador.includes('+') ? '+' : '');
    const formattedPhone =
      nextCode.length > 1 && current.telemovel ? formatPhone(current.telemovel, nextCode) : current.telemovel;
    const next = { ...current, indicador: nextCode, telemovel: formattedPhone };
    commitDraft(next);
    setErrors((previous) => ({
      ...previous,
      indicador: validateField('indicador', next),
      telemovel:
        touched.telemovel || previous.telemovel ? validateField('telemovel', next) : previous.telemovel,
    }));
  };

  const handlePhoneInput = (raw: string) => {
    const split = splitInternationalPhone(raw);
    if (split) {
      const formattedNational = formatPhone(split.national, split.code);
      const next = { ...draftRef.current, indicador: split.code, telemovel: formattedNational };
      const isCustom = !isPresetPhoneCode(split.code);
      customIndicadorRef.current = isCustom;
      setCustomIndicador(isCustom);
      commitDraft(next);
      setErrors((previous) => ({
        ...previous,
        indicador:
          touched.indicador || previous.indicador ? validateField('indicador', next) : undefined,
        telemovel:
          touched.telemovel || previous.telemovel
            ? validateField('telemovel', next)
            : previous.telemovel,
      }));
      if (submit.status === 'erro') setSubmit({ status: 'idle' });
      return;
    }

    update('telemovel', formatPhone(raw, draftRef.current.indicador));
  };

  const focusFirstError = (nextErrors: QuoteErrors) => {
    const first = fieldMeta.find(({ key }) => nextErrors[key]);
    if (!first) return;

    requestAnimationFrame(() => {
      document.getElementById(first.key)?.focus();
    });
  };

  const jumpToField = (field: keyof QuoteDraft, targetStep: number) => {
    setStep(targetStep);
    requestAnimationFrame(() => {
      const element = document.getElementById(field);
      element?.focus();
      element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const stepForError = (nextErrors: QuoteErrors) => {
    if (nextErrors.servico) return 1;
    if (nextErrors.localidade || nextErrors.descricao) return 2;
    return 3;
  };

  const scrollToForm = () => {
    window.setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const goNext = (event?: Event) => {
    event?.preventDefault();
    event?.stopPropagation();
    const nextErrors = validateStep(step, draft);
    if (Object.keys(nextErrors).length > 0) {
      if (step === 1) {
        setTouched((previous) => ({ ...previous, servico: true }));
      } else if (step === 2) {
        setTouched((previous) => ({ ...previous, localidade: true, descricao: true }));
      }
      setErrors(nextErrors);
      focusFirstError(nextErrors);
      return;
    }
    setErrors({});
    if (step === 2) {
      setTouched((previous) => ({
        ...previous,
        localidade: false,
        descricao: false,
        nome: false,
        indicador: false,
        telemovel: false,
        consentimento: false,
      }));
    }
    setStep((current) => Math.min(3, current + 1));
    scrollToForm();
  };

  const goBack = (event?: Event) => {
    event?.preventDefault();
    setErrors({});
    if (step === 2) {
      setTouched((previous) => ({ ...previous, localidade: false, descricao: false }));
    } else if (step === 3) {
      setTouched((previous) => ({
        ...previous,
        localidade: false,
        descricao: false,
        nome: false,
        indicador: false,
        telemovel: false,
        consentimento: false,
      }));
    }
    setStep((current) => Math.max(1, current - 1));
    scrollToForm();
  };

  const detectLocation = (event: Event) => {
    event.preventDefault();
    if (locating) return;

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGeoFeedback({
        type: 'error',
        text: 'O seu navegador não suporta geolocalização. Escreva a localidade manualmente.',
      });
      return;
    }

    setLocating(true);
    setGeoFeedback({
      type: 'info',
      text: 'A pedir permissão de localização no navegador…',
    });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const suggested = await reverseGeocodeLocality(latitude, longitude);
        setLocating(false);

        if (!suggested) {
          setGeoFeedback({
            type: 'error',
            text: 'Não foi possível identificar a cidade ou região. Escreva a localidade manualmente.',
          });
          return;
        }

        const nextDraft = { ...draft, localidade: suggested };
        setDraft(nextDraft);
        setErrors((previous) => ({ ...previous, localidade: validateField('localidade', nextDraft) }));
        setGeoFeedback({
          type: 'info',
          text: `Localização sugerida: ${suggested}. Pode editar se necessário.`,
        });
      },
      async (error) => {
        const message = await resolveGeolocationErrorMessage(error.code);
        setLocating(false);
        setGeoFeedback({
          type: 'error',
          text: message,
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 0,
      },
    );
  };

  const hasFormData = Boolean(
    draft.servico ||
      draft.localidade ||
      draft.descricao ||
      draft.urgente ||
      draft.nome ||
      draft.indicador !== DEFAULT_PHONE_CODE ||
      draft.telemovel ||
      draft.consentimento ||
      photos.length > 0 ||
      step > 1 ||
      Object.keys(errors).length > 0 ||
      photoError,
  );

  const resetForm = (event?: Event) => {
    event?.preventDefault();
    if (submit.status === 'enviando') return;

    for (const photo of photos) {
      URL.revokeObjectURL(photo.preview);
    }

    setDraft({ ...emptyDraft });
    setCustomIndicador(false);
    setPhotos([]);
    setPhotoError('');
    setErrors({});
    setTouched({});
    setHoneypot('');
    setSubmit({ status: 'idle' });
    setLocating(false);
    setGeoFeedback(null);
    setStartedAt(Date.now());
    setStep(1);

    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Armazenamento indisponível.
    }

    setToast({
      title: 'Formulário limpo',
      description: 'Todos os campos foram repostos para iniciar um novo pedido.',
      variant: 'gold',
    });
    scrollToForm();
  };

  const patchPhoto = (id: string, patch: Partial<PhotoItem>) => {
    setPhotos((previous) => previous.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)));
  };

  const addPhotos = (files: FileList | null) => {
    setPhotoError('');
    if (!files || files.length === 0) return;

    const remaining = MAX_PHOTOS - photos.length;
    if (remaining <= 0) {
      setPhotoError(`Pode anexar no máximo ${MAX_PHOTOS} fotografias.`);
      return;
    }

    const list = Array.from(files);
    const accepted: PhotoItem[] = [];
    let rejected = 0;

    for (const file of list.slice(0, remaining)) {
      if (!file.type.startsWith('image/') || file.size > MAX_FILE_BYTES) {
        rejected += 1;
        continue;
      }
      accepted.push({
        id: typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        preview: URL.createObjectURL(file),
        status: 'pendente',
        progress: 0,
      });
    }

    if (list.length > remaining) rejected += list.length - remaining;
    if (accepted.length > 0) setPhotos((previous) => [...previous, ...accepted]);
    if (rejected > 0) {
      setPhotoError(
        `Algumas fotografias não foram adicionadas. Verifique o formato e o tamanho máximo de ${MAX_FILE_MB} MB por ficheiro.`,
      );
    }
  };

  const removePhoto = (id: string) => {
    setPhotos((previous) => {
      const target = previous.find((photo) => photo.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return previous.filter((photo) => photo.id !== id);
    });
  };

  const onSubmit = async (event: Event) => {
    event.preventDefault();
    if (submit.status === 'enviando' || step < 3) return;

    if (honeypot) {
      setSubmit({ status: 'sucesso' });
      return;
    }

    const nextErrors = validateAll(draft);
    if (Object.keys(nextErrors).length > 0) {
      setTouched({
        servico: true,
        localidade: true,
        descricao: true,
        nome: true,
        indicador: true,
        telemovel: true,
        consentimento: true,
      });
      setErrors(nextErrors);
      setStep(stepForError(nextErrors));
      focusFirstError(nextErrors);
      return;
    }

    if (startedAt > 0 && Date.now() - startedAt < 2500) {
      setSubmit({
        status: 'erro',
        mensagem: 'O envio foi demasiado rápido. Verifique os dados e tente novamente.',
        whatsapp: quoteWhatsAppUrl(draft),
      });
      return;
    }

    setErrors({});
    setSubmit({ status: 'enviando', etapa: 'A preparar o pedido…' });

    const urls: string[] = [];
    let failed = 0;

    for (let index = 0; index < photos.length; index += 1) {
      const photo = photos[index];
      patchPhoto(photo.id, { status: 'a-comprimir', progress: 0 });
      setSubmit({
        status: 'enviando',
        etapa: `A preparar a fotografia ${index + 1} de ${photos.length}…`,
      });

      let compressed = photo.file;
      try {
        compressed = await compressImage(photo.file);
      } catch {
        compressed = photo.file;
      }

      patchPhoto(photo.id, { status: 'a-enviar' });
      setSubmit({
        status: 'enviando',
        etapa: `A enviar a fotografia ${index + 1} de ${photos.length}…`,
      });

      try {
        const url = await uploadPhoto(compressed, (progress) => patchPhoto(photo.id, { progress }));
        urls.push(url);
        patchPhoto(photo.id, { status: 'concluida', progress: 1, url });
      } catch {
        failed += 1;
        patchPhoto(photo.id, { status: 'erro' });
      }
    }

    setSubmit({ status: 'enviando', etapa: 'A enviar o pedido…' });

    try {
      const cleanDraft = sanitizeQuoteDraft(draft);
      await submitLead({
        ...cleanDraft,
        telemovel: normalizePhone(cleanDraft.telemovel, cleanDraft.indicador),
        fotos: urls,
        pagina: window.location.pathname,
        fotosFalhadas: failed,
      });

      try {
        localStorage.removeItem(STORAGE_KEY);
        sessionStorage.removeItem(STORAGE_KEY);
      } catch {
        // Armazenamento indisponível.
      }
      setSubmit({ status: 'sucesso' });
      window.location.assign('/obrigado/');
    } catch (error) {
      setSubmit({
        status: 'erro',
        mensagem: error instanceof Error ? error.message : 'Não foi possível enviar o pedido.',
        whatsapp: quoteWhatsAppUrl(draft),
      });
    }
  };

  const whatsappUrl = step === 3 ? quoteWhatsAppUrl(draft) : null;

  const onWhatsAppClick = (event: MouseEvent) => {
    const nextErrors = validateWhatsApp(draft);
    if (Object.keys(nextErrors).length > 0 || !whatsappUrl) {
      event.preventDefault();
      setTouched((previous) => ({
        ...previous,
        servico: true,
        localidade: true,
        descricao: true,
        nome: true,
        ...(nextErrors.indicador ? { indicador: true } : {}),
        ...(nextErrors.telemovel ? { telemovel: true } : {}),
      }));
      setErrors((previous) => ({ ...previous, ...nextErrors }));
      setStep(stepForError(nextErrors));
      focusFirstError(nextErrors);
      return;
    }

    setToast({
      title: 'Pedido iniciado no WhatsApp',
      description:
        'A conversa foi aberta com o resumo do orçamento. Pode enviar fotografias diretamente no chat.',
    });
  };

  return (
    <div ref={formRef} id="formulario" class="card scroll-mt-24 p-5 sm:p-8">
      <div class="flex flex-col gap-3 border-b border-white/10 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div class="flex flex-col gap-2">
          <p class="text-xs font-semibold uppercase tracking-[0.16em] text-gold-400">Pedido de orçamento</p>
          <h2 class="text-2xl text-white">Três passos. Sem compromisso.</h2>
          <p class="text-sm text-silver-400">
            Quanto mais detalhes fornecer, mais precisa será a nossa resposta. Os campos assinalados são
            obrigatórios.
          </p>
        </div>

        <button
          type="button"
          onClick={resetForm}
          disabled={!hasFormData || submit.status === 'enviando'}
          class="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-silver-300 transition hover:border-gold-500/50 hover:text-gold-300 disabled:pointer-events-none disabled:opacity-40"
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
            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          Limpar formulário
        </button>
      </div>

      <div class="mt-6">
        <Steps step={step} />
      </div>

      {(() => {
        const activeErrors = fieldMeta
          .filter(({ key }) => Boolean(errors[key]))
          .map((meta) => ({ ...meta, message: errors[meta.key]! }));

        if (activeErrors.length === 0) return null;

        return (
          <div
            id="error-summary"
            role="alert"
            aria-labelledby="error-summary-title"
            class="mt-6 rounded-xl border border-red-400/35 bg-red-500/10 p-4"
          >
            <p id="error-summary-title" class="text-sm font-semibold text-red-200">
              {activeErrors.length === 1
                ? 'Existe 1 campo que precisa de correção:'
                : `Existem ${activeErrors.length} campos que precisam de correção:`}
            </p>
            <ul class="mt-2.5 space-y-1.5">
              {activeErrors.map((item) => (
                <li key={item.key} class="flex items-start gap-2 text-xs text-red-100">
                  <span class="mt-0.5 text-red-300" aria-hidden="true">•</span>
                  <button
                    type="button"
                    onClick={() => jumpToField(item.key, item.step)}
                    class="text-left underline decoration-red-300/60 underline-offset-4 transition hover:text-white hover:decoration-white"
                  >
                    <span class="font-semibold">{item.label}:</span> {item.message}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })()}

      <form onSubmit={onSubmit} noValidate class="mt-8">
        <div class="hidden" aria-hidden="true">
          <label for="botcheck">Não preencher este campo</label>
          <input
            id="botcheck"
            name="botcheck"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={honeypot}
            onInput={(event) => setHoneypot(event.currentTarget.value)}
          />
        </div>

        {step === 1 && (
          <div class="space-y-5">
            <fieldset
              id="servico"
              tabIndex={-1}
              aria-invalid={Boolean(errors.servico)}
              aria-describedby={errors.servico ? 'servico-error' : undefined}
            >
              <legend class="text-sm font-medium text-white">
                Qual é o serviço pretendido? <span class="text-gold-400">*</span>
              </legend>
              <div class="mt-3 grid gap-3 sm:grid-cols-2">
                {[...services, { slug: 'outro', titulo: 'Não sei / Outro', icon: 'wrench' }].map((service) => {
                  const selected = draft.servico === service.titulo;
                  return (
                    <label
                      class={[
                        'flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition',
                        selected
                          ? 'border-gold-500/60 bg-gold-500/10'
                          : 'border-white/10 bg-ink-900 hover:border-gold-500/30 hover:bg-ink-800',
                      ].join(' ')}
                    >
                      <input
                        type="radio"
                        name="servico"
                        value={service.titulo}
                        checked={selected}
                        onChange={() => update('servico', service.titulo)}
                        class="sr-only"
                      />
                      <span
                        class={[
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-full border',
                          selected ? 'border-gold-500 bg-gold-500' : 'border-white/25',
                        ].join(' ')}
                        aria-hidden="true"
                      >
                        {selected && <span class="h-2 w-2 rounded-full bg-ink-950" />}
                      </span>
                      <span class="text-sm font-medium text-white">{service.titulo}</span>
                    </label>
                  );
                })}
              </div>
              {errors.servico && (
                <p id="servico-error" class="mt-2 text-xs font-medium text-red-300" role="alert">
                  {errors.servico}
                </p>
              )}
            </fieldset>
          </div>
        )}

        {step === 2 && (
          <div class="space-y-6">
            <Field
              id="localidade"
              label="Localidade ou freguesia"
              required
              error={errors.localidade}
              hint="Indique a cidade, vila ou freguesia onde se encontra o imóvel."
              tooltip="Atendemos Aveiro e concelhos num raio aproximado de 30 km (ex.: Ílhavo, Vagos, Oliveira do Bairro). Escreva pelo menos 2 letras da cidade ou freguesia."
            >
              <div class="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                <input
                  id="localidade"
                  name="localidade"
                  type="text"
                  list="localidades"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="address-level2"
                  placeholder="Ex.: Aveiro, Ílhavo ou Gafanha da Nazaré (cidade ou freguesia)"
                  value={draft.localidade}
                  onInput={(event) => update('localidade', event.currentTarget.value)}
                  aria-invalid={Boolean(errors.localidade)}
                  aria-describedby={errors.localidade ? 'localidade-error' : 'localidade-hint'}
                  class={[inputBase, 'flex-1', errors.localidade ? inputErrorClass : ''].join(' ')}
                />
                <button
                  type="button"
                  onClick={detectLocation}
                  disabled={locating}
                  class="btn btn-silver shrink-0 whitespace-nowrap px-4 disabled:cursor-wait disabled:opacity-60"
                >
                  {locating ? (
                    <span
                      class="h-4 w-4 animate-spin rounded-full border-2 border-silver-400/30 border-t-gold-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      class="text-gold-400"
                      aria-hidden="true"
                    >
                      <circle cx="12" cy="12" r="3" />
                      <path d="M12 2v3" />
                      <path d="M12 19v3" />
                      <path d="M2 12h3" />
                      <path d="M19 12h3" />
                      <circle cx="12" cy="12" r="7" />
                    </svg>
                  )}
                  <span>{locating ? 'A localizar…' : 'Usar localização'}</span>
                </button>
              </div>
              {geoFeedback && (
                <p
                  class={[
                    'text-xs font-medium',
                    geoFeedback.type === 'error' ? 'text-red-300' : 'text-gold-300',
                  ].join(' ')}
                  role="status"
                  aria-live="polite"
                >
                  {geoFeedback.text}
                </p>
              )}
              <datalist id="localidades">
                {localities.map((locality) => (
                  <option value={locality} />
                ))}
              </datalist>
            </Field>

            <Field
              id="descricao"
              label="Descrição da situação"
              required
              error={errors.descricao}
              hint="Explique o que se passa, o tipo de equipamento e há quanto tempo ocorre."
              tooltip="Para um orçamento rigoroso, inclua o tipo de avaria ou instalação, a divisão da casa, marca/modelo se aplicável e há quanto tempo ocorre (entre 20 e 1200 caracteres)."
            >
              {(() => {
                const charCount = draft.descricao.length;
                const trimmedCount = draft.descricao.trim().length;
                const remaining = MAX_DESCRIPTION_LENGTH - charCount;
                const isUnderMin = trimmedCount > 0 && trimmedCount < MIN_DESCRIPTION_LENGTH;
                const isAtLimit = remaining <= 0;
                const isNearLimit = !isAtLimit && remaining <= NEAR_LIMIT_THRESHOLD;

                const statusText =
                  charCount === 0
                    ? `Mínimo ${MIN_DESCRIPTION_LENGTH} caracteres`
                    : trimmedCount < MIN_DESCRIPTION_LENGTH
                      ? `Faltam ${MIN_DESCRIPTION_LENGTH - trimmedCount} caracteres para o mínimo`
                      : isAtLimit
                        ? `Limite máximo de ${MAX_DESCRIPTION_LENGTH} caracteres atingido`
                        : isNearLimit
                          ? `Restam ${remaining} caracteres`
                          : 'Descrição pronta';

                const countTone = isAtLimit
                  ? 'text-red-300'
                  : isNearLimit
                    ? 'text-gold-400'
                    : isUnderMin
                      ? 'text-silver-400'
                      : 'text-silver-500';

                return (
                  <>
                    <textarea
                      id="descricao"
                      name="descricao"
                      rows={6}
                      required
                      minLength={MIN_DESCRIPTION_LENGTH}
                      maxLength={MAX_DESCRIPTION_LENGTH}
                      placeholder="Ex.: O autoclismo da casa de banho não para de correr desde ontem; já fechei a torneira de segurança (mín. 20 caracteres)."
                      value={draft.descricao}
                      onInput={(event) => update('descricao', event.currentTarget.value)}
                      aria-invalid={Boolean(errors.descricao)}
                      aria-describedby={`${errors.descricao ? 'descricao-error' : 'descricao-hint'} descricao-counter`}
                      class={[inputBase, 'resize-y', errors.descricao ? inputErrorClass : ''].join(' ')}
                    />
                    <div id="descricao-counter" class="space-y-1.5 pt-0.5">
                      <progress
                        value={charCount}
                        max={MAX_DESCRIPTION_LENGTH}
                        aria-hidden="true"
                        class={[
                          'block h-1 w-full appearance-none overflow-hidden rounded-full bg-white/10 [&::-webkit-progress-bar]:bg-white/10 [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-150 [&::-moz-progress-bar]:transition-all',
                          isAtLimit
                            ? '[&::-webkit-progress-value]:bg-red-400 [&::-moz-progress-bar]:bg-red-400'
                            : isNearLimit
                              ? '[&::-webkit-progress-value]:bg-gold-500 [&::-moz-progress-bar]:bg-gold-500'
                              : trimmedCount >= MIN_DESCRIPTION_LENGTH
                                ? '[&::-webkit-progress-value]:bg-gold-500/70 [&::-moz-progress-bar]:bg-gold-500/70'
                                : '[&::-webkit-progress-value]:bg-silver-400/50 [&::-moz-progress-bar]:bg-silver-400/50',
                        ].join(' ')}
                      />
                      <div class={`flex items-center justify-between gap-2 text-xs ${countTone}`}>
                        <span aria-live={isNearLimit || isAtLimit ? 'polite' : 'off'}>
                          {statusText}
                        </span>
                        <span class="tabular-nums font-medium">
                          {charCount}/{MAX_DESCRIPTION_LENGTH}
                        </span>
                      </div>
                    </div>
                  </>
                );
              })()}
            </Field>

            <label class="flex cursor-pointer items-start gap-3 rounded-xl border border-white/10 bg-ink-900 p-4">
              <input
                id="urgente"
                name="urgente"
                type="checkbox"
                checked={draft.urgente}
                onChange={(event) => update('urgente', event.currentTarget.checked)}
                class="mt-0.5 h-5 w-5 rounded border-white/20 bg-ink-950 text-gold-500 focus:ring-gold-500/30"
              />
              <span>
                <span class="block text-sm font-semibold text-white">É uma situação urgente</span>
                <span class="mt-0.5 block text-xs text-silver-500">
                  Fugas ativas, falta de água ou falhas elétricas que não podem esperar.
                </span>
              </span>
            </label>

            <PhotoUploader photos={photos} onAdd={addPhotos} onRemove={removePhoto} />

            {photoError && (
              <p class="text-xs font-medium text-red-300" role="alert">
                {photoError}
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div class="space-y-6">
            <div class="grid gap-5 md:grid-cols-12">
              <div class="md:col-span-5">
                <Field
                  id="nome"
                  label="Nome"
                  required
                  error={errors.nome}
                  tooltip="Indique pelo menos o primeiro e último nome usando apenas letras (mínimo 2 caracteres). Será usado para identificar o seu pedido."
                >
                  <input
                    id="nome"
                    name="nome"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    autoComplete="name"
                    placeholder="Ex.: João Silva"
                    value={draft.nome}
                    onInput={(event) => update('nome', event.currentTarget.value)}
                    onBlur={() => handleBlur('nome')}
                    aria-invalid={Boolean(errors.nome)}
                    aria-describedby={errors.nome ? 'nome-error' : undefined}
                    class={[inputBase, errors.nome ? inputErrorClass : ''].join(' ')}
                  />
                </Field>
              </div>

              <div class="md:col-span-7">
                {(() => {
                  const combinedError = errors.indicador || errors.telemovel;
                  return (
                    <Field
                      id="telemovel"
                      label="Telemóvel / WhatsApp"
                      required
                      error={combinedError}
                      hint="Escolha o indicador do país (aceita números portugueses e estrangeiros)."
                      tooltip="Selecione o indicador do país (ex.: +351 Portugal, +55 Brasil, +44 Reino Unido) ou escolha «Outro indicador internacional» para introduzir qualquer indicativo, e escreva o número sem repetir o código do país."
                    >
                      <CountryCodeField
                        indicador={draft.indicador}
                        telemovel={draft.telemovel}
                        customMode={customIndicador}
                        hasIndicadorError={Boolean(errors.indicador)}
                        hasPhoneError={Boolean(errors.telemovel)}
                        describedBy={combinedError ? 'telemovel-error' : 'telemovel-hint'}
                        focusCustomSignal={focusCustomSignal}
                        onSelectCode={handleCountryCodeSelect}
                        onEnterCustomMode={enterCustomCountryCode}
                        onCustomCodeInput={handleCustomCodeInput}
                        onCustomCodeBlur={handleCustomCodeBlur}
                        onPhoneInput={handlePhoneInput}
                        onPhoneBlur={() => handleBlur('telemovel')}
                      />
                    </Field>
                  );
                })()}
              </div>
            </div>

            <label
              class={[
                'flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm text-silver-400 transition',
                errors.consentimento ? 'border-red-400/50 bg-red-500/5' : 'border-transparent',
              ].join(' ')}
            >
              <input
                id="consentimento"
                name="consentimento"
                type="checkbox"
                required
                checked={draft.consentimento}
                onChange={(event) => {
                  setTouched((previous) => ({ ...previous, consentimento: true }));
                  update('consentimento', event.currentTarget.checked);
                }}
                aria-invalid={Boolean(errors.consentimento)}
                aria-describedby={errors.consentimento ? 'consentimento-error' : undefined}
                class="mt-0.5 h-5 w-5 shrink-0 rounded border-white/20 bg-ink-950 text-gold-500 focus:ring-gold-500/30"
              />
              <span>
                Autorizo o contacto e o tratamento dos dados fornecidos para responder ao meu pedido,
                nos termos da{' '}
                <a href="/privacidade/" target="_blank" rel="noopener noreferrer" class="link-underline text-gold-300">
                  Política de Privacidade
                </a>
                .
              </span>
            </label>
            {errors.consentimento && (
              <p id="consentimento-error" class="text-xs font-medium text-red-300" role="alert">
                {errors.consentimento}
              </p>
            )}

            <Summary draft={draft} photoCount={photos.length} />

            <p class="text-xs leading-relaxed text-silver-500">
              Não envie documentos de identificação, cartões bancários ou informação sensível. Apenas
              fotografias da avaria são necessárias.
            </p>
          </div>
        )}

        {submit.status === 'erro' && (
          <div class="mt-6 rounded-xl border border-red-400/30 bg-red-500/10 p-4" role="alert">
            <p class="text-sm font-semibold text-red-200">Não foi possível enviar o pedido.</p>
            <p class="mt-1 text-sm text-red-200/80">{submit.mensagem}</p>
            <div class="mt-3 flex flex-wrap gap-2">
              {submit.whatsapp && (
                <a
                  href={submit.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    setToast({
                      title: 'Pedido iniciado no WhatsApp',
                      description:
                        'A conversa foi aberta com o resumo do orçamento. Pode enviar fotografias diretamente no chat.',
                    })
                  }
                  class="btn btn-wa"
                >
                  Enviar por WhatsApp
                </a>
              )}
              <button type="button" onClick={() => setSubmit({ status: 'idle' })} class="btn btn-ghost">
                Tentar novamente
              </button>
            </div>
          </div>
        )}

        {submit.status === 'enviando' && (
          <div class="mt-6 flex items-center gap-3 rounded-xl border border-gold-500/25 bg-gold-500/5 p-4" role="status" aria-live="polite">
            <span class="h-5 w-5 animate-spin rounded-full border-2 border-gold-500/30 border-t-gold-500" aria-hidden="true" />
            <span class="text-sm text-silver-300">{submit.etapa}</span>
          </div>
        )}

        {submit.status === 'sucesso' && (
          <div class="mt-6 rounded-xl border border-gold-500/30 bg-gold-500/10 p-4 text-sm text-gold-200" role="status">
            Pedido enviado. A redirecionar…
          </div>
        )}

        <div class="mt-8 flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div class="flex flex-wrap gap-2">
            {step > 1 && (
              <button type="button" onClick={goBack} class="btn btn-ghost" disabled={submit.status === 'enviando'}>
                Voltar
              </button>
            )}
            {step === 3 && (
              <a
                href={whatsappUrl ?? '#formulario'}
                target={whatsappUrl ? '_blank' : undefined}
                rel={whatsappUrl ? 'noopener noreferrer' : undefined}
                onClick={onWhatsAppClick}
                class="btn btn-wa"
              >
                Prefiro o WhatsApp
              </a>
            )}
          </div>

          {step < 3 ? (
            <button key="btn-next" type="button" onClick={goNext} class="btn btn-gold">
              Continuar
              <span aria-hidden="true">→</span>
            </button>
          ) : (
            <button key="btn-submit" type="submit" class="btn btn-gold" disabled={submit.status === 'enviando'}>
              {submit.status === 'enviando' ? 'A enviar…' : 'Enviar pedido'}
            </button>
          )}
        </div>
      </form>

      <Toast
        open={Boolean(toast)}
        title={toast?.title ?? ''}
        description={toast?.description}
        variant={toast?.variant}
        onClose={() => setToast(null)}
      />
    </div>
  );
}
