import { ref, watch } from 'vue'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

const { user } = useAuth()

const completedLessons = ref<Set<string>>(new Set())
const passedCourses = ref<Set<number>>(new Set())
const loading = ref(false)
const loadError = ref(false)

const key = (courseId: number, lessonId: number) => `${courseId}:${lessonId}`

async function load() {
  const userId = user.value?.id
  completedLessons.value = new Set()
  passedCourses.value = new Set()
  loadError.value = false
  if (!userId) return

  loading.value = true
  // Filter by user: admins are allowed to read everyone's rows.
  const [lessons, exams] = await Promise.all([
    supabase.from('lesson_progress').select('course_id, lesson_id').eq('user_id', userId),
    supabase.from('exam_attempts').select('course_id').eq('user_id', userId).eq('passed', true),
  ])
  if (user.value?.id !== userId) return // Signed out or switched while loading.
  loading.value = false
  loadError.value = !!(lessons.error || exams.error)
  completedLessons.value = new Set((lessons.data ?? []).map((l) => key(l.course_id, l.lesson_id)))
  passedCourses.value = new Set((exams.data ?? []).map((e) => e.course_id))
}

watch(() => user.value?.id, load, { immediate: true })

export function useProgress() {
  const isLessonDone = (courseId: number, lessonId: number) => completedLessons.value.has(key(courseId, lessonId))
  const isCourseUnlocked = (courseId: number) => courseId === 1 || passedCourses.value.has(courseId - 1)

  /** Returns false if it could not be saved. */
  async function completeLesson(courseId: number, lessonId: number) {
    const { error } = await supabase.from('lesson_progress').insert({ course_id: courseId, lesson_id: lessonId })
    if (error && error.code !== '23505') return false // 23505: already completed.
    completedLessons.value = new Set(completedLessons.value).add(key(courseId, lessonId))
    return true
  }

  return { completedLessons, passedCourses, loading, loadError, isLessonDone, isCourseUnlocked, completeLesson, reload: load }
}
