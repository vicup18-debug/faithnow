import { computed, ref } from 'vue'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export type Role = 'user' | 'admin'
export interface SessionUser {
  id: string
  name: string
  role: Role
}

const user = ref<SessionUser | null>(null)

async function applySession(session: Session | null) {
  if (!session) {
    user.value = null
    return
  }
  const { id, email } = session.user
  if (user.value?.id === id) return

  const { data } = await supabase.from('profiles').select('full_name, role').eq('id', id).maybeSingle()
  user.value = {
    id,
    name: data?.full_name || email?.split('@')[0] || 'Member',
    role: data?.role === 'admin' ? 'admin' : 'user',
  }
}

/** Resolves once we know whether the visitor is signed in. */
const ready = supabase.auth
  .getSession()
  .then(({ data }) => applySession(data.session))
  .catch(() => applySession(null))

supabase.auth.onAuthStateChange((_event, session) => {
  // Supabase calls made directly inside this callback can deadlock, so defer them.
  setTimeout(() => void applySession(session), 0)
})

/**
 * What the UI shows depends on `user`, but real protection is in the database:
 * see the row level security policies in supabase/migrations.
 */
export function useAuth() {
  const isLoggedIn = computed(() => user.value !== null)
  const isAdmin = computed(() => user.value?.role === 'admin')

  /** Load the signed-in user now instead of waiting for the auth event. */
  async function refresh() {
    const { data } = await supabase.auth.getSession()
    await applySession(data.session)
  }

  async function signOut() {
    // "local" signs out this browser even if the network request fails.
    await supabase.auth.signOut({ scope: 'local' })
    user.value = null
  }

  return { user, isLoggedIn, isAdmin, ready, refresh, signOut }
}
