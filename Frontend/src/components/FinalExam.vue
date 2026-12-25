<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { supabase } from '../lib/supabase';

const props = defineProps<{
  courseId: number
  title: string
}>();

const emit = defineEmits<{ close: []; done: [score: number] }>();

const TOTAL_TIME_MINUTES = 60;
const PASS_SCORE = 70; // Percent. The database decides the result; this is for display.

interface Question { id: number; question: string; options: string[] }

const state = ref<'loading' | 'empty' | 'load-error' | 'taking' | 'submitting' | 'done'>('loading');
const submitError = ref(false);
const questions = ref<Question[]>([]);
const currentQuestionIndex = ref(0);
const answers = ref<Record<number, number>>({}); // { questionId: optionIndex }
const score = ref(0);

const currentQuestion = computed(() => questions.value[currentQuestionIndex.value]);
const isLast = computed(() => currentQuestionIndex.value === questions.value.length - 1);

// --- TIMER ---
// Compare with a fixed end time: browsers slow intervals down in background tabs.
const timeLeft = ref(TOTAL_TIME_MINUTES * 60);
let endsAt = 0;
let timer: ReturnType<typeof setInterval> | undefined;

const formattedTime = computed(() => {
  const m = Math.floor(timeLeft.value / 60);
  const s = timeLeft.value % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
});
const stopTimer = () => clearInterval(timer);
const startTimer = () => {
  endsAt = Date.now() + TOTAL_TIME_MINUTES * 60_000;
  timer = setInterval(() => {
    timeLeft.value = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
    if (timeLeft.value === 0) submitExam();
  }, 1000);
};

// --- EXAM ---
const loadExam = async () => {
  state.value = 'loading';
  const { data, error } = await supabase.rpc('get_exam', { p_course: props.courseId });
  if (error) {
    state.value = 'load-error';
  } else if (!data.length) {
    state.value = 'empty';
  } else {
    questions.value = data;
    state.value = 'taking';
    startTimer();
  }
};

const selectOption = (option: number) => {
  if (state.value === 'taking' && currentQuestion.value) answers.value[currentQuestion.value.id] = option;
};

const submitExam = async () => {
  if (state.value !== 'taking') return;
  stopTimer();
  submitError.value = false;
  state.value = 'submitting';
  const { data, error } = await supabase.rpc('submit_exam', { p_course: props.courseId, p_answers: answers.value });
  if (error) {
    // Keep the answers so nothing is lost.
    submitError.value = true;
    state.value = 'taking';
    return;
  }
  score.value = (data as { score: number }).score;
  state.value = 'done';
};

const confirmSubmit = () => {
  const missing = questions.value.length - Object.keys(answers.value).length;
  if (missing === 0 || confirm(`You have ${missing} unanswered question${missing === 1 ? '' : 's'}. Submit anyway?`)) submitExam();
};

onMounted(loadExam);
onUnmounted(stopTimer);
</script>

<template>
  <div class="fixed inset-0 z-[100] bg-gray-50 flex flex-col font-sans text-gray-900">
    
    <div class="bg-white shadow-sm px-6 py-4 flex items-center justify-between border-b border-gray-200">
      <div>
        <h2 class="font-bold text-gray-500 text-xs uppercase tracking-widest">Assessment</h2>
        <h1 class="font-black text-xl">{{ title }}</h1>
      </div>
      
      <div class="flex items-center gap-6">
        <div v-if="state === 'taking' || state === 'submitting'" class="flex flex-col items-end">
          <span class="text-xs font-bold text-gray-400 uppercase">Time Remaining</span>
          <span class="text-3xl font-black font-mono" :class="timeLeft < 300 ? 'text-red-600 animate-pulse' : 'text-gray-900'">
            {{ formattedTime }}
          </span>
        </div>
        <button v-if="state === 'taking'" @click="confirmSubmit" class="bg-black text-white px-6 py-2 rounded-lg font-bold hover:bg-red-600 transition">
          Submit Now
        </button>
      </div>
    </div>

    <div v-if="state === 'loading' || state === 'empty' || state === 'load-error'" class="flex-1 flex flex-col items-center justify-center text-center p-6">
      <p v-if="state === 'loading'" class="text-gray-500 font-medium">Loading your assessment...</p>
      <template v-else>
        <h2 class="text-3xl font-black mb-2">{{ state === 'empty' ? 'This assessment is not ready yet' : "We couldn't load this assessment" }}</h2>
        <p class="text-gray-500 mb-8 max-w-md">{{ state === 'empty' ? 'We are still preparing the questions. Please check back soon.' : 'Check your connection and try again.' }}</p>
        <div class="flex gap-4">
          <button v-if="state === 'load-error'" @click="loadExam" class="bg-black text-white px-8 py-3 rounded-lg font-bold">Try again</button>
          <button @click="$emit('close')" class="border border-gray-300 px-8 py-3 rounded-lg font-bold">Back to lessons</button>
        </div>
      </template>
    </div>

    <div v-else class="flex-1 overflow-hidden flex">
      
      <div class="w-20 md:w-64 bg-gray-100 overflow-y-auto p-4 border-r border-gray-200 hidden md:block">
        <h3 class="font-bold text-gray-400 text-xs uppercase mb-4">Questions</h3>
        <div class="grid grid-cols-4 gap-2">
          <button 
            v-for="(q, idx) in questions" 
            :key="q.id"
            @click="currentQuestionIndex = idx"
            class="w-10 h-10 rounded-lg text-sm font-bold flex items-center justify-center transition"
            :class="[
              currentQuestionIndex === idx ? 'bg-black text-white ring-2 ring-offset-2 ring-black' : 
              answers[q.id] !== undefined ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-200'
            ]"
          >
            {{ idx + 1 }}
          </button>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto p-6 md:p-12 relative">
        
        <div v-if="state === 'done'" class="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center animate-fade-in">
           <div class="text-center max-w-lg">
             <div class="text-8xl mb-4">{{ score >= PASS_SCORE ? '🎉' : '😔' }}</div>
             <h2 class="text-4xl font-black mb-2">
               {{ score >= PASS_SCORE ? 'Assessment Passed' : 'Assessment Failed' }}
             </h2>
             <p class="text-gray-500 mb-8">
               You scored <span class="text-black font-black">{{ score }}%</span>. 
               {{ score >= PASS_SCORE ? 'You have unlocked the next class.' : 'You need 70% to proceed. Please review the materials.' }}
             </p>
             <button @click="$emit('done', score)" class="bg-black text-white px-10 py-4 rounded-xl font-bold text-lg hover:scale-105 transition">
               {{ score >= PASS_SCORE ? 'Continue Journey' : 'Back to Lessons' }}
             </button>
           </div>
        </div>

        <div v-else class="max-w-3xl mx-auto">
          <p v-if="submitError" role="alert" class="bg-red-50 text-red-700 p-4 rounded-2xl font-medium text-sm mb-6">
            We couldn't submit your exam. Your answers are still here, so check your connection and submit again.
          </p>
          <div class="mb-8">
            <span class="text-gray-400 font-bold">Question {{ currentQuestionIndex + 1 }} of {{ questions.length }}</span>
            <div class="h-2 w-full bg-gray-200 rounded-full mt-2">
              <div class="h-full bg-black rounded-full transition-all duration-300" :style="`width: ${((currentQuestionIndex + 1) / questions.length) * 100}%`"></div>
            </div>
          </div>

          <h2 class="text-2xl md:text-3xl font-bold mb-10 leading-snug">
            {{ currentQuestion?.question }}
          </h2>

          <div class="space-y-4">
            <button 
              v-for="(option, oIdx) in currentQuestion?.options" 
              :key="oIdx"
              @click="selectOption(oIdx)"
              class="w-full text-left p-6 rounded-2xl border-2 transition flex items-center gap-4 group"
              :class="currentQuestion && answers[currentQuestion.id] === oIdx ? 'border-black bg-gray-50' : 'border-gray-100 hover:border-gray-300'"
            >
              <div class="w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0"
                   :class="currentQuestion && answers[currentQuestion.id] === oIdx ? 'border-black' : 'border-gray-300'">
                <div v-if="currentQuestion && answers[currentQuestion.id] === oIdx" class="w-3 h-3 bg-black rounded-full"></div>
              </div>
              <span class="font-medium text-lg">{{ option }}</span>
            </button>
          </div>

          <div class="flex justify-between mt-12">
            <button @click="currentQuestionIndex--" :disabled="currentQuestionIndex === 0" class="text-gray-400 font-bold hover:text-black disabled:opacity-30">
              ← Previous
            </button>
            <button v-if="!isLast" @click="currentQuestionIndex++" class="bg-black text-white px-8 py-3 rounded-lg font-bold hover:bg-gray-800">
              Next Question
            </button>
            <button v-else @click="confirmSubmit" :disabled="state === 'submitting'" class="disabled:opacity-50 bg-red-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-red-700">
              {{ state === 'submitting' ? 'Submitting...' : 'Submit Assessment' }}
            </button>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
.animate-fade-in {
  animation: fadeIn 0.3s ease-out forwards;
}
</style>