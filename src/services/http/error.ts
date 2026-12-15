import axios from 'axios'
import { message } from 'ant-design-vue'

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string | null = null,
    public readonly status?: number,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function normalizeError(error: unknown): AppError {
  if (error instanceof AppError) return error
  if (axios.isAxiosError(error)) {
    const body: unknown = error.response?.data
    const detail = typeof body === 'object' && body !== null ? body : {}
    const serverMessage =
      'message' in detail && typeof detail.message === 'string' ? detail.message : null
    const code =
      'errorCode' in detail && typeof detail.errorCode === 'string' ? detail.errorCode : null
    const fallback =
      error.code === 'ECONNABORTED'
        ? '请求超时，请稍后重试'
        : error.response
          ? '请求失败，请稍后重试'
          : '暂时无法连接服务，请检查网络后重试'
    return new AppError(serverMessage || fallback, code, error.response?.status)
  }
  return new AppError(error instanceof Error ? error.message : '操作失败，请稍后重试')
}

export function showError(error: unknown): void {
  void message.error(normalizeError(error).message)
}
