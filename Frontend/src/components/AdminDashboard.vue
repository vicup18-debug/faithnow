<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { supabase } from '../lib/supabase';

defineEmits(['close']);

interface Student { id: string; name: string; role: string; joined: string; level: number; lessons: number; avgScore: number | null }
interface Prayer { id: number; name: string; message: string; status: string; date: string }

const tabs = [{ id: 'students', label: 'Students' }, { id: 'prayers', label: 'Prayer Requests' }] as const;
const tab = ref<'students' | 'prayers'>('students');
const state = ref<'loading' | 'error' | 'ready'>('loading');
const students = ref<Student[]>([]);
const prayers = ref<Prayer[]>([]);
const searchQuery = ref('');
const updateError = ref(false);

const formatDate = (iso: string) => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// The API returns at most 1,000 rows per request, so fetch in pages.
async function fetchAll<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>) {
  const rows: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await page(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

async function load() {
  state.value = 'loading';
  try {
    const [profiles, lessons, attempts, requests] = await Promise.all([
      fetchAll((a, b) => supabase.from('profiles').select('id, full_name, role, created_at').order('id').range(a, b)),
      fetchAll((a, b) => supabase.from('lesson_progress').select('user_id').order('user_id').order('course_id').order('lesson_id').range(a, b)),
      fetchAll((a, b) => supabase.from('exam_attempts').select('user_id, course_id, score, passed').order('id').range(a, b)),
      fetchAll((a, b) => supabase.from('prayer_requests').select('id, user_id, message, status, created_at').order('id', { ascending: false }).range(a, b)),
    ]);

    const lessonCount = new Map<string, number>();
    for (const l of lessons) lessonCount.set(l.user_id, (lessonCount.get(l.user_id) ?? 0) + 1);
    const exams = new Map<string, typeof attempts>();
    for (const a of attempts) exams.set(a.user_id, [...(exams.get(a.user_id) ?? []), a]);
    const names = new Map(profiles.map((p) => [p.id, p.full_name || 'Unnamed member']));

    students.value = profiles.map((p) => {
      const mine = exams.get(p.id) ?? [];
      return {
        id: p.id,
        name: names.get(p.id)!,
        role: p.role,
        joined: formatDate(p.created_at),
        level: Math.min(5, Math.max(0, ...mine.filter((a) => a.passed).map((a) => a.course_id)) + 1),
        lessons: lessonCount.get(p.id) ?? 0,
        avgScore: mine.length ? Math.round(mine.reduce((sum, a) => sum + a.score, 0) / mine.length) : null,
      };
    });
    prayers.value = requests.map((r) => ({
      id: r.id,
      name: names.get(r.user_id) ?? 'Unnamed member',
      message: r.message,
      status: r.status,
      date: formatDate(r.created_at),
    }));
    state.value = 'ready';
  } catch {
    state.value = 'error';
  }
}
onMounted(load);

const newPrayers = computed(() => prayers.value.filter((p) => p.status === 'new').length);
const topPerformers = computed(() => students.value.filter((s) => (s.avgScore ?? 0) >= 90).length);
const filteredStudents = computed(() =>
  students.value
    .filter((s) => s.name.toLowerCase().includes(searchQuery.value.trim().toLowerCase()))
    .sort((a, b) => (b.avgScore ?? -1) - (a.avgScore ?? -1))
);
const stats = computed(() => [
  { label: 'Total Members', value: students.value.length },
  { label: 'Top Scores (90%+)', value: topPerformers.value },
  { label: 'New Prayer Requests', value: newPrayers.value },
]);

async function togglePrayed(prayer: Prayer) {
  const status = prayer.status === 'new' ? 'prayed' : 'new';
  const { data, error } = await supabase.from('prayer_requests').update({ status }).eq('id', prayer.id).select('id');
  updateError.value = !!error || !data?.length;
  if (!updateError.value) prayer.status = status;
}
</script>

<template>
  <div class="fixed inset-0 z-[100] bg-gray-100 font-sans flex text-gray-900">
    <div class="w-64 bg-gray-900 text-white flex-col justify-between hidden md:flex">
      <div>
        <div class="p-8">
          <h1 class="font-black text-2xl tracking-tight">Faith<span class="text-purple-500">Admin</span></h1>
          <p class="text-xs text-gray-400 uppercase tracking-widest mt-2">Overseer Panel</p>
        </div>
        <nav class="mt-8 px-4 space-y-2">
          <button v-for="t in tabs" :key="t.id" type="button" class="block w-full text-left px-4 py-3 rounded-xl transition" :class="tab === t.id ? 'bg-purple-600 font-bold text-white' : 'text-gray-400 hover:text-white hover:bg-white/5'" @click="tab = t.id">
            {{ t.label }}
          </button>
        </nav>
      </div>
      <div class="p-8">
        <button type="button" class="text-gray-400 hover:text-white transition text-sm font-bold" @click="$emit('close')">← Exit to Site</button>
      </div>
    </div>

    <div class="flex-1 overflow-y-auto">
      <div class="md:hidden bg-gray-900 text-white px-4 py-3 flex items-center gap-2 text-sm font-bold">
        <button v-for="t in tabs" :key="t.id" type="button" class="px-3 py-2 rounded-lg" :class="tab === t.id ? 'bg-purple-600' : 'text-gray-400'" @click="tab = t.id">{{ t.label }}</button>
        <button type="button" class="ml-auto px-3 py-2 text-gray-400" @click="$emit('close')">Exit</button>
      </div>

      <div class="p-4 md:p-8 max-w-7xl mx-auto">
        <p v-if="state === 'loading'" class="text-gray-500">Loading...</p>
        <p v-else-if="state === 'error'" role="alert" class="bg-red-50 text-red-700 p-4 rounded-2xl font-medium text-sm">
          We couldn't load this page. <button type="button" class="font-bold underline" @click="load">Try again</button>
        </p>

        <template v-else>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
            <div v-for="s in stats" :key="s.label" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <p class="text-gray-500 text-xs font-bold uppercase">{{ s.label }}</p>
              <p class="text-3xl font-black">{{ s.value }}</p>
            </div>
          </div>

          <div v-if="tab === 'students'" class="bg-white rounded-3xl shadow-sm border border-gray-200 overflow-hidden">
            <div class="px-6 py-5 border-b border-gray-100 flex flex-wrap gap-3 justify-between items-center">
              <h2 class="font-bold text-lg">Students</h2>
              <input v-model="searchQuery" type="search" aria-label="Search members" placeholder="Search member..." class="bg-gray-100 px-4 py-2 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 w-full sm:w-64" />
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse whitespace-nowrap">
                <thead>
                  <tr class="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider">
                    <th v-for="h in ['Member', 'Current Level', 'Lessons Done', 'Avg Score', 'Joined']" :key="h" class="px-6 py-4 font-bold">{{ h }}</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-gray-100">
                  <tr v-for="s in filteredStudents" :key="s.id" class="hover:bg-gray-50 transition">
                    <td class="px-6 py-4 font-bold text-sm">
                      {{ s.name }}
                      <span v-if="s.role === 'admin'" class="ml-2 px-2 py-0.5 rounded-full text-xs bg-purple-100 text-purple-800">Admin</span>
                    </td>
                    <td class="px-6 py-4 text-sm">Basic {{ s.level }}</td>
                    <td class="px-6 py-4 text-sm">{{ s.lessons }}</td>
                    <td class="px-6 py-4 text-sm font-bold">{{ s.avgScore === null ? 'No exams yet' : `${s.avgScore}%` }}</td>
                    <td class="px-6 py-4 text-sm text-gray-500">{{ s.joined }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p v-if="!filteredStudents.length" class="p-6 text-gray-500 text-sm">No members found.</p>
          </div>

          <div v-else class="space-y-4">
            <p v-if="updateError" role="alert" class="bg-red-50 text-red-700 p-4 rounded-2xl font-medium text-sm">We couldn't save that change. Please try again.</p>
            <p v-if="!prayers.length" class="bg-white p-6 rounded-2xl text-gray-500">No prayer requests yet.</p>
            <div v-for="p in prayers" :key="p.id" class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div class="flex flex-wrap items-center justify-between gap-3 mb-3">
                <p class="font-bold">{{ p.name }} <span class="text-gray-500 font-medium text-sm ml-2">{{ p.date }}</span></p>
                <button type="button" class="px-4 py-2 rounded-lg text-xs font-bold transition" :class="p.status === 'new' ? 'bg-black text-white hover:bg-purple-600' : 'bg-green-100 text-green-800'" @click="togglePrayed(p)">
                  {{ p.status === 'new' ? 'Mark as prayed for' : '✓ Prayed for' }}
                </button>
              </div>
              <p class="text-gray-700 whitespace-pre-wrap break-words">{{ p.message }}</p>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
