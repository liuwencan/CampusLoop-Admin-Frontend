export function resolveAssetUrl(value: string): string {
  const source = value.trim()
  if (/^https?:\/\//i.test(source)) return source
  const base = (import.meta.env.VITE_ITEM_IMAGE_BASE_URL || '').replace(/\/+$/, '')
  if (!/^https?:\/\//i.test(base) && !/^\/(?!\/)/.test(base)) return ''
  const key = source.replace(/^\/+/, '')
  if (!key || key.split('/').some((part) => part === '..' || part === '.')) return ''
  return `${base}/${key.split('/').map(encodeURIComponent).join('/')}`
}
