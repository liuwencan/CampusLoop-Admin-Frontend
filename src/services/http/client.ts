import axios from 'axios'
import type { ApiResponse } from '@/shared/types/http'
import { AppError, normalizeError } from '@/services/http/error'

declare module 'axios' {
  interface AxiosRequestConfig {
    publicRequest?: boolean
  }
}

interface SessionHandlers {
  getToken: () => string | null
  onUnauthorized: () => void
}

let sessionHandlers: SessionHandlers | undefined
export function configureHttpSession(handlers: SessionHandlers): void {
  sessionHandlers = handlers
}

export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = sessionHandlers?.getToken()
  if (!config.publicRequest && token) config.headers.Authorization = `Bearer ${token}`
  return config
})

http.interceptors.response.use(
  (response) => {
    const body = response.data as ApiResponse<unknown>
    if (!body || typeof body.success !== 'boolean')
      throw new AppError('服务返回格式异常，请稍后重试')
    if (!body.success) {
      if (!response.config.publicRequest && body.errorCode === 'AUTH_NOT_LOGIN')
        sessionHandlers?.onUnauthorized()
      throw new AppError(body.message || '操作失败，请稍后重试', body.errorCode, response.status)
    }
    return response
  },
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.publicRequest
    ) {
      sessionHandlers?.onUnauthorized()
    }
    return Promise.reject(normalizeError(error))
  },
)
