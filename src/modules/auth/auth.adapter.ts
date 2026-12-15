import type { LoginRequestDto, LoginResponseDto } from '@/api/auth/auth.dto'
import type { AuthSession, LoginFields, LoginMode } from '@/modules/auth/types/auth.types'

export function toLoginRequest(mode: LoginMode, fields: LoginFields): LoginRequestDto {
  switch (mode) {
    case 'PHONE_CODE':
      return { loginMode: mode, phone: fields.phone.trim(), code: fields.code.trim() }
    case 'PHONE_PASSWORD':
      return { loginMode: mode, phone: fields.phone.trim(), password: fields.password }
    case 'USERNAME_PASSWORD':
      return { loginMode: mode, username: fields.username.trim(), password: fields.password }
  }
}

export function toAuthSession(dto: LoginResponseDto): AuthSession {
  return {
    token: dto.token,
    user: {
      id: dto.userId,
      name: dto.profile.nickname,
      username: dto.profile.username,
      avatarUrl: dto.profile.avatarUrl,
      role: dto.profile.role,
    },
  }
}
