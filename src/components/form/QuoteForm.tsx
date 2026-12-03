import { useEffect, useRef, useState } from 'preact/hooks';
import type { PhotoItem, QuoteDraft, SubmitState } from '@/types/orcamento';
import { MAX_FILE_BYTES, MAX_PHOTOS, compressImage, uploadPhoto } from '@/lib/cloudinary';
import { submitLead } from '@/lib/web3forms';
import {
  formatPhone,
  normalizePhone,
  validateAll,
  validateField,
  validateStep,
  validateWhatsApp,
  type QuoteErrors,
} from '@/lib/validation';
import { quoteWhatsAppUrl } from '@/lib/whatsapp';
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
const emptyDraft: QuoteDraft = {
  servico: '',
  localidade: '',
  descricao: '',
  urgente: false,
  nome: '',
  telemovel: '',
  consentimento: false,
};

const inputBase =
  'w-full rounded-lg border border-white/10 bg-ink-900 px-4 py-3 text-sm text-white placeholder:text-silver-500 transition focus:border-gold-500/60 focus:outline-none focus:ring-2 focus:ring-gold-500/20';
const inputErrorClass = 'border-red-400/60 focus:border-red-400 focus:ring-red-400/20';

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
  const [toast, setToast] = useState<{ title: string; description: string } | null>(null);
  const formRef = useRef<HTMLDivElement>(null);
  const restored = useRef(false);

  useEffect(() => {
    if (!restored.current) {
      restored.current = true;
      setStartedAt(Date.now());
      let initialDraft: QuoteDraft = { ...emptyDraft };
      try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (raw) initialDraft = { ...initialDraft, ...(JSON.parse(raw) as Partial<QuoteDraft>) };
      } catch {
        // Rascunho inválido: ignora.
      }
      try {
        const params = new URLSearchParams(window.location.search);
        const paramLoc = params.get('localidade')?.trim();
        const paramServ = params.get('servico')?.trim();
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
      setDraft(initialDraft);
      return;
    }

    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Armazenamento indisponível: o formulário continua a funcionar.
    }
  }, [draft]);

  const update = <K extends keyof QuoteDraft>(key: K, value: QuoteDraft[K]) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    if (touched[key] || errors[key]) {
      const fieldError = validateField(key, next);
      setErrors((previous) => ({ ...previous, [key]: fieldError }));
    }
    if (submit.status === 'erro') {
      setSubmit({ status: 'idle' });
    }
  };

  const handleBlur = <K extends keyof QuoteDraft>(key: K) => {
    setTouched((previous) => ({ ...previous, [key]: true }));
    const fieldError = validateField(key, draft);
    setErrors((previous) => ({ ...previous, [key]: fieldError }));
  };

  const focusFirstError = (nextErrors: QuoteErrors) => {
    const order: (keyof QuoteDraft)[] = [
      'servico',
      'localidade',
      'descricao',
      'nome',
      'telemovel',
      'consentimento',
    ];
    const first = order.find((key) => nextErrors[key]);
    if (!first) return;

    requestAnimationFrame(() => {
      document.getElementById(first)?.focus();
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
        telemovel: false,
        consentimento: false,
      }));
    }
    setStep((current) => Math.max(1, current - 1));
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
        'Algumas fotografias não foram adicionadas. Verifique o formato e o tamanho máximo de 8 MB por ficheiro.',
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
      await submitLead({
        ...draft,
        servico: draft.servico.trim(),
        localidade: draft.localidade.trim(),
        descricao: draft.descricao.trim(),
        nome: draft.nome.trim(),
        telemovel: normalizePhone(draft.telemovel),
        fotos: urls,
        pagina: window.location.pathname,
        fotosFalhadas: failed,
      });

      sessionStorage.removeItem(STORAGE_KEY);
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
      <div class="flex flex-col gap-2 border-b border-white/10 pb-6">
        <p class="text-xs font-semibold uppercase tracking-[0.16em] text-gold-400">Pedido de orçamento</p>
        <h2 class="text-2xl text-white">Três passos. Sem compromisso.</h2>
        <p class="text-sm text-silver-400">
          Quanto mais detalhes fornecer, mais precisa será a nossa resposta. Os campos assinalados são
          obrigatórios.
        </p>
      </div>

      <div class="mt-6">
        <Steps step={step} />
      </div>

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
            >
              <input
                id="localidade"
                name="localidade"
                type="text"
                list="localidades"
                required
                minLength={2}
                maxLength={100}
                autoComplete="address-level2"
                placeholder="Ex.: Aveiro, Ílhavo, Vagos…"
                value={draft.localidade}
                onInput={(event) => update('localidade', event.currentTarget.value)}
                aria-invalid={Boolean(errors.localidade)}
                aria-describedby={errors.localidade ? 'localidade-error' : 'localidade-hint'}
                class={[inputBase, errors.localidade ? inputErrorClass : ''].join(' ')}
              />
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
            >
              <textarea
                id="descricao"
                name="descricao"
                rows={6}
                required
                minLength={20}
                maxLength={1200}
                placeholder="Ex.: O autoclismo não para de correr desde ontem. Já tentei fechar a torneira de segurança."
                value={draft.descricao}
                onInput={(event) => update('descricao', event.currentTarget.value)}
                aria-invalid={Boolean(errors.descricao)}
                aria-describedby={errors.descricao ? 'descricao-error' : 'descricao-hint'}
                class={[inputBase, 'resize-y', errors.descricao ? inputErrorClass : ''].join(' ')}
              />
              <div class="flex items-center justify-between gap-2 text-xs text-silver-500">
                <span>
                  {draft.descricao.trim().length < 20
                    ? `Mínimo 20 caracteres (${draft.descricao.trim().length}/20)`
                    : 'Descrição pronta'}
                </span>
                <span class="tabular-nums">{draft.descricao.length}/1200</span>
              </div>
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
            <div class="grid gap-5 sm:grid-cols-2">
              <Field id="nome" label="Nome" required error={errors.nome}>
                <input
                  id="nome"
                  name="nome"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  placeholder="O seu nome"
                  value={draft.nome}
                  onInput={(event) => update('nome', event.currentTarget.value)}
                  onBlur={() => handleBlur('nome')}
                  aria-invalid={Boolean(errors.nome)}
                  aria-describedby={errors.nome ? 'nome-error' : undefined}
                  class={[inputBase, errors.nome ? inputErrorClass : ''].join(' ')}
                />
              </Field>

              <Field
                id="telemovel"
                label="Telemóvel / WhatsApp"
                required
                error={errors.telemovel}
                hint="Usamos este contacto apenas para responder ao pedido."
              >
                <input
                  id="telemovel"
                  name="telemovel"
                  type="tel"
                  required
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={15}
                  placeholder="912 345 678"
                  value={draft.telemovel}
                  onInput={(event) => update('telemovel', formatPhone(event.currentTarget.value))}
                  onBlur={() => handleBlur('telemovel')}
                  aria-invalid={Boolean(errors.telemovel)}
                  aria-describedby={errors.telemovel ? 'telemovel-error' : 'telemovel-hint'}
                  class={[inputBase, errors.telemovel ? inputErrorClass : ''].join(' ')}
                />
              </Field>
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
        onClose={() => setToast(null)}
      />
    </div>
  );
}
