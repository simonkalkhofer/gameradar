import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiFetch, setAccessTokenProvider } from './client';

function mockFetch(response: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
  setAccessTokenProvider(() => null);
});

describe('apiFetch', () => {
  it('returns parsed JSON and builds URL, query and headers', async () => {
    const fetchMock = mockFetch(jsonResponse({ ok: true }));
    const result = await apiFetch<{ ok: boolean }>('/venues', {
      query: { district: 7, empty: undefined },
      baseUrl: '/api/v1',
    });
    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('/api/v1/venues?district=7');
    expect((init.headers as Record<string, string>).Accept).toBe('application/json');
  });

  it('sends JSON bodies and the access token when one is registered', async () => {
    const fetchMock = mockFetch(jsonResponse({ id: 1 }, 201));
    setAccessTokenProvider(() => 'token-123');
    await apiFetch('/things', { method: 'POST', body: { name: 'x' }, baseUrl: '/api/v1' });
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"name":"x"}');
    const headers = init.headers as Record<string, string>;
    expect(headers['Content-Type']).toBe('application/json');
    expect(headers.Authorization).toBe('Bearer token-123');
  });

  it('returns undefined for 204 responses', async () => {
    mockFetch(new Response(null, { status: 204 }));
    await expect(apiFetch('/things/1', { method: 'DELETE', baseUrl: '/api/v1' })).resolves.toBe(
      undefined,
    );
  });

  it('normalizes HTTP errors to ApiError with a German message', async () => {
    mockFetch(jsonResponse({ statusCode: 404, message: 'Not Found', error: 'Not Found' }, 404));
    const error = await apiFetch('/missing', { baseUrl: '/api/v1' }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.status).toBe(404);
    expect(apiError.code).toBe('Not Found');
    expect(apiError.userMessage).toBe('Das haben wir nicht gefunden.');
    expect(apiError.details).toMatchObject({ statusCode: 404 });
  });

  it.each([
    [401, 'Bitte melde dich an, um fortzufahren.'],
    [403, 'Dafür fehlt dir die Berechtigung.'],
    [429, 'Zu viele Anfragen. Bitte warte einen Moment und versuche es dann erneut.'],
    [503, 'Auf dem Server ist ein Fehler aufgetreten. Bitte versuche es später erneut.'],
  ])('maps status %i to a German user message', async (status, message) => {
    mockFetch(new Response('boom', { status }));
    const error = (await apiFetch('/x', { baseUrl: '/api/v1' }).catch(
      (e: unknown) => e,
    )) as ApiError;
    expect(error.status).toBe(status);
    expect(error.code).toBe(`HTTP_${status}`);
    expect(error.userMessage).toBe(message);
  });

  it('normalizes network failures to status 0', async () => {
    mockFetch(new TypeError('Failed to fetch'));
    const error = (await apiFetch('/x', { baseUrl: '/api/v1' }).catch(
      (e: unknown) => e,
    )) as ApiError;
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(0);
    expect(error.code).toBe('NETWORK');
    expect(error.userMessage).toContain('Keine Verbindung');
  });
});
