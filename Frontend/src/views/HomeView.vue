<script setup lang="ts">
import { useRouter } from 'vue-router'
import HeroSection from '../components/herosection.vue'
import ImpactSection from '../components/ImpactSection.vue'
import LatestContent from '../components/LatestContent.vue'
import { useUi } from '../composables/useUi'

const router = useRouter()
const { openAuth } = useUi()
</script>

<template>
  <HeroSection
    @open-login="openAuth()"
    @nav-sermons="router.push({ name: 'sermons' })"
    @nav-visit="router.push({ name: 'academy' })"
    @nav-events="router.push({ name: 'events' })"
    @nav-admin="router.push({ name: 'admin' })"
  />
  <ImpactSection />
  <LatestContent />
</template>
