import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuth } from '../composables/useAuth'
import { useUi } from '../composables/useUi'

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean
    requiresAdmin?: boolean
  }
}

const ui = useUi()

// Components talk to the app through events (e.g. `play-video`). Vue turns an
// `onPlayVideo` prop into a listener for that event, so each route can wire
// its component's events here without App.vue knowing about any of them.
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'home',
    component: () => import('../views/HomeView.vue'),
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('../components/UserDashboard.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/sermons',
    name: 'sermons',
    component: () => import('../components/SermonsPage.vue'),
    props: () => ({
      onPlayVideo: (url: string) => ui.openPlayer(url),
    }),
  },
  {
    path: '/academy',
    name: 'academy',
    component: () => import('../components/VisitPage.vue'),
    props: () => ({
      onOpenCourse: (id: number) => router.push({ name: 'course', params: { id } }),
    }),
  },
  {
    path: '/academy/course/:id',
    name: 'course',
    component: () => import('../components/CourseLevel.vue'),
    props: (route) => ({
      courseId: Number(route.params.id),
      onBack: () => router.push({ name: 'academy' }),
      onPlayLesson: (url?: string) => ui.openPlayer(url),
    }),
  },
  {
    path: '/events',
    name: 'events',
    component: () => import('../components/EventsPage.vue'),
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../components/AdminDashboard.vue'),
    meta: { requiresAdmin: true },
    props: () => ({
      onClose: () => router.push({ name: 'home' }),
    }),
  },
  {
    // Opened from the link in the password reset email.
    path: '/reset-password',
    name: 'reset-password',
    component: () => import('../views/ResetPassword.vue'),
  },
  { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: (_to, _from, savedPosition) => savedPosition ?? { top: 0 },
})

router.beforeEach(async (to, from) => {
  const { isLoggedIn, isAdmin, ready } = useAuth()
  await ready

  const blocked =
    (to.meta.requiresAdmin && !isAdmin.value) ||
    (to.meta.requiresAuth && !isLoggedIn.value)
  if (!blocked) return true

  // Signed-out visitors get the sign-in modal and return here afterwards.
  if (!isLoggedIn.value) ui.openAuth(to.fullPath)

  // Stay where they are, or go home if this was the first page they loaded.
  return from.matched.length ? false : { name: 'home' }
})

export default router
