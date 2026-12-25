<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabase'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { isLoggedIn } = useAuth()

const password = ref('')
const busy = ref(false)
const errorText = ref('')

async function save() {
  busy.value = true
  errorText.value = ''
  const { error } = await supabase.auth.updateUser({ password: password.value })
  busy.value = false
  if (!error) router.push({ name: 'dashboard' })
  else if (error.code === 'same_password') errorText.value = 'Please choose a password you have not used before.'
  else errorText.value = "We couldn't change your password. Request a new link and try again."
}
</script>

<template>
  <div class="min-h-[60vh] flex items-center justify-center px-6 py-16 font-sans text-gray-900">
    <div class="w-full max-w-md">
      <h1 class="text-3xl font-black mb-4">Choose a new password</h1>
      <p v-if="!isLoggedIn" class="text-gray-500">
        This link has expired or was already used. Choose "Sign in", then "Forgot your password?" to get a new one.
      </p>
      <form v-else class="space-y-5" @submit.prevent="save">
        <p v-if="errorText" role="alert" class="bg-red-50 text-red-700 p-4 rounded-xl text-sm font-medium">{{ errorText }}</p>
        <div>
          <label for="new-password" class="block text-xs font-bold text-gray-700 uppercase mb-1">New password</label>
          <input id="new-password" v-model="password" type="password" required minlength="8" autocomplete="new-password" class="w-full bg-gray-50 border border-gray-200 focus:bg-white focus:border-purple-500 rounded-xl px-4 py-3 outline-none transition font-medium" />
        </div>
        <button :disabled="busy" class="w-full bg-black text-white font-bold py-4 rounded-xl disabled:opacity-50">
          {{ busy ? 'Saving...' : 'Save password' }}
        </button>
      </form>
    </div>
  </div>
</template>
