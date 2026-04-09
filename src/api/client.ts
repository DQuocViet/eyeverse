const base = (): string => {
  const raw = import.meta.env.VITE_API_URL as string | undefined
  if (raw && raw.length > 0) return raw.replace(/\/$/, '')
  return ''
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = `${base()}${path.startsWith('/') ? path : `/${path}`}`
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
