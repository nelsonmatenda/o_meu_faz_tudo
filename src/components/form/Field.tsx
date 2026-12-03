import type { ComponentChildren } from 'preact';
import Tooltip from '@/components/ui/Tooltip';

interface Props {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  tooltip?: string;
  required?: boolean;
  children: ComponentChildren;
}

export default function Field({ id, label, error, hint, tooltip, required, children }: Props) {
  return (
    <div class="space-y-2">
      <div class="flex items-center gap-2">
        <label for={id} class="block text-sm font-medium text-white">
          {label}
          {required && <span class="text-gold-400"> *</span>}
        </label>
        {tooltip && (
          <Tooltip
            id={`${id}-tooltip`}
            label={`Ajuda sobre ${label}`}
            content={tooltip}
          />
        )}
      </div>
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
