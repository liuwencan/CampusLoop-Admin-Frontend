export interface AdminUserDto {
  id: number
  username: string | null
  nickname: string | null
  avatarUrl: string | null
  phone: string | null
  role: 'USER' | 'ADMIN' | 'SUPER_ADMIN' | 'AI'
  accountStatus: 'ACTIVE' | 'DISABLED'
  createdAt: string | null
  updatedAt: string | null
}
export interface AdminUserDetailDto {
  user: AdminUserDto
  campusIdentityStatus: string
  realIdentityStatus: string
  schoolName: string | null
  campusName: string | null
  itemCount: number
  buyingOrderCount: number
  sellingOrderCount: number
}
