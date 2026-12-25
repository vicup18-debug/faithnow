import { ref } from 'vue'
import { toEmbedUrl } from '../utils/video'

const DEFAULT_VIDEO_URL = 'https://www.youtube.com/embed/b44NjrilgQ8'

// Module-level state: shared by every component that calls useUi().
const isAuthOpen = ref(false)
const isVideoOpen = ref(false)
const currentVideoUrl = ref('')
const loginRedirect = ref<string | null>(null)

export function useUi() {
  /** Open the sign-in modal. Pass a path to return to after a successful login. */
  function openAuth(redirectTo?: string) {
    loginRedirect.value = redirectTo ?? null
    isAuthOpen.value = true
  }

  function closeAuth() {
    isAuthOpen.value = false
    loginRedirect.value = null
  }

  /** Read (and clear) the path saved by openAuth(). Call before closeAuth(). */
  function takeLoginRedirect() {
    const target = loginRedirect.value
    loginRedirect.value = null
    return target
  }

  function openPlayer(url?: string) {
    currentVideoUrl.value = toEmbedUrl(url || DEFAULT_VIDEO_URL)
    isVideoOpen.value = true
  }

  function closePlayer() {
    isVideoOpen.value = false
  }

  return {
    isAuthOpen,
    isVideoOpen,
    currentVideoUrl,
    loginRedirect,
    openAuth,
    closeAuth,
    takeLoginRedirect,
    openPlayer,
    closePlayer,
  }
}
