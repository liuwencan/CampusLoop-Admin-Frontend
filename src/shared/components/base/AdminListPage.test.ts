import { afterEach, describe, expect, it } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import { Alert, Button, Empty, Input, InputNumber, Select, Table } from 'ant-design-vue'
import AdminListPage from '@/shared/components/base/AdminListPage.vue'
const wrappers: ReturnType<typeof mount>[] = []
afterEach(() => {
  wrappers.forEach((w) => w.unmount())
  wrappers.length = 0
})
describe('后台列表交互', () => {
  it('渲染服务端数据及总数，查询重置按服务端筛选发送', async () => {
    const wrapper = mount(AdminListPage, {
      props: {
        title: '用户管理',
        columns: [
          { title: 'ID', dataIndex: 'id' },
          { title: '昵称', dataIndex: 'name' },
        ],
        rows: [{ id: 1, name: '测试同学' }],
        filters: [],
        pagination: { current: 1, pageSize: 20, total: 35 },
        loading: false,
        error: '',
        total: 35,
      },
      global: { plugins: [Alert, Button, Empty, Input, InputNumber, Select, Table] },
    })
    wrappers.push(wrapper)
    expect(wrapper.text()).toContain('测试同学')
    expect(wrapper.get('section').attributes('aria-label')).toBe('用户管理列表')
    expect(wrapper.text()).not.toContain('用户管理')
    expect(wrapper.get('form').text()).toContain('共 35 条记录')
    await wrapper.get('[aria-label="搜索关键词"]').setValue(' 教材 ')
    await wrapper.get('form').trigger('submit')
    expect(wrapper.emitted('search')?.[0]).toEqual([{ keyword: '教材' }])
    const reset = wrapper
      .findAll('button')
      .find((button) => button.text().replace(/\s/g, '') === '重置')!
    await reset.trigger('click')
    await flushPromises()
    expect(wrapper.emitted('search')?.[1]).toEqual([{}])
  })
})
