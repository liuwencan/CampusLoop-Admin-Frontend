import type { AdminUserDetailDto, AdminUserDto } from '@/api/user/user.dto'
import type { ManagedUser } from '@/modules/user/types/user.types'
import type { ResourceDetail } from '@/shared/types/admin'
import {
  ACCOUNT_STATUS_LABELS,
  IDENTITY_STATUS_LABELS,
  ROLE_LABELS,
} from '@/shared/constants/admin'
import { dateTime } from '@/shared/utils/admin'
export function toManagedUser(dto: AdminUserDto): ManagedUser {
  return {
    id: dto.id,
    name: dto.nickname?.trim() || dto.username?.trim() || `用户 ${dto.id}`,
    avatarUrl: dto.avatarUrl,
    username: dto.username,
    phone: dto.phone,
    role: dto.role,
    status: dto.accountStatus,
    createdAt: dto.createdAt,
  }
}
export function toUserDetail(dto: AdminUserDetailDto): ResourceDetail {
  const u = dto.user
  const user = toManagedUser(u)
  return {
    avatar: { name: user.name, url: user.avatarUrl },
    title: `用户详情 #${u.id}`,
    sections: [
      {
        title: '基本资料',
        fields: [
          { label: '用户 ID', value: u.id },
          { label: '昵称', value: u.nickname },
          { label: '用户名', value: u.username },
          { label: '手机号', value: u.phone },
          { label: '角色', value: ROLE_LABELS[u.role] },
          { label: '状态', value: ACCOUNT_STATUS_LABELS[u.accountStatus] },
          { label: '注册时间', value: dateTime(u.createdAt) },
          { label: '更新时间', value: dateTime(u.updatedAt) },
        ],
      },
      {
        title: '身份与交易',
        fields: [
          {
            label: '校园认证',
            value: IDENTITY_STATUS_LABELS[dto.campusIdentityStatus] || dto.campusIdentityStatus,
          },
          {
            label: '实名认证',
            value: IDENTITY_STATUS_LABELS[dto.realIdentityStatus] || dto.realIdentityStatus,
          },
          { label: '学校', value: dto.schoolName },
          { label: '校区', value: dto.campusName },
          { label: '发布商品数', value: dto.itemCount },
          { label: '买入订单数', value: dto.buyingOrderCount },
          { label: '卖出订单数', value: dto.sellingOrderCount },
        ],
      },
    ],
  }
}
