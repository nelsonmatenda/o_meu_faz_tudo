import { sanitizeInput } from '@/lib/sanitize';

interface KnownArea {
  name: string;
  lat: number;
  lon: number;
}

const KNOWN_AREAS: KnownArea[] = [
  { name: 'Aveiro', lat: 40.6405, lon: -8.6538 },
  { name: 'Ílhavo', lat: 40.6003, lon: -8.6675 },
  { name: 'Gafanha da Nazaré', lat: 40.6356, lon: -8.7124 },
  { name: 'Praia da Vagueira', lat: 40.5586, lon: -8.7652 },
  { name: 'Vagos', lat: 40.5546, lon: -8.6817 },
  { name: 'Oliveira do Bairro', lat: 40.5142, lon: -8.494 },
  { name: 'Esgueira', lat: 40.6512, lon: -8.6288 },
  { name: 'São Bernardo', lat: 40.6203, lon: -8.6274 },
  { name: 'Águeda', lat: 40.5772, lon: -8.4446 },
  { name: 'Albergaria-a-Velha', lat: 40.6929, lon: -8.4796 },
  { name: 'Estarreja', lat: 40.7525, lon: -8.571 },
  { name: 'Ovar', lat: 40.8596, lon: -8.6253 },
];

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function findNearestServedArea(lat: number, lon: number, maxDistanceKm = 35): string | null {
  let bestName: string | null = null;
  let bestDist = Infinity;

  for (const area of KNOWN_AREAS) {
    const dist = haversineKm(lat, lon, area.lat, area.lon);
    if (dist < bestDist) {
      bestDist = dist;
      bestName = area.name;
    }
  }

  return bestDist <= maxDistanceKm ? bestName : null;
}

export async function reverseGeocodeLocality(lat: number, lon: number): Promise<string | null> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 6000);

  try {
    const url = new URL('https://api.bigdatacloud.net/data/reverse-geocode-client');
    url.searchParams.set('latitude', String(lat));
    url.searchParams.set('longitude', String(lon));
    url.searchParams.set('localityLanguage', 'pt');

    const response = await fetch(url.toString(), { signal: controller.signal });
    if (response.ok) {
      const data = (await response.json()) as {
        locality?: unknown;
        city?: unknown;
        principalSubdivision?: unknown;
      };

      const candidate =
        sanitizeInput(data.locality, { maxLength: 100 }) ||
        sanitizeInput(data.city, { maxLength: 100 }) ||
        sanitizeInput(data.principalSubdivision, { maxLength: 100 });

      if (candidate.length >= 2) {
        return candidate;
      }
    }
  } catch {
    // Fallback to nearest served locality below when offline or request times out.
  } finally {
    window.clearTimeout(timeoutId);
  }

  return findNearestServedArea(lat, lon);
}

export async function resolveGeolocationErrorMessage(code?: number): Promise<string> {
  if (code === 1) {
    try {
      if (typeof navigator !== 'undefined' && 'permissions' in navigator) {
        const status = await navigator.permissions.query({ name: 'geolocation' });
        if (status.state === 'denied') {
          return 'O acesso à localização está bloqueado no navegador. Autorize a localização nas definições do site (barra de endereço) e tente novamente.';
        }
      }
    } catch {
      // Permissions API indisponível: prossegue com deteção padrão.
    }

    if (typeof window !== 'undefined' && window.self !== window.top) {
      return 'O acesso à localização foi bloqueado pela janela incorporada. Abra a página num novo separador ou escreva a localidade manualmente.';
    }

    return 'Permissão de localização recusada. Ative o acesso no navegador ou escreva a localidade manualmente.';
  }

  if (code === 3) {
    return 'O pedido de localização expirou. Tente novamente ou escreva a localidade manualmente.';
  }

  return 'Não foi possível determinar a localização atual. Escreva a sua localidade manualmente.';
}
