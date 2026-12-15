export interface ManagedUser {
  id: number
  name: string
  username: string | null
  avatarUrl: string | null
  phone: string | null
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN' | 'AI'
  status: 'ACTIVE' | 'DISABLED'
  createdAt: string | null
}
