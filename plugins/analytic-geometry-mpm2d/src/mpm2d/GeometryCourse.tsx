import { useEffect, useState } from 'react'
import type { ModContext } from '@syntax/sdk'
import { Button, CoursePath, type CoursePathNode } from '@syntax/ui'
import { CATCHUP_BY_ID, CATCHUP_LESSONS } from './data/catchupCourses'
import { UNIT2_LESSONS } from './data/unit2Course'
import { LessonPlayer, type LessonCheckpoint } from './LessonPlayer'
import { COURSE_LEVELS } from './pageTypes'

type CourseState = { completed: string[]; lastLesson?: string }
const defaultState: CourseState = { completed: [] }
const lessons = new Map([...UNIT2_LESSONS, ...CATCHUP_LESSONS].map(lesson => [lesson.id, lesson]))

export function GeometryCourse({ ctx }: { ctx: ModContext }) {
  const [state, setState] = useState<CourseState>()
  const [saved, setSaved] = useState<LessonCheckpoint>()
  const [lessonId, setLessonId] = useState<string>()
  const [selected, setSelected] = useState<string>()
  const [level, setLevel] = useState(1)
  const [error, setError] = useState('')

  useEffect(() => {
    let current = true
    void ctx.storage.get<CourseState>('course').then(
      value => {
        if (!current) return
        setState(value ?? defaultState)
        const last = value?.lastLesson && lessons.get(value.lastLesson)
        if (last) {
          setSelected(last.id)
          setLevel(last.level)
        }
      },
      () => {
        if (!current) return
        setError('Course progress could not be read.')
        setState(defaultState)
      },
    )
    return () => { current = false }
  }, [ctx])

  async function saveCourse(next: CourseState) {
    setState(next)
    try {
      await ctx.storage.set(next, 'course')
      await ctx.progress.set({
        completed: next.completed.filter(id => !CATCHUP_BY_ID.has(id)).length,
        total: UNIT2_LESSONS.length,
        resumeLessonId: next.lastLesson,
      })
    } catch {
      setError('Course progress could not be saved.')
    }
  }

  async function openLesson(id: string) {
    if (!lessons.has(id) || !state) return
    setSaved(undefined)
    try {
      setSaved(await ctx.storage.get<LessonCheckpoint>('lesson:' + id))
    } catch {
      setError('The previous lesson position could not be restored.')
    }
    setLessonId(id)
    setSelected(id)
    if (state.lastLesson !== id) void saveCourse({ ...state, lastLesson: id })
  }

  const current = lessonId && lessons.get(lessonId)
  if (!state) return <p role="status">Loading course progress…</p>
  if (current) return (
    <div className="ag-course">
      {error && <p role="status">{error}</p>}
      <LessonPlayer
        key={current.id}
        ctx={ctx}
        lesson={current}
        checkpoint={saved}
        onBack={() => { setLessonId(undefined); setLevel(current.level) }}
        onRescue={id => { void openLesson(id) }}
        onFinish={() => {
          if (!state.completed.includes(current.id)) void saveCourse({ ...state, completed: [...state.completed, current.id] })
        }}
      />
    </div>
  )

  const visible = UNIT2_LESSONS.filter(lesson => lesson.level === level)
  const recommended = visible.find(lesson => !state.completed.includes(lesson.id)) ?? visible[0]
  const path: CoursePathNode[] = visible.flatMap((lesson, index) => {
    const node: CoursePathNode = {
      id: lesson.id,
      title: lesson.title,
      shortTitle: lesson.shortTitle,
      subtitle: lesson.subtitle,
      status: state.completed.includes(lesson.id) ? 'completed' : recommended?.id === lesson.id ? 'active' : 'ready',
      variant: index === visible.length - 1 ? 'milestone' : 'main',
    }
    const branches: CoursePathNode[] = CATCHUP_LESSONS.filter(item => item.supportsLessonId === lesson.id).map(item => ({
      id: item.id, title: item.title, shortTitle: item.shortTitle, variant: 'branch',
      status: state.completed.includes(item.id) ? 'completed' : 'ready',
    }))
    return [node, ...branches]
  })
  const activeId = path.some(node => node.id === selected) ? selected : recommended?.id
  const active = activeId && lessons.get(activeId)

  return (
    <div className="ag-course ag-path">
      <header>
        <p>MPM2D · Unit 2</p>
        <h1>Analytic Geometry</h1>
      </header>
      {error && <p role="status">{error}</p>}
      <nav className="ag-levels" aria-label="Course levels">
        {COURSE_LEVELS.map(item => (
          <Button key={item.level} size="sm" variant={level === item.level ? 'primary' : 'secondary'}
            aria-pressed={level === item.level} onClick={() => setLevel(item.level)}>{item.label}</Button>
        ))}
      </nav>
      <h2>{COURSE_LEVELS.find(item => item.level === level)?.title}</h2>
      {active && (
        <div className="ag-current">
          <div><strong>{active.title}</strong><p>{active.subtitle}</p></div>
          <Button onClick={() => void openLesson(active.id)}>
            {state.lastLesson === active.id && !state.completed.includes(active.id) ? 'Resume lesson' : 'Start lesson'}
          </Button>
        </div>
      )}
      <CoursePath nodes={path} selectedId={activeId} onSelect={setSelected}
        onActivate={id => void openLesson(id)} ariaLabel="Analytic Geometry lesson path" />
    </div>
  )
}
