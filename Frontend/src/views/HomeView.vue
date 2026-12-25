<script setup lang="ts">
import { useRouter } from 'vue-router'
import HeroSection from '../components/herosection.vue'
import ImpactSection from '../components/ImpactSection.vue'
import LatestContent from '../components/LatestContent.vue'
import { useAuth } from '../composables/useAuth'
import { useUi } from '../composables/useUi'

const router = useRouter()
const { isLoggedIn } = useAuth()
const { openAuth } = useUi()

function openAccount() {
  if (isLoggedIn.value) router.push({ name: 'dashboard' })
  else openAuth()
}
</script>

<template>
  <HeroSection
    @open-login="openAccount"
    @nav-sermons="router.push({ name: 'sermons' })"
    @nav-visit="router.push({ name: 'academy' })"
    @nav-events="router.push({ name: 'events' })"
    @nav-admin="router.push({ name: 'admin' })"
  />
  <ImpactSection />
  <LatestContent />
</template>
