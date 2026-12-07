// No server is involved: fetch is replaced, and each test loads a fresh copy of
// the client because it keeps the access token and the running refresh in memory.
type Client = typeof import('@/api/client')

const REFRESH_KEY = 'happypet.refresh'
let client: Client
let stored: Map<string, string>
let fetchMock: jest.Mock
const realFetch = globalThis.fetch

const reply = (status: number, body?: unknown) => ({
  ok: status >= 200 && status < 300,
  status,
  json: jest.fn(async () => body),
})
const session = (n: number) => reply(200, { accessToken: `access-${n}`, refreshToken: `refresh-${n}`, email: 'a@b.ge' })
const calls = () =>
  fetchMock.mock.calls.map(([url, init]) => ({
    path: String(url).replace(/^https?:\/\/[^/]+/, ''),
    token: (init.headers as Record<string, string>).Authorization,
    body: init.body as string | undefined,
  }))

beforeEach(() => {
  jest.resetModules()
  fetchMock = jest.fn()
  globalThis.fetch = fetchMock as unknown as typeof fetch
  client = require('@/api/client')
  stored = require('@/api/storage').storage.values
  stored.clear()
})

afterAll(() => {
  globalThis.fetch = realFetch
})

describe('network failure', () => {
  test('is reported as NETWORK with status 0', async () => {
    fetchMock.mockRejectedValue(new TypeError('Network request failed'))
    await expect(client.apiGet('/api/v1/pet/1')).rejects.toMatchObject({ status: 0, code: 'NETWORK' })
  })

  test('a request that never answers is aborted after 15 seconds', async () => {
    jest.useFakeTimers()
    fetchMock.mockImplementation(
      (_url, init) => new Promise((_resolve, reject) => init.signal.addEventListener('abort', () => reject(new Error('aborted')))),
    )
    const result = expect(client.apiGet('/slow')).rejects.toMatchObject({ code: 'NETWORK' })
    await jest.advanceTimersByTimeAsync(15_000)
    await result
    jest.useRealTimers()
  })

  test('during a refresh does not sign the user out', async () => {
    stored.set(REFRESH_KEY, 'refresh-0')
    fetchMock.mockRejectedValue(new TypeError('offline'))
    await expect(client.refreshSession()).rejects.toMatchObject({ code: 'NETWORK' })
    expect(stored.get(REFRESH_KEY)).toBe('refresh-0')
  })
})

describe('expired access token', () => {
  test('is refreshed once and the call repeated with the new token', async () => {
    stored.set(REFRESH_KEY, 'refresh-0')
    fetchMock
      .mockResolvedValueOnce(reply(401))
      .mockResolvedValueOnce(session(1))
      .mockResolvedValueOnce(reply(200, { id: 1 }))

    await expect(client.apiGet('/api/v1/pet/1')).resolves.toEqual({ id: 1 })
    expect(calls().map((call) => call.path)).toEqual(['/api/v1/pet/1', '/api/v1/auth/refresh', '/api/v1/pet/1'])
    expect(calls()[1].body).toBe(JSON.stringify({ refreshToken: 'refresh-0' }))
    expect(calls()[2].token).toBe('Bearer access-1')
    expect(stored.get(REFRESH_KEY)).toBe('refresh-1')
  })

  test('with a rejected refresh token ends the session', async () => {
    stored.set(REFRESH_KEY, 'refresh-0')
    const expired = jest.fn()
    client.setSessionExpiredHandler(expired)
    fetchMock.mockResolvedValue(reply(401))

    await expect(client.apiGet('/api/v1/pet/1')).rejects.toMatchObject({ status: 401 })
    expect(expired).toHaveBeenCalledTimes(1)
    expect(stored.has(REFRESH_KEY)).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  test('is not retried a second time', async () => {
    stored.set(REFRESH_KEY, 'refresh-0')
    fetchMock.mockResolvedValueOnce(reply(401)).mockResolvedValueOnce(session(1)).mockResolvedValue(reply(401))
    await expect(client.apiGet('/x')).rejects.toMatchObject({ status: 401 })
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  // The API replaces the refresh token on every use, so two refreshes would log the user out.
  test('two calls failing together share one refresh', async () => {
    stored.set(REFRESH_KEY, 'refresh-0')
    const seen = new Set<string>()
    fetchMock.mockImplementation(async (url: string) => {
      if (url.endsWith('/auth/refresh')) return session(1)
      if (seen.has(url)) return reply(200, {})
      seen.add(url)
      return reply(401)
    })

    await Promise.all([client.apiGet('/a'), client.apiGet('/b')])
    expect(calls().filter((call) => call.path === '/api/v1/auth/refresh')).toHaveLength(1)
  })

  test('anonymous calls never trigger a refresh', async () => {
    stored.set(REFRESH_KEY, 'refresh-0')
    fetchMock.mockResolvedValue(reply(401, { code: 'INVALID_CREDENTIALS' }))
    await expect(client.apiPost('/api/v1/auth/verify-email', {})).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' })
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe('responses', () => {
  test('204 resolves with nothing and the body is not read', async () => {
    const response = reply(204)
    fetchMock.mockResolvedValue(response)
    await expect(client.apiDelete('/api/v1/marketplace/listings/1')).resolves.toBeUndefined()
    expect(response.json).not.toHaveBeenCalled()
  })

  test('an error body becomes an ApiError', async () => {
    fetchMock.mockResolvedValue(reply(400, { code: 'LISTING_EXPIRED', message: 'old', errors: null }))
    await expect(client.apiGet('/x')).rejects.toMatchObject({ status: 400, code: 'LISTING_EXPIRED', serverMessage: 'old' })
  })

  test('an error without JSON still has a code', async () => {
    const response = reply(502)
    response.json.mockRejectedValue(new SyntaxError('not json'))
    fetchMock.mockResolvedValue(response)
    await expect(client.apiGet('/x')).rejects.toMatchObject({ code: 'HTTP_502' })
  })
})
