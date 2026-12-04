import type { PhotoItem } from '@/types/orcamento';
import { MAX_FILE_MB, MAX_PHOTOS } from '@/lib/cloudinary';

interface Props {
  photos: PhotoItem[];
  onAdd: (files: FileList | null) => void;
  onRemove: (id: string) => void;
}

const statusLabel: Record<PhotoItem['status'], string> = {
  pendente: 'Pronta para enviar',
  'a-comprimir': 'A preparar…',
  'a-enviar': 'A enviar…',
  concluida: 'Enviada',
  erro: 'Falhou',
};

export default function PhotoUploader({ photos, onAdd, onRemove }: Props) {
  return (
    <div class="space-y-3">
      <div class="flex items-center justify-between gap-3">
        <span class="text-sm font-medium text-white">Fotografias da avaria</span>
        <span class="text-xs text-silver-500">
          {photos.length}/{MAX_PHOTOS}
        </span>
      </div>

      <label
        class="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-white/15 bg-ink-900 px-4 py-7 text-center transition hover:border-gold-500/40 hover:bg-ink-800"
        for="fotos"
      >
        <span class="flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/25 bg-gold-500/10 text-gold-400">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 7h3l2-3h6l2 3h3v13H4V7Z" />
            <circle cx="12" cy="13" r="4" />
          </svg>
        </span>
        <span class="text-sm font-semibold text-white">Adicionar fotografias</span>
        <span class="text-xs text-silver-500">JPG, PNG, WebP ou HEIC · máximo {MAX_FILE_MB} MB por ficheiro</span>
        <input
          id="fotos"
          type="file"
          accept="image/*"
          multiple
          class="sr-only"
          onChange={(event) => {
            onAdd(event.currentTarget.files);
            event.currentTarget.value = '';
          }}
        />
      </label>

      {photos.length > 0 && (
        <ul class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((photo) => (
            <li class="relative overflow-hidden rounded-lg border border-white/10 bg-ink-900">
              <img src={photo.preview} alt="" class="h-24 w-full object-cover" />
              <button
                type="button"
                onClick={() => onRemove(photo.id)}
                aria-label="Remover fotografia"
                class="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-ink-950/85 text-white transition hover:bg-red-500/80"
              >
                ×
              </button>
              <div class="p-2.5">
                <p class="truncate text-xs text-silver-300">{photo.file.name}</p>
                <p
                  class={[
                    'mt-0.5 text-xs font-semibold',
                    photo.status === 'erro' ? 'text-red-300' : photo.status === 'concluida' ? 'text-gold-300' : 'text-silver-400',
                  ].join(' ')}
                >
                  {statusLabel[photo.status]}
                  {photo.status === 'a-enviar' && ` ${Math.round(photo.progress * 100)}%`}
                </p>
                {photo.status === 'a-enviar' && (
                  <div class="mt-1 h-1 overflow-hidden rounded-full bg-white/10">
                    <div class="h-full bg-gold-500 transition-all" style={{ width: `${photo.progress * 100}%` }} />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
