export interface PhoneCodeOption {
  code: string;
  iso: string;
  country: string;
  example: string;
}

export const DEFAULT_PHONE_CODE = '+351';

export const PHONE_CODES: PhoneCodeOption[] = [
  { code: '+351', iso: 'PT', country: 'Portugal', example: '912 345 678' },
  { code: '+55', iso: 'BR', country: 'Brasil', example: '11 91234 5678' },
  { code: '+34', iso: 'ES', country: 'Espanha', example: '612 345 678' },
  { code: '+33', iso: 'FR', country: 'França', example: '6 12 34 56 78' },
  { code: '+44', iso: 'UK', country: 'Reino Unido', example: '7700 900077' },
  { code: '+49', iso: 'DE', country: 'Alemanha', example: '151 23456789' },
  { code: '+41', iso: 'CH', country: 'Suíça', example: '79 123 45 67' },
  { code: '+244', iso: 'AO', country: 'Angola', example: '923 456 789' },
  { code: '+238', iso: 'CV', country: 'Cabo Verde', example: '991 23 45' },
  { code: '+258', iso: 'MZ', country: 'Moçambique', example: '82 123 4567' },
  { code: '+245', iso: 'GW', country: 'Guiné-Bissau', example: '955 123 456' },
  { code: '+239', iso: 'ST', country: 'São Tomé e Príncipe', example: '991 2345' },
  { code: '+39', iso: 'IT', country: 'Itália', example: '320 123 4567' },
  { code: '+32', iso: 'BE', country: 'Bélgica', example: '470 12 34 56' },
  { code: '+31', iso: 'NL', country: 'Países Baixos', example: '6 12345678' },
  { code: '+352', iso: 'LU', country: 'Luxemburgo', example: '621 123 456' },
  { code: '+353', iso: 'IE', country: 'Irlanda', example: '85 123 4567' },
  { code: '+1', iso: 'US/CA', country: 'EUA / Canadá', example: '202 555 0143' },
  { code: '+380', iso: 'UA', country: 'Ucrânia', example: '50 123 4567' },
  { code: '+40', iso: 'RO', country: 'Roménia', example: '712 345 678' },
  { code: '+48', iso: 'PL', country: 'Polónia', example: '501 234 567' },
  { code: '+91', iso: 'IN', country: 'Índia', example: '98765 43210' },
  { code: '+977', iso: 'NP', country: 'Nepal', example: '984 1234567' },
  { code: '+880', iso: 'BD', country: 'Bangladesh', example: '1712 345678' },
  { code: '+92', iso: 'PK', country: 'Paquistão', example: '300 1234567' },
  { code: '+46', iso: 'SE', country: 'Suécia', example: '70 123 45 67' },
  { code: '+47', iso: 'NO', country: 'Noruega', example: '412 34 567' },
  { code: '+45', iso: 'DK', country: 'Dinamarca', example: '20 12 34 56' },
  { code: '+43', iso: 'AT', country: 'Áustria', example: '664 1234567' },
];

const SORTED_BY_LENGTH = [...PHONE_CODES].sort((a, b) => b.code.length - a.code.length);

export function isPresetPhoneCode(code: string): boolean {
  return PHONE_CODES.some((option) => option.code === code);
}

export function findPhoneCodeOption(code: string): PhoneCodeOption | undefined {
  return PHONE_CODES.find((option) => option.code === code);
}

export function splitInternationalPhone(raw: string): { code: string; national: string } | null {
  const trimmed = raw.trim();
  if (!trimmed.startsWith('+') && !trimmed.startsWith('00')) {
    return null;
  }

  const normalized = trimmed.startsWith('00')
    ? `+${trimmed.slice(2).replace(/\D/g, '')}`
    : `+${trimmed.slice(1).replace(/\D/g, '')}`;

  for (const option of SORTED_BY_LENGTH) {
    if (normalized.startsWith(option.code) && normalized.length > option.code.length + 3) {
      return {
        code: option.code,
        national: normalized.slice(option.code.length),
      };
    }
  }

  const spaced = trimmed.replace(/^00/, '+').match(/^(\+[1-9]\d{0,3})[\s-]+([\d\s()-]{4,})$/);
  if (spaced) {
    const digits = spaced[2].replace(/\D/g, '');
    if (digits.length >= 4) {
      return {
        code: spaced[1],
        national: digits,
      };
    }
  }

  return null;
}
