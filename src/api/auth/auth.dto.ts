export type LoginRequestDto =
  | { loginMode: 'PHONE_CODE'; phone: string; code: string }
  | { loginMode: 'PHONE_PASSWORD'; phone: string; password: string }
  | { loginMode: 'USERNAME_PASSWORD'; username: string; password: string }

export interface PhoneCodeRequestDto {
  phone: string
}

export interface LoginResponseDto {
  userId: number
  token: string
  profile: {
    id: number
    username: string | null
    nickname: string
    avatarUrl: string | null
    role: 'USER' | 'ADMIN' | 'SUPER_ADMIN'
    accountStatus: 'ACTIVE' | 'DISABLED'
    campusIdentityStatus: string
    realIdentityStatus: string
  }
}
