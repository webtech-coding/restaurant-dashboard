import axios from 'axios'
import { toApiError } from './ApiError'

// Auth is cookie based: core-api sets httpOnly `accessToken` and `refreshToken` cookies,
// so the client never touches tokens. In dev, '/api' is proxied to core-api by vite.config.js.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
})

// The access cookie expires after 15 minutes. Once the browser drops it, core-api answers
// AUTH_REQUIRED (no token) rather than TOKEN_EXPIRED, so both trigger a refresh.
const REFRESHABLE_CODES = ['TOKEN_EXPIRED', 'AUTH_REQUIRED']

let refreshPromise = null
let onSessionExpired = () => {}

// Registered from main.jsx so this module doesn't import the store (avoids a circular import).
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler
}

const requestRefresh = async () => {
  try {
    return await api.post('/auth/refresh')
  } catch (error) {
    // Another tab won the token rotation race and already set fresh cookies: try once more.
    if (error.code === 'REFRESH_CONFLICT') return api.post('/auth/refresh')
    throw error
  }
}

// All concurrent 401s share one refresh request.
export const refreshSession = () => {
  refreshPromise ??= requestRefresh().finally(() => {
    refreshPromise = null
  })
  return refreshPromise
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const apiError = toApiError(error)
    const { config } = error

    const shouldRefresh =
      apiError.status === 401 &&
      REFRESHABLE_CODES.includes(apiError.code) &&
      config &&
      !config._retry &&
      // Auth endpoints never trigger a refresh, or a failed refresh would loop.
      !config.url?.startsWith('/auth/')

    if (!shouldRefresh) throw apiError

    config._retry = true
    try {
      await refreshSession()
    } catch (refreshError) {
      onSessionExpired()
      throw toApiError(refreshError)
    }
    return api(config)
  },
)
