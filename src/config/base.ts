export function normalizeBase(value = '/') {
  if (!/^\/(?:[\w.-]+\/?)*$/.test(value) || value.split('/').some((part) => part === '.' || part === '..')) {
    throw new Error('APP_BASE_PATH must be an absolute URL path such as / or /learn/linux/.')
  }
  return value.endsWith('/') ? value : `${value}/`
}
