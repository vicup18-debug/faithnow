<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { courses } from '../data/courses';
import { supabase } from '../lib/supabase';
import { useAuth } from '../composables/useAuth';
import { useProgress } from '../composables/useProgress';

const { user } = useAuth();
const { completedLessons, passedCourses, loading, loadError, isCourseUnlocked, isLessonDone, reload } = useProgress();

const hour = new Date().getHours();
const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

const openCourses = computed(() =>
  Object.values(courses).filter((c) => isCourseUnlocked(c.id)).map((c) => ({
    ...c,
    done: c.modules.filter((m) => isLessonDone(c.id, m.id)).length,
    passed: passedCourses.value.has(c.id),
  }))
);

// --- PRAYER REQUEST ---
const isPrayerModalOpen = ref(false);
const prayerText = ref('');
const submitStatus = ref<'idle' | 'sending' | 'success' | 'error'>('idle');

const openPrayer = () => {
  submitStatus.value = 'idle';
  isPrayerModalOpen.value = true;
};

const handlePrayerSubmit = async () => {
  const message = prayerText.value.trim();
  if (!message || submitStatus.value === 'sending') return;
  submitStatus.value = 'sending';
  const { error } = await supabase.from('prayer_requests').insert({ message });
  if (error) {
    submitStatus.value = 'error'; // Keep the text so it can be sent again.
    return;
  }
  submitStatus.value = 'success';
  prayerText.value = '';
};
</script>

<template>
  <div class="min-h-screen bg-white font-sans text-gray-900 pb-20 relative">
    
    <div class="bg-gray-50 px-6 pt-12 pb-16 rounded-b-[3rem] relative overflow-hidden">
      <div class="absolute top-[-50px] right-[-50px] w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>

      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between relative z-10 gap-6">
        
        <div class="flex items-center gap-6">
          <div class="w-24 h-24 rounded-full bg-white p-1 shadow-lg shrink-0">
            <div class="w-full h-full rounded-full bg-purple-100 text-purple-700 flex items-center justify-center text-4xl font-black">{{ user?.name.charAt(0).toUpperCase() }}</div>
          </div>
          <div>
            <h1 class="text-3xl md:text-4xl font-black tracking-tight text-gray-900">
              {{ greeting }}, <span class="text-purple-600">{{ user?.name }}</span>
            </h1>
            <p class="text-gray-500 font-medium">Ready to grow your faith today?</p>
          </div>
        </div>

        <div class="bg-white px-8 py-4 rounded-2xl shadow-sm flex items-center gap-4 border border-gray-100">
          <div class="text-center">
            <div class="text-3xl font-black text-orange-500">{{ completedLessons.size }}</div>
            <div class="text-xs font-bold uppercase text-gray-400 tracking-wider">Lessons Done</div>
          </div>
          <div class="h-10 w-px bg-gray-200"></div>
          <div class="text-center">
            <div class="text-3xl font-black text-blue-500">{{ passedCourses.size }}/5</div>
            <div class="text-xs font-bold uppercase text-gray-400 tracking-wider">Levels Passed</div>
          </div>
        </div>

      </div>
    </div>

    <div class="max-w-7xl mx-auto px-6 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
      
      <div class="lg:col-span-2 space-y-8">
        <h2 class="text-2xl font-black flex items-center gap-2">
          <span>▶</span> Continue Learning
        </h2>

        <p v-if="loading" class="text-gray-500">Loading your progress...</p>
        <p v-else-if="loadError" role="alert" class="bg-red-50 text-red-700 p-4 rounded-2xl text-sm font-medium">
          We couldn't load your progress. <button type="button" class="font-bold underline" @click="reload">Try again</button>
        </p>

        <template v-else>
          <RouterLink v-for="c in openCourses" :key="c.id" :to="{ name: 'course', params: { id: c.id } }" class="block group bg-white p-6 rounded-3xl border border-gray-100 hover:shadow-xl hover:border-purple-100 transition duration-300">
            <div class="flex items-center justify-between gap-4 mb-1">
              <h3 class="text-lg font-bold group-hover:text-purple-600 transition">{{ c.title }}</h3>
              <span v-if="c.passed" class="px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">Passed</span>
            </div>
            <p class="text-sm text-gray-500 mb-3">{{ c.description }}</p>
            <div class="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
              <div class="bg-purple-500 h-full rounded-full" :style="{ width: (c.done / c.modules.length) * 100 + '%' }"></div>
            </div>
            <p class="text-xs text-right mt-1 font-bold text-gray-500">{{ c.done }} of {{ c.modules.length }} lessons</p>
          </RouterLink>
        </template>
      </div>

      <div class="space-y-8">
        
        <div 
          @click="openPrayer"
          class="bg-gradient-to-br from-yellow-400 to-orange-400 rounded-3xl p-8 text-white shadow-lg relative overflow-hidden group cursor-pointer hover:-translate-y-1 transition"
        >
          <div class="absolute top-0 right-0 w-32 h-32 bg-white/20 rounded-full -mr-10 -mt-10 blur-xl"></div>
          
          <h3 class="text-2xl font-black mb-2 relative z-10">Need Prayer?</h3>
          <p class="text-yellow-100 text-sm mb-6 relative z-10 font-medium">
            Our team is ready to stand in faith with you. Send a request now.
          </p>
          <button class="bg-white text-orange-600 px-6 py-3 rounded-xl font-bold text-sm shadow-md group-hover:bg-gray-50 transition pointer-events-none">
            Write Request ➝
          </button>
        </div>

      </div>

    </div>

    <div v-if="isPrayerModalOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      
      <div @click="isPrayerModalOpen = false" class="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in"></div>

      <div class="relative bg-white w-full max-w-lg rounded-[2.5rem] p-8 shadow-2xl animate-scale-in flex flex-col items-center text-center">
        
        <button @click="isPrayerModalOpen = false" class="absolute top-6 right-6 text-gray-400 hover:text-black text-2xl">&times;</button>

        <div class="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-3xl mb-6 text-orange-500">
          🙏
        </div>

        <div v-if="submitStatus === 'success'" class="animate-fade-in">
          <h3 class="text-2xl font-black text-gray-900 mb-2">Request Received</h3>
          <p class="text-gray-500 mb-6">We are standing in faith with you. Our prayer team can now see your request.</p>
          <div class="text-green-500 font-bold text-lg">✓ Sent Successfully</div>
        </div>

        <div v-else class="w-full">
          <h3 class="text-2xl font-black text-gray-900 mb-2">How can we pray?</h3>
          <p class="text-gray-500 mb-6 text-sm">Share your burden. Only FaithNow admins can read this.</p>
          <p v-if="submitStatus === 'error'" role="alert" class="bg-red-50 text-red-700 p-4 rounded-xl mb-4 text-sm font-medium">We couldn't send your request. Please check your connection and try again.</p>

          <textarea 
            v-model="prayerText"
            aria-label="Your prayer request"
            maxlength="2000"
            placeholder="Type your prayer request here..." 
            class="w-full h-32 bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-6 focus:ring-2 focus:ring-orange-400 focus:bg-white transition outline-none resize-none"
          ></textarea>

          <button 
            @click="handlePrayerSubmit"
            :disabled="submitStatus === 'sending' || !prayerText.trim()"
            class="w-full py-4 bg-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-200 hover:bg-orange-600 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <span v-if="submitStatus === 'sending'">Sending...</span>
            <span v-else>Send Request</span>
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<style scoped>
/* Modal Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.animate-fade-in {
  animation: fadeIn 0.2s ease-out forwards;
}

@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}
.animate-scale-in {
  animation: scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>