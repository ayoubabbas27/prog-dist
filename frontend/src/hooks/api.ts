const DEFAULT_API_BASE_URL = 'http://localhost:8000/api'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL
const ACCESS_TOKEN_KEY = 'yoevnt_access_token'
const REFRESH_TOKEN_KEY = 'yoevnt_refresh_token'

export class ApiError extends Error {
  status: number
  details: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export interface StoredAuth {
  accessToken: string
  refreshToken: string
}

export function readStoredAuth(): StoredAuth | null {
  if (typeof window === 'undefined') return null
  const accessToken = window.localStorage.getItem(ACCESS_TOKEN_KEY)
  const refreshToken = window.localStorage.getItem(REFRESH_TOKEN_KEY)
  if (!accessToken || !refreshToken) return null
  return { accessToken, refreshToken }
}

export function storeAuthTokens(accessToken: string, refreshToken: string) {
  if (typeof window === 'undefined') return
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearStoredAuth() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_TOKEN_KEY)
}

function getAccessToken() {
  return readStoredAuth()?.accessToken
}

async function readError(response: Response) {
  try {
    const payload = await response.json()
    return {
      message: typeof payload?.message === 'string' ? payload.message : response.statusText,
      details: payload,
    }
  } catch {
    return {
      message: response.statusText || 'Request failed.',
      details: null,
    }
  }
}

async function refreshAccessToken() {
  const stored = readStoredAuth()
  if (!stored?.refreshToken) return false

  const response = await fetch(`${API_BASE_URL}/auth/refresh/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh: stored.refreshToken }),
  })

  if (!response.ok) return false

  const payload = await response.json()
  if (typeof payload?.access === 'string' && typeof payload?.refresh === 'string') {
    storeAuthTokens(payload.access, payload.refresh)
    return true
  }

  if (typeof payload?.access === 'string') {
    storeAuthTokens(payload.access, stored.refreshToken)
    return true
  }

  return false
}

export async function requestJson<T>(path: string, options: RequestInit = {}, retryOnAuthFailure = true): Promise<T> {
  const headers = new Headers(options.headers)
  const hasBody = options.body !== undefined && options.body !== null

  if (hasBody && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const accessToken = getAccessToken()
  if (accessToken && !headers.has('Authorization') && !path.includes('/auth/login/') && !path.includes('/auth/register/')) {
    headers.set('Authorization', `Bearer ${accessToken}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  if (response.status === 401 && retryOnAuthFailure && !path.includes('/auth/login/') && !path.includes('/auth/register/') && !path.includes('/auth/refresh/')) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      return requestJson<T>(path, options, false)
    }
    clearStoredAuth()
  }

  if (!response.ok) {
    const error = await readError(response)
    throw new ApiError(error.message, response.status, error.details)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return response.json() as Promise<T>
}
