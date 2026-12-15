<script setup lang="ts">
import type { TableColumnsType } from 'ant-design-vue'
import AdminListPage from '@/shared/components/base/AdminListPage.vue'
import ResourceDetailDrawer from '@/shared/components/base/ResourceDetailDrawer.vue'
import AdminActionDialog from '@/shared/components/base/AdminActionDialog.vue'
import AccountAvatar from '@/shared/components/base/AccountAvatar.vue'
import { statusAction, useUsers } from '@/modules/user/composables/useUsers'
import type { ManagedUser } from '@/modules/user/types/user.types'
import { ACCOUNT_STATUS_LABELS, ROLE_LABELS } from '@/shared/constants/admin'
import { dateTime, enumOptions } from '@/shared/utils/admin'
const {
  list,
  detail,
  action,
  actionOpen,
  submitting,
  dialog,
  canStatus,
  canRole,
  openAction,
  submit,
} = useUsers()
const { rows, loading, error, total, pagination } = list
const {
  open: detailOpen,
  loading: detailLoading,
  error: detailError,
  detail: selectedDetail,
} = detail
const columns: TableColumnsType<ManagedUser> = [
  { title: 'ID', dataIndex: 'id', width: 80 },
  { title: '昵称 / 用户名', key: 'name', width: 220 },
  { title: '手机号', dataIndex: 'phone', width: 135 },
  { title: '角色', key: 'role', width: 110 },
  { title: '状态', key: 'status', width: 100 },
  { title: '注册时间', key: 'createdAt', width: 165 },
  { title: '操作', key: 'actions', width: 190, align: 'right' },
]
const filters = [
  { key: 'role', label: '用户角色', options: enumOptions(ROLE_LABELS) },
  { key: 'accountStatus', label: '账号状态', options: enumOptions(ACCOUNT_STATUS_LABELS) },
]
</script>
<template>
  <AdminListPage
    title="用户管理"
    :columns="columns"
    :rows="rows"
    :filters="filters"
    :pagination="pagination"
    :loading="loading"
    :error="error"
    :total="total"
    @search="list.search"
    @refresh="list.load"
    ><template #bodyCell="{ column, record }"
      ><template v-if="column.key === 'name'"
        ><div class="user-identity">
          <AccountAvatar :name="record.name" :url="record.avatarUrl" :size="36" />
          <div class="user-names">
            <div :title="record.name">{{ record.name }}</div>
            <small :title="record.username">{{ record.username || '未设置用户名' }}</small>
          </div>
        </div></template
      ><template v-else-if="column.key === 'role'">{{
        ROLE_LABELS[record.role] || record.role
      }}</template
      ><template v-else-if="column.key === 'status'"
        ><a-tag :color="record.status === 'ACTIVE' ? 'blue' : 'default'">{{
          ACCOUNT_STATUS_LABELS[record.status] || record.status
        }}</a-tag></template
      ><template v-else-if="column.key === 'createdAt'">{{ dateTime(record.createdAt) }}</template
      ><template v-else-if="column.key === 'actions'"
        ><div class="table-actions">
          <a-button type="link" size="small" @click="detail.show(record.id)">详情</a-button
          ><a-button
            v-if="canStatus(record)"
            type="default"
            size="small"
            :danger="record.status === 'ACTIVE'"
            :disabled="submitting"
            @click="openAction(record, 'status')"
            >{{ statusAction(record).label }}</a-button
          ><a-button
            v-if="canRole(record)"
            type="link"
            size="small"
            :disabled="submitting"
            @click="openAction(record, 'role')"
            >改角色</a-button
          >
        </div></template
      ></template
    ></AdminListPage
  >
  <ResourceDetailDrawer
    v-model:open="detailOpen"
    :detail="selectedDetail"
    :loading="detailLoading"
    :error="detailError"
    @retry="detail.retry"
  />
  <AdminActionDialog
    v-model:open="actionOpen"
    v-bind="dialog"
    selection-label="目标角色"
    :submitting="submitting"
    :reason-required="action === 'status'"
    @submit="submit"
  />
</template>
<style scoped>
.user-identity {
  display: flex;
  align-items: center;
  gap: 10px;
}
.user-names {
  min-width: 0;
}
.user-names > * {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
small {
  color: var(--color-muted);
  font-size: 11px;
}
</style>
