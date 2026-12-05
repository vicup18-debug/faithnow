import { computed, ref } from 'vue'

export type Role = 'user' | 'admin'
export interface SessionUser {
  name: string
  role: Role
}

const STORAGE_KEY = 'faith-now:session'

function loadSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      typeof parsed.name === 'string' &&
      (parsed.role === 'user' || parsed.role === 'admin')
    ) {
      return parsed as SessionUser
    }
  } catch {
    // Corrupt or unavailable storage: treat as signed out.
  }
  return null
}

const user = ref<SessionUser | null>(loadSession())

/**
 * IMPORTANT: this is client-side state only. It controls what the UI shows,
 * but anyone can edit it in their browser. Real protection for admin data
 * must be enforced by your backend. When you add one, call setSession()
 * with the user the server returns.
 */
export function useAuth() {
  const isLoggedIn = computed(() => user.value !== null)

  // In `npm run dev` the admin screens stay open so you can keep building them.
  // In production only a session with role "admin" gets in.
  const isAdmin = computed(() => import.meta.env.DEV || user.value?.role === 'admin')

  function setSession(next: SessionUser) {
    user.value = next
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Storage blocked (private mode): the session lasts until the tab closes.
    }
  }

  function clearSession() {
    user.value = null
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  }

  return { user, isLoggedIn, isAdmin, setSession, clearSession }
}
