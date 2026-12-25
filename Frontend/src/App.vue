<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import AuthModal from './components/AuthModal.vue'
import VideoPlayer from './components/VideoPlayer.vue'
import SiteFooter from './components/Footer.vue'
import { useAuth } from './composables/useAuth'
import { useUi } from './composables/useUi'

const route = useRoute()
const router = useRouter()
const {
  isAuthOpen,
  isVideoOpen,
  currentVideoUrl,
  loginRedirect,
  openAuth,
  closeAuth,
  closePlayer,
  takeLoginRedirect,
} = useUi()
const { user, isLoggedIn, isAdmin, refresh, signOut: endSession } = useAuth()

const navLinks = [
  { label: 'Home', to: { name: 'home' } },
  { label: 'Library', to: { name: 'sermons' } },
  { label: 'Academy', to: { name: 'academy' } },
  { label: 'Events', to: { name: 'events' } },
]

// The home page's hero has its own header, so the shared nav starts on inner pages.
const showNav = computed(() => route.name !== 'home')
const initial = computed(() => (user.value?.name ?? '').charAt(0).toUpperCase())

const menuOpen = ref(false)
watch(() => route.fullPath, () => {
  menuOpen.value = false
})

async function handleLoginSuccess() {
  await refresh()
  const target = takeLoginRedirect()
  closeAuth()
  router.push(target ?? { name: 'dashboard' })
}

function signIn() {
  menuOpen.value = false
  openAuth()
}

async function signOut() {
  await endSession()
  menuOpen.value = false
  if (route.meta.requiresAuth || route.meta.requiresAdmin) {
    router.push({ name: 'home' })
  }
}
</script>

<template>
  <div class="w-full overflow-x-hidden relative">
    <VideoPlayer v-if="isVideoOpen" :url="currentVideoUrl" @close="closePlayer" />
    <AuthModal v-if="isAuthOpen" :return-to="loginRedirect ?? undefined" @close="closeAuth" @login-success="handleLoginSuccess" />

    <nav v-if="showNav" class="relative z-50 bg-white" aria-label="Main">
      <div class="flex items-center justify-between px-6 py-6 max-w-7xl mx-auto w-full">
        <RouterLink :to="{ name: 'home' }" class="flex items-center gap-2">
          <div class="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white font-bold">F</div>
          <span class="text-xl font-bold tracking-tight">Faith<span class="text-purple-600">Now</span></span>
        </RouterLink>

        <div class="hidden md:flex items-center space-x-8 font-medium text-sm">
          <RouterLink
            v-for="link in navLinks"
            :key="link.label"
            :to="link.to"
            class="hover:text-purple-600 transition"
            active-class="text-purple-600"
          >
            {{ link.label }}
          </RouterLink>
        </div>

        <div class="hidden md:flex items-center space-x-4">
          <template v-if="isLoggedIn">
            <RouterLink v-if="isAdmin" :to="{ name: 'admin' }" class="text-sm font-medium hover:text-purple-600 transition">Admin</RouterLink>
            <RouterLink
              :to="{ name: 'dashboard' }"
              aria-label="Open your dashboard"
              class="w-8 h-8 rounded-full bg-purple-100 text-purple-700 border border-purple-200 flex items-center justify-center text-sm font-bold hover:ring-2 ring-purple-500 transition"
            >
              {{ initial }}
            </RouterLink>
            <button type="button" class="text-sm font-medium hover:text-purple-600 transition" @click="signOut">
              Sign out
            </button>
          </template>
          <button
            v-else
            type="button"
            class="text-sm font-medium px-4 py-2 rounded-full bg-purple-600 text-white hover:bg-purple-700 transition"
            @click="openAuth()"
          >
            Sign in
          </button>
        </div>

        <button
          type="button"
          class="md:hidden p-2 -mr-2 rounded-md hover:bg-gray-100 transition"
          aria-label="Toggle menu"
          aria-controls="mobile-menu"
          :aria-expanded="menuOpen"
          @click="menuOpen = !menuOpen"
        >
          <svg v-if="!menuOpen" class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div v-if="menuOpen" id="mobile-menu" class="md:hidden border-t border-gray-100 px-6 pb-4">
        <RouterLink
          v-for="link in navLinks"
          :key="link.label"
          :to="link.to"
          class="block py-3 font-medium"
          active-class="text-purple-600"
        >
          {{ link.label }}
        </RouterLink>
        <div class="pt-3 mt-1 border-t border-gray-100">
          <template v-if="isLoggedIn">
            <RouterLink :to="{ name: 'dashboard' }" class="block py-3 font-medium">Dashboard</RouterLink>
            <RouterLink v-if="isAdmin" :to="{ name: 'admin' }" class="block py-3 font-medium">Admin</RouterLink>
            <button type="button" class="block py-3 font-medium text-left w-full" @click="signOut">Sign out</button>
          </template>
          <button
            v-else
            type="button"
            class="w-full py-3 rounded-full bg-purple-600 text-white font-medium"
            @click="signIn"
          >
            Sign in
          </button>
        </div>
      </div>
    </nav>

    <RouterView />
    <SiteFooter />
  </div>
</template>
