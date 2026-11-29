import type { ComponentChildren } from 'preact';

interface Props {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ComponentChildren;
}

export default function Field({ id, label, error, hint, required, children }: Props) {
  return (
    <div class="space-y-2">
      <label for={id} class="block text-sm font-medium text-white">
        {label}
        {required && <span class="text-gold-400"> *</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} class="text-xs leading-relaxed text-silver-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} class="flex items-start gap-1.5 text-xs font-medium text-red-300" role="alert">
          <span aria-hidden="true">!</span>
          {error}
        </p>
      )}
    </div>
  );
}
