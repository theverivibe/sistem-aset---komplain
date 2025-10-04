import { useAuthStore } from '@/stores/auth-store'

export function fetchWithAuth(url: string, options: RequestInit = {}) {
  const { token } = useAuthStore.getState()
  
  const authOptions: RequestInit = {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    },
  }

  return fetch(url, authOptions)
}