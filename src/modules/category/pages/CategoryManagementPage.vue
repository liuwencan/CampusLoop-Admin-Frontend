<script setup lang="ts">
import { computed } from 'vue'
import { PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { Empty } from 'ant-design-vue'
import type { TableColumnsType } from 'ant-design-vue'
import ManagementPage from '@/shared/components/base/ManagementPage.vue'
import CategoryEditor from '@/modules/category/components/CategoryEditor.vue'
import { useCategories } from '@/modules/category/composables/useCategories'
import { CATEGORY_STATUS_OPTIONS } from '@/modules/category/category.constants'
import type { Category } from '@/modules/category/types/category.types'

const {
  categories,
  loading,
  loadError,
  keyword,
  status,
  currentPage,
  pageSize,
  filteredCategories,
  editorOpen,
  editingCategory,
  saving,
  deletingId,
  busy,
  loadCategories,
  openEditor,
  saveCategory,
  removeCategory,
  resetFilters,
} = useCategories()
const columns: TableColumnsType<Category> = [
  { title: '分类 ID', dataIndex: 'id', width: 110 },
  { title: '分类名称', dataIndex: 'name', ellipsis: true },
  { title: '排序值', dataIndex: 'sortOrder', width: 120 },
  { title: '状态', key: 'status', width: 120 },
  { title: '操作', key: 'actions', width: 150, align: 'right' },
]
const pagination = computed(() => ({
  current: currentPage.value,
  pageSize: pageSize.value,
  total: filteredCategories.value.length,
  showSizeChanger: true,
  showTotal: (total: number) => `共 ${total} 个分类`,
  onChange: (page: number, size: number) => {
    pageSize.value = size
    currentPage.value = page
  },
}))
</script>

<template>
  <ManagementPage
    list-title="分类列表"
    :columns="columns"
    empty-title="暂无分类"
    empty-description="新增分类，让好物各有所属。"
  >
    <template #content>
      <div class="category-toolbar">
        <a-input
          v-model:value="keyword"
          class="category-search"
          placeholder="搜索分类名称"
          aria-label="搜索分类名称"
          allow-clear
          ><template #prefix><SearchOutlined /></template></a-input
        ><a-select
          v-model:value="status"
          class="category-status"
          :options="CATEGORY_STATUS_OPTIONS"
          aria-label="筛选分类状态"
        /><a-button @click="resetFilters">重置</a-button
        ><a-button :loading="loading" :disabled="busy" @click="loadCategories"
          ><ReloadOutlined />刷新</a-button
        >
        <span class="list-total">共 {{ categories.length }} 个分类</span>
        <a-button type="primary" :disabled="busy || loading" @click="openEditor()">
          <PlusOutlined />新增分类
        </a-button>
      </div>
      <a-alert
        v-if="loadError"
        class="category-error"
        type="error"
        show-icon
        message="分类加载失败"
        :description="loadError"
        ><template #action
          ><a-button size="small" :loading="loading" @click="loadCategories"
            >重试</a-button
          ></template
        ></a-alert
      >
      <a-table
        class="category-table"
        :columns="columns"
        :data-source="filteredCategories"
        :loading="loading"
        :pagination="pagination"
        :scroll="{ x: 700 }"
        row-key="id"
        size="middle"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'status'"
            ><a-tag :color="record.enabled ? 'blue' : 'default'">{{
              record.enabled ? '已启用' : '已停用'
            }}</a-tag></template
          >
          <template v-else-if="column.key === 'actions'"
            ><div class="category-actions">
              <a-button
                type="link"
                size="small"
                :disabled="busy || loading"
                :aria-label="`编辑分类 ${record.name}`"
                @click="openEditor(record)"
                >编辑</a-button
              ><a-popconfirm
                :title="`确认删除「${record.name}」？`"
                description="删除后无法恢复，已被商品引用的分类无法删除。"
                ok-text="删除"
                cancel-text="取消"
                :ok-button-props="{ danger: true }"
                :disabled="busy || loading"
                @confirm="removeCategory(record)"
                ><a-button
                  type="link"
                  size="small"
                  danger
                  :loading="deletingId === record.id"
                  :disabled="busy || loading"
                  :aria-label="`删除分类 ${record.name}`"
                  >删除</a-button
                ></a-popconfirm
              >
            </div></template
          >
        </template>
        <template #emptyText
          ><div class="category-empty">
            <a-empty
              :image="Empty.PRESENTED_IMAGE_SIMPLE"
              :description="
                loadError
                  ? '暂时无法加载分类，请重试'
                  : categories.length
                    ? '没有符合筛选条件的分类'
                    : '暂无分类，点击“新增分类”创建'
              "
            /></div
        ></template>
      </a-table>
    </template>
  </ManagementPage>
  <CategoryEditor
    v-model:open="editorOpen"
    :category="editingCategory"
    :saving="saving"
    @save="saveCategory"
  />
</template>

<style scoped>
.category-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 24px;
}
.category-search {
  width: 260px;
}
.category-search :deep(.ant-input-prefix) {
  margin-right: 8px;
  color: var(--color-muted);
}
.category-status {
  width: 140px;
}
.category-error {
  margin: 0 24px 24px;
}
.category-table :deep(.ant-table) {
  font-size: 13px;
}
.category-table :deep(.ant-table-thead > tr > th) {
  background: var(--color-content);
  color: var(--color-muted);
  font-size: 12px;
}
.category-table :deep(.ant-table-thead > tr > th:first-child),
.category-table :deep(.ant-table-tbody > tr > td:first-child) {
  padding-left: 24px;
}
.category-table :deep(.ant-table-pagination) {
  padding: 0 24px;
}
.category-actions {
  display: flex;
  justify-content: flex-end;
  gap: 4px;
}
.category-empty {
  display: grid;
  min-height: 280px;
  place-items: center;
}
.category-empty :deep(.ant-empty-description) {
  color: var(--color-muted);
  font-size: 12px;
}
@media (max-width: 760px) {
  .category-toolbar {
    gap: 10px;
    padding: 20px 16px;
  }
  .category-search {
    width: 100%;
  }
  .category-status {
    flex: 1;
    min-width: 110px;
  }
  .category-table :deep(.ant-table-pagination) {
    padding: 0 12px;
  }
  .category-error {
    margin-inline: 16px;
  }
}
</style>
