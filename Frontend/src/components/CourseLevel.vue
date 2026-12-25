<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import FinalExam from './FinalExam.vue';
import { courses, type Lesson } from '../data/courses';
import { useAuth } from '../composables/useAuth';
import { useProgress } from '../composables/useProgress';
import { useUi } from '../composables/useUi';

const props = defineProps<{
  courseId: number
}>();

const emit = defineEmits(['back', 'play-lesson']);

const { isLoggedIn } = useAuth();
const { isLessonDone, isCourseUnlocked, completeLesson, reload, loading } = useProgress();
const { openAuth } = useUi();

const course = computed(() => courses[props.courseId] ?? courses[1]!);
const unlocked = computed(() => isCourseUnlocked(course.value.id));
const progress = computed(() => {
  const done = course.value.modules.filter((m) => isLessonDone(course.value.id, m.id)).length;
  return Math.round((done / course.value.modules.length) * 100);
});

// --- LESSONS ---
// A lesson opens when every earlier lesson that has a video is complete.
const status = (mod: Lesson) => {
  if (isLessonDone(course.value.id, mod.id)) return 'completed';
  const open = course.value.modules.every((m) => m.id >= mod.id || !m.videoUrl || isLessonDone(course.value.id, m.id));
  return open ? 'current' : 'locked';
};
const canPlay = (mod: Lesson) => status(mod) !== 'locked' && !!mod.videoUrl;
const playLesson = (mod: Lesson) => {
  if (canPlay(mod)) emit('play-lesson', mod.videoUrl);
};

const savingLesson = ref<number | null>(null);
const saveError = ref(false);
const markComplete = async (mod: Lesson) => {
  if (!isLoggedIn.value) return openAuth(`/academy/course/${course.value.id}`);
  savingLesson.value = mod.id;
  saveError.value = !(await completeLesson(course.value.id, mod.id));
  savingLesson.value = null;
};

// --- EXAM ---
const examMode = ref(false);
const examScore = ref<number | null>(null);
watch(() => props.courseId, () => {
  examMode.value = false;
  examScore.value = null;
});

const handleStartExam = () => {
  if (!isLoggedIn.value) return openAuth(`/academy/course/${course.value.id}`);
  examMode.value = true;
};

const handleExamDone = (score: number) => {
  examScore.value = score;
  examMode.value = false;
  void reload();
};
</script>

<template>
  <div class="min-h-screen bg-white font-sans text-gray-900 pb-20 relative">
    
    <FinalExam 
      v-if="examMode" 
      :course-id="course.id"
      :title="course.title" 
      @close="examMode = false"
      @done="handleExamDone"
    />

    <div 
      class="pt-10 pb-16 px-6 rounded-b-[3rem] relative overflow-hidden bg-gradient-to-br bg-[length:200%_200%] animate-gradient shadow-2xl transition-all duration-1000"
      :class="course.gradient"
    >
       <div class="absolute top-0 right-0 w-96 h-96 bg-white opacity-10 rounded-full mix-blend-overlay filter blur-3xl animate-blob"></div>
       
       <button @click="$emit('back')" class="absolute top-8 left-6 flex items-center gap-2 font-bold text-gray-400 hover:text-white transition z-20">
         ← Back to Academy
       </button>

       <div class="max-w-4xl mx-auto relative z-10 flex flex-col md:flex-row items-end justify-between gap-6">
         <div>
           <span class="bg-white text-black px-3 py-1 rounded-full text-xs font-bold uppercase mb-4 inline-block shadow-md">Curriculum</span>
           <h1 class="text-4xl md:text-6xl font-black tracking-tight mb-2 text-white">{{ course.title }}</h1>
           <p class="font-bold opacity-90 max-w-xl text-gray-300">{{ course.description }}</p>
         </div>
         
         <div class="flex items-center gap-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg text-white">
           <div class="text-right">
             <div class="text-3xl font-black">{{ progress }}%</div>
             <div class="text-xs font-bold uppercase text-gray-400">Completed</div>
           </div>
           
           <div class="w-12 h-12 rounded-full bg-white/10 relative">
              <svg viewBox="0 0 36 36" class="w-full h-full transform -rotate-90">
                <path class="text-white/20" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="4" />
                <path :class="course.accentColor" class="drop-shadow-lg" :stroke-dasharray="`${progress}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" />
              </svg>
           </div>
         </div>
       </div>
    </div>

    <p v-if="loading" class="text-center text-gray-500 py-16">Loading your progress...</p>
    <div v-else-if="!unlocked" class="max-w-3xl mx-auto px-6 -mt-8 relative z-20">
      <div class="bg-white p-10 rounded-2xl shadow-sm border border-gray-100 text-center">
        <div class="text-4xl mb-4">🔒</div>
        <h2 class="text-2xl font-black mb-2">This level is locked</h2>
        <p class="text-gray-500 mb-6">Pass the assessment for the level before this one with at least 70% to unlock it.</p>
        <button v-if="!isLoggedIn" @click="openAuth(`/academy/course/${course.id}`)" class="px-6 py-3 bg-black text-white rounded-xl font-bold">Sign in to see your progress</button>
        <button v-else @click="$emit('back')" class="px-6 py-3 bg-black text-white rounded-xl font-bold">Back to Academy</button>
      </div>
    </div>

    <div v-else class="max-w-3xl mx-auto px-6 -mt-8 relative z-20 space-y-4">
      <p v-if="saveError" role="alert" class="bg-red-50 text-red-700 p-4 rounded-2xl font-medium text-sm">
        We couldn't save your progress. Check your connection and try again.
      </p>
      
      <div v-for="mod in course.modules" :key="mod.id" 
           class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 transition hover:shadow-lg hover:border-gray-300 group"
           :class="status(mod) === 'locked' ? 'opacity-60 grayscale' : ''"
      >
        <div class="flex items-center gap-4 flex-1" :class="canPlay(mod) ? 'cursor-pointer' : ''" @click="playLesson(mod)">
          <div v-if="status(mod) === 'completed'" class="w-12 h-12 rounded-2xl bg-green-100 text-green-600 flex items-center justify-center text-xl shrink-0 shadow-sm">✓</div>
          <div v-else-if="status(mod) === 'current'" class="w-12 h-12 rounded-2xl bg-purple-100 text-purple-600 flex items-center justify-center text-xl shrink-0 shadow-sm animate-pulse">▶</div>
          <div v-else class="w-12 h-12 rounded-2xl bg-gray-50 text-gray-300 flex items-center justify-center text-xl shrink-0 border border-gray-100">🔒</div>
          
          <div>
            <h3 class="text-lg font-bold leading-tight mb-1 group-hover:text-purple-600 transition">{{ mod.title }}</h3>
            <p class="text-sm text-gray-500 font-medium">{{ mod.desc}}</p>
            <p class="text-xs font-bold text-gray-300 uppercase mt-1 tracking-wide">{{ mod.duration }} • Video Lesson</p>
          </div>
        </div>

        <div v-if="status(mod) !== 'locked'" class="flex items-center gap-3 w-full md:w-auto mt-2 md:mt-0">
           <button v-if="canPlay(mod)" @click="playLesson(mod)" class="flex-1 md:flex-none px-6 py-2 bg-black text-white rounded-xl font-bold text-sm shadow-md hover:bg-gray-800 transition transform active:scale-95">
             Watch
           </button>
           <button v-if="canPlay(mod) && status(mod) !== 'completed'" @click="markComplete(mod)" :disabled="savingLesson === mod.id" class="flex-1 md:flex-none px-4 py-2 border border-gray-200 rounded-xl font-bold text-sm hover:border-black transition disabled:opacity-50">
             {{ savingLesson === mod.id ? 'Saving...' : 'Mark complete' }}
           </button>
           <span v-if="!mod.videoUrl" class="px-4 py-2 bg-gray-100 text-gray-500 rounded-xl font-bold text-sm">Video coming soon</span>
        </div>
      </div>

      <div class="mt-16 mb-12 bg-black rounded-[2.5rem] p-10 text-white text-center relative overflow-hidden shadow-2xl">
        <div class="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
        <div class="absolute -right-10 -bottom-10 w-40 h-40 bg-gray-700 rounded-full blur-3xl opacity-50"></div>
        
        <h2 class="text-3xl font-black mb-2 relative z-10">{{ course.title }} Final Assessment</h2>
        <p class="text-gray-400 mb-8 relative z-10 max-w-md mx-auto">
          You have 60 minutes once you start.<br>
          Pass with 70% to unlock the next level.
        </p>

        <div v-if="examScore === null" class="relative z-10">
          <button @click="handleStartExam" class="bg-gradient-to-r from-purple-500 to-indigo-600 text-white px-12 py-4 rounded-xl font-bold text-lg shadow-lg hover:shadow-purple-500/50 transition transform hover:-translate-y-1 border border-white/20">
            Start Final Exam
          </button>
        </div>

        <div v-else class="animate-fade-in relative z-10">
          <div class="text-7xl font-black mb-4 tracking-tighter" :class="examScore >= 70 ? 'text-green-400' : 'text-red-400'">
            {{ examScore }}%
          </div>
          
          <div v-if="examScore >= 70">
            <div class="text-white font-bold text-2xl mb-2">You Passed! 🎉</div>
            <button @click="$emit('back')" class="bg-white/10 border border-white/20 text-white px-8 py-3 rounded-lg font-bold hover:bg-white hover:text-black transition">
              Return to Academy
            </button>
          </div>
          
          <div v-else>
            <div class="text-white font-bold text-2xl mb-2">Try Again</div>
            <button @click="examScore = null" class="bg-white/10 px-6 py-2 rounded-lg font-bold text-sm hover:bg-white/20">
              Take it again
            </button>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
@keyframes gradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
.animate-gradient {
  animation: gradient 8s ease infinite;
}
</style>