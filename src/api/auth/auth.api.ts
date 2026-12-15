import { http } from '@/services/http/client'
import type { ApiResponse } from '@/shared/types/http'
import type { LoginRequestDto, LoginResponseDto, PhoneCodeRequestDto } from '@/api/auth/auth.dto'

const AUTH_ENDPOINTS = {
  LOGIN: '/api/business/auth/login',
  PHONE_CODE: '/api/business/auth/phone-code',
} as const

export async function login(request: LoginRequestDto): Promise<LoginResponseDto> {
  const response = await http.post<ApiResponse<LoginResponseDto>>(AUTH_ENDPOINTS.LOGIN, request, {
    publicRequest: true,
  })
  return response.data.data
}

export async function sendPhoneCode(request: PhoneCodeRequestDto): Promise<void> {
  await http.post<ApiResponse<null>>(AUTH_ENDPOINTS.PHONE_CODE, request, { publicRequest: true })
}
