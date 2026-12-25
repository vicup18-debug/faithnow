<template>
  <footer class="bg-gray-800 text-white py-6">
    <div class="max-w-6xl mx-auto px-4 text-center">
      <p>&copy; {{ year }} FaithNow Global. All rights reserved.</p>
      <p class="text-sm mt-2">Built with Vue and Tailwind CSS.</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
const year = new Date().getFullYear()
</script>

<style scoped>
/* Scoped styles */
</style>