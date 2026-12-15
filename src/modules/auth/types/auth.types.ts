export type LoginMode = 'PHONE_CODE' | 'PHONE_PASSWORD' | 'USERNAME_PASSWORD'
export type UserRole = 'USER' | 'ADMIN' | 'SUPER_ADMIN'

export interface AuthSession {
  token: string
  user: {
    id: number
    name: string
    username: string | null
    avatarUrl: string | null
    role: UserRole
  }
}

export interface LoginFields {
  phone: string
  username: string
  code: string
  password: string
}
