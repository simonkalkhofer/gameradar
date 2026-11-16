import type { UserPosition } from './filters';

export type LocationFailure = 'denied' | 'unavailable' | 'timeout' | 'unsupported';

export type LocationResult =
  { ok: true; position: UserPosition } | { ok: false; reason: LocationFailure; message: string };

export const LOCATION_TIMEOUT_MS = 10_000;

export const LOCATION_MESSAGES: Readonly<Record<LocationFailure, string>> = {
  denied:
    'Dein Standort wurde nicht freigegeben. Du kannst ihn in den Browser-Einstellungen erlauben und es dann erneut versuchen.',
  unavailable: 'Dein Standort konnte nicht ermittelt werden. Bitte versuche es später erneut.',
  timeout: 'Die Standortbestimmung hat zu lange gedauert. Bitte versuche es erneut.',
  unsupported: 'Dein Browser unterstützt keine Standortbestimmung.',
};

function failure(reason: LocationFailure): LocationResult {
  return { ok: false, reason, message: LOCATION_MESSAGES[reason] };
}

/** Asks the browser for the position once (this is what triggers the browser's own dialog). */
export function requestBrowserPosition(): Promise<LocationResult> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve(failure('unsupported'));
  }
  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (result) =>
        resolve({
          ok: true,
          position: { lat: result.coords.latitude, lng: result.coords.longitude },
        }),
      (error) => {
        // GeolocationPositionError codes: 1 = denied, 2 = unavailable, 3 = timeout.
        resolve(
          failure(error.code === 1 ? 'denied' : error.code === 3 ? 'timeout' : 'unavailable'),
        );
      },
      { enableHighAccuracy: false, timeout: LOCATION_TIMEOUT_MS, maximumAge: 0 },
    );
  });
}
