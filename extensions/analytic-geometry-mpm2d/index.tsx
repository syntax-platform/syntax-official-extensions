import { useEffect, useState } from 'react'
import { useCourseTools } from '@syntax/api'
import {
  Badge,
  Button,
  Card,
  CheckBar,
  ChoiceGroup,
  CompletionCard,
  LessonHeader,
  LessonShell,
  Segmented,
  WorkedSteps,
} from '@syntax/ui'
import type { NativeData, NativeExtension, NativeExtensionContext } from './syntax-api'
import { CoordinateGraph } from './CoordinateGraph'

const COURSE_ID = 'syntax.mpm2d-analytic-geometry'
const FORMULA_PLAYBOOK_URL = 'https://raw.githubusercontent.com/syntax-platform/syntax-official-extensions/b95da21145bc80361597001b1f480606067e9bea/extensions/formula-playbook/releases/v1.0.0/manifest.json'

interface SavedCourseState {
  completedLessons: string[]
  lastStep?: number
}

function readCourseState(raw: NativeData | undefined): SavedCourseState {
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && Array.isArray(raw.completedLessons)) {
    return {
      completedLessons: raw.completedLessons.filter((v): v is string => typeof v === 'string'),
      lastStep: typeof raw.lastStep === 'number' ? raw.lastStep : 0,
    }
  }
  return { completedLessons: [], lastStep: 0 }
}

const EXPLORE_PRESETS = [
  { id: '3/4', label: 'm = 3/4', dx: 4, dy: 3, perp: '-4/3' },
  { id: '1/2', label: 'm = 1/2', dx: 2, dy: 1, perp: '-2' },
  { id: '-3', label: 'm = -3', dx: 1, dy: -3, perp: '1/3' },
] as const

const STEP2_OPTIONS = [
  { id: 'a', label: '4/3', detail: 'Flipped the fraction only' },
  { id: 'b', label: '-3/4', detail: 'Switched the sign only' },
  { id: 'c', label: '-4/3', detail: 'Negative reciprocal' },
  { id: 'd', label: '3/4', detail: 'Same slope (parallel)' },
] as const

const STEP3_OPTIONS = [
  { id: 'a', label: 'y = (1/3)x - 1' },
  { id: 'b', label: 'y = -(1/3)x + 3' },
  { id: 'c', label: 'y = (1/3)x + 1' },
] as const

function createMpm2dLessonScreen(context: NativeExtensionContext) {
  return function Mpm2dLessonScreen() {
    const [step, setStep] = useState(0)
    const [presetId, setPresetId] = useState<'3/4' | '1/2' | '-3'>('3/4')
    const [step2Selected, setStep2Selected] = useState<string[]>([])
    const [step2Eval, setStep2Eval] = useState<'idle' | 'correct' | 'incorrect'>('idle')
    const [step3Selected, setStep3Selected] = useState<string[]>([])
    const [step3Eval, setStep3Eval] = useState<'idle' | 'correct' | 'incorrect'>('idle')
    const [completed, setCompleted] = useState(false)
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
    const [saveError, setSaveError] = useState<string>()
    const [attempts, setAttempts] = useState(0)
    const courseTools = useCourseTools(COURSE_ID)
    const [openToolKey, setOpenToolKey] = useState<string | null>(null)
    const activeTool = courseTools.find(t => `${t.ownerId}:${t.id}` === openToolKey)

    useEffect(() => {
      if (openToolKey && !activeTool) {
        setOpenToolKey(null)
      }
    }, [openToolKey, activeTool])

    useEffect(() => {
      let alive = true
      void context.loadData().then(raw => {
        if (!alive || context.signal.aborted) return
        const saved = readCourseState(raw)
        if (saved.completedLessons.includes('u2-l1-slopes')) {
          setCompleted(true)
          setSaveStatus('saved')
        }
      }).catch(() => undefined)
      return () => { alive = false }
    }, [])

    async function markLessonComplete() {
      setStep(3)
      setSaveStatus('saving')
      setSaveError(undefined)
      context.playSound('complete')
      const nextState: SavedCourseState = {
        completedLessons: ['u2-l1-slopes'],
        lastStep: 3,
      }
      try {
        await context.saveData(nextState as unknown as NativeData)
        await context.reportProgress({
          completed: 1,
          total: 1,
          label: '1 / 1 lesson complete',
        })
        if (context.signal.aborted) return
        setCompleted(true)
        setSaveStatus('saved')
      } catch (err) {
        if (context.signal.aborted) return
        setSaveError(err instanceof Error ? err.message : String(err))
        setSaveStatus('error')
      }
    }

    function restartLesson() {
      setStep(0)
      setStep2Selected([])
      setStep2Eval('idle')
      setStep3Selected([])
      setStep3Eval('idle')
      setAttempts(0)
    }

    const preset = EXPLORE_PRESETS.find(p => p.id === presetId) ?? EXPLORE_PRESETS[0]

    if (step === 3) {
      return (
        <LessonShell>
          {saveStatus === 'error' && saveError && (
            <Card tone="secondary" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span>Could not save lesson progress: {saveError}</span>
              <Button variant="secondary" size="sm" onClick={() => void markLessonComplete()}>Retry save</Button>
            </Card>
          )}
          <CompletionCard
            title="Lesson 1 Complete: Slopes & Perpendicular Lines"
            subtitle="You verified how perpendicular lines flip the slope fraction and switch the sign, and solved for a perpendicular line through P(6, 1)."
            stats={[
              { label: 'Lesson', value: '1 / 1' },
              { label: 'Checks', value: `${Math.max(2, attempts)} tries` },
              { label: 'Status', value: saveStatus === 'saved' ? 'Saved' : saveStatus === 'error' ? 'Save failed' : 'Saving...' },
            ]}
            primaryLabel="Practice again"
            onPrimary={restartLesson}
          />
        </LessonShell>
      )
    }

    const step2Hint = step2Selected[0] === 'a'
      ? 'You flipped 3/4 to 4/3. Now also switch the sign to negative.'
      : step2Selected[0] === 'b'
        ? 'You switched the sign to negative. Now also flip 3/4 upside down.'
        : step2Selected[0] === 'd'
          ? 'Equal slopes are parallel, not perpendicular.'
          : undefined

    const step3Hint = step3Selected[0] === 'b'
      ? 'Remember to negate AND flip: m = -3 becomes m_perp = +1/3.'
      : step3Selected[0] === 'c'
        ? 'Check b using P(6, 1): 1 = (1/3)(6) + b gives 1 = 2 + b, so b = -1.'
        : undefined

    return (
      <LessonShell
        header={
          <LessonHeader
            title="Slopes & Perpendicular Lines"
            subtitle="MPM2D Analytic Geometry · Unit 2, Lesson 1"
            stepIndex={step}
            stepCount={3}
            rightSlot={
              <>
                {courseTools.map(tool => {
                  const key = `${tool.ownerId}:${tool.id}`
                  const isOpen = openToolKey === key
                  return (
                    <Button
                      key={key}
                      variant={isOpen ? 'primary' : 'secondary'}
                      size="sm"
                      data-course-tool-trigger={tool.ownerId}
                      onClick={() => setOpenToolKey(isOpen ? null : key)}
                    >
                      {tool.buttonLabel}
                    </Button>
                  )
                })}
                {completed && <Badge tone="success">Completed</Badge>}
              </>
            }
          />
        }
        footer={
          step === 0 ? (
            <CheckBar
              status="info"
              feedback={`Given slope ${preset.id} pairs with perpendicular slope ${preset.perp}.`}
              hint="Switch slopes above to see the 90 degree angle stay locked."
              primaryLabel="Continue to question"
              onPrimary={() => {
                context.playSound('click')
                setStep(1)
              }}
            />
          ) : step === 1 ? (
            <CheckBar
              status={step2Eval}
              feedback={
                step2Eval === 'correct'
                  ? 'Correct! Flip 3/4 to 4/3 and negate it to get -4/3.'
                  : step2Eval === 'incorrect'
                    ? 'Not quite. Look closely at both the fraction and the sign.'
                    : 'Choose the perpendicular slope, then press Check.'
              }
              hint={step2Eval === 'incorrect' ? step2Hint : undefined}
              primaryLabel={
                step2Eval === 'correct'
                  ? 'Continue to worked example'
                  : step2Eval === 'incorrect'
                    ? 'Try again'
                    : 'Check answer'
              }
              primaryDisabled={step2Eval === 'idle' && step2Selected.length === 0}
              onPrimary={() => {
                if (step2Eval === 'correct') {
                  context.playSound('click')
                  setStep(2)
                  return
                }
                if (step2Eval === 'incorrect') {
                  setStep2Eval('idle')
                  setStep2Selected([])
                  return
                }
                setAttempts(a => a + 1)
                if (step2Selected[0] === 'c') {
                  context.playSound('correct')
                  setStep2Eval('correct')
                } else {
                  context.playSound('incorrect')
                  setStep2Eval('incorrect')
                }
              }}
            />
          ) : (
            <CheckBar
              status={step3Eval}
              feedback={
                step3Eval === 'correct'
                  ? 'Exact match! y = (1/3)x - 1 is perpendicular to 3x + y = -3 and passes through P(6, 1).'
                  : step3Eval === 'incorrect'
                    ? 'Double check the slope and y-intercept using the worked steps above.'
                    : 'Reveal the worked steps if helpful, then select the final equation.'
              }
              hint={step3Eval === 'incorrect' ? step3Hint : undefined}
              primaryLabel={
                step3Eval === 'correct'
                  ? 'Finish lesson'
                  : step3Eval === 'incorrect'
                    ? 'Try again'
                    : 'Check answer'
              }
              primaryDisabled={step3Eval === 'idle' && step3Selected.length === 0}
              onPrimary={() => {
                if (step3Eval === 'correct') {
                  void markLessonComplete()
                  return
                }
                if (step3Eval === 'incorrect') {
                  setStep3Eval('idle')
                  setStep3Selected([])
                  return
                }
                setAttempts(a => a + 1)
                if (step3Selected[0] === 'a') {
                  context.playSound('correct')
                  setStep3Eval('correct')
                } else {
                  context.playSound('incorrect')
                  setStep3Eval('incorrect')
                }
              }}
            />
          )
        }
      >
        {activeTool && (
          <activeTool.component courseId={COURSE_ID} onClose={() => setOpenToolKey(null)} />
        )}

        {step === 0 && (
          <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p className="mpm2d-callout" style={{ fontSize: '16px', margin: 0 }}>
              Explore how a <strong>perpendicular line (90 degrees)</strong> always flips the slope fraction and switches its sign.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Segmented
                label="Choose a slope to explore"
                value={presetId}
                options={EXPLORE_PRESETS.map(p => ({ value: p.id, label: p.label }))}
                onChange={next => {
                  context.playSound('click')
                  setPresetId(next)
                }}
              />
              <Badge tone="accent">Perpendicular: m_perp = {preset.perp}</Badge>
            </div>
            <CoordinateGraph
              xMin={-5}
              xMax={5}
              yMin={-5}
              yMax={5}
              lines={[
                { a: preset.dy, b: -preset.dx, c: 0, color: 'blue', label: preset.label },
                { a: preset.dx, b: preset.dy, c: 0, color: 'teal', label: `m_perp = ${preset.perp}` },
              ]}
              points={[
                { x: 0, y: 0, label: 'O', color: 'amber' },
                { x: preset.dx, y: preset.dy, label: 'B', color: 'blue' },
              ]}
              riseRun={{ from: [0, 0], to: [preset.dx, preset.dy] }}
              rightAngleAt={{
                vertex: [0, 0],
                dir1: [preset.dx, preset.dy],
                dir2: [-preset.dy, preset.dx],
              }}
              caption={`Slope ${preset.id} (blue) meets perpendicular slope ${preset.perp} (teal) at 90 degrees.`}
            />
          </Card>
        )}

        {step === 1 && (
          <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '17px', fontWeight: 600, margin: 0 }}>
              A line has slope 3/4. What is the slope of a line perpendicular to it?
            </p>
            <CoordinateGraph
              xMin={-5}
              xMax={5}
              yMin={-4}
              yMax={5}
              lines={
                step2Eval === 'correct'
                  ? [
                      { a: 3, b: -4, c: 0, color: 'blue', dim: true, label: 'm = 3/4' },
                      { a: 4, b: 3, c: 0, color: 'teal', label: 'm_perp = -4/3' },
                    ]
                  : [{ a: 3, b: -4, c: 0, color: 'blue', label: 'm = 3/4' }]
              }
              points={[{ x: 4, y: 3, label: 'A', color: 'blue' }]}
              riseRun={step2Eval === 'correct' ? undefined : { from: [0, 0], to: [4, 3] }}
              rightAngleAt={
                step2Eval === 'correct'
                  ? { vertex: [0, 0], dir1: [4, 3], dir2: [-3, 4] }
                  : undefined
              }
              caption={
                step2Eval === 'correct'
                  ? 'Solved: m = 3/4 and m_perp = -4/3 intersect at a 90 degree angle.'
                  : 'Given line with rise 3 and run 4 (m = 3/4).'
              }
            />
            <ChoiceGroup
              label="Perpendicular slope options"
              options={STEP2_OPTIONS}
              selected={step2Selected}
              evaluation={step2Eval}
              correctIds={['c']}
              onToggle={id => setStep2Selected([id])}
            />
          </Card>
        )}

        {step === 2 && (
          <>
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
                <Badge tone="neutral">Worked example</Badge>
                <Button variant="ghost" size="sm" onClick={() => setStep(1)}>Back to step 2</Button>
              </div>
              <p style={{ fontSize: '17px', fontWeight: 600, margin: 0 }}>
                Find the equation of the line perpendicular to 3x + y = -3 that passes through P(6, 1).
              </p>
              <CoordinateGraph
                xMin={-4}
                xMax={8}
                yMin={-5}
                yMax={5}
                lines={
                  step3Eval === 'correct'
                    ? [
                        { a: 3, b: 1, c: 3, color: 'blue', dim: true, label: '3x + y = -3' },
                        { a: 1, b: -3, c: -3, color: 'teal', label: 'y = (1/3)x - 1' },
                      ]
                    : [{ a: 3, b: 1, c: 3, color: 'blue', label: '3x + y = -3' }]
                }
                points={[{ x: 6, y: 1, label: 'P', color: 'amber' }]}
                rightAngleAt={
                  step3Eval === 'correct'
                    ? { vertex: [-0.6, -1.2], dir1: [1, -3], dir2: [3, 1] }
                    : undefined
                }
                caption="Given line 3x + y = -3 (blue) and point P(6, 1) (amber)."
              />
            </Card>

            <WorkedSteps
              steps={[
                {
                  heading: 'Isolate y to read slope m',
                  summary: 'y = -3x - 3 (m = -3)',
                  body: <span>Subtract 3x from both sides: <strong>y = -3x - 3</strong>, so the slope is <strong>m = -3</strong>.</span>,
                },
                {
                  heading: 'Take the negative reciprocal',
                  summary: 'm_perp = +1/3',
                  body: <span>Flip -3/1 to -1/3 and switch the sign to get <strong>m_perp = +1/3</strong>.</span>,
                },
                {
                  heading: 'Substitute P(6, 1) into y = mx + b',
                  summary: 'b = -1 -> y = (1/3)x - 1',
                  body: <span>1 = (1/3)(6) + b gives 1 = 2 + b, so <strong>b = -1</strong> and <strong>y = (1/3)x - 1</strong>.</span>,
                },
              ]}
            />

            <Card style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p style={{ fontWeight: 600, margin: 0 }}>Select the final perpendicular equation:</p>
              <ChoiceGroup
                label="Final equation options"
                options={STEP3_OPTIONS}
                selected={step3Selected}
                evaluation={step3Eval}
                correctIds={['a']}
                onToggle={id => setStep3Selected([id])}
              />
            </Card>
          </>
        )}
      </LessonShell>
    )
  }
}

export const activate: NativeExtension['activate'] = async context => {
  await context.registerEmbedded({
    id: 'slope-graph-engine',
    title: 'Interactive Slope Graph Engine',
    setup: () => {
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.mpm2dEmbedded = '1.1.0'
      }
      return () => {
        if (typeof document !== 'undefined') {
          delete document.documentElement.dataset.mpm2dEmbedded
        }
      }
    },
  })

  context.registerStyles({
    id: 'mpm2d-course-styles',
    scope: 'scoped',
    css: '.mpm2d-callout { border-left: 3px solid #1d4ed8; padding-left: 12px; }',
  })

  context.registerScreen({
    id: 'lesson-1',
    title: 'Analytic Geometry (MPM2D)',
    kind: 'course',
    subtitle: 'Unit 2, Lesson 1 · Slopes & Perpendicular Lines',
    recommendedTools: [
      {
        id: 'syntax.formula-playbook',
        name: 'Formula Playbook',
        description: 'Quick slope, midpoint, distance, and perpendicular formula sheet inside MPM2D lessons.',
        manifestUrl: FORMULA_PLAYBOOK_URL,
      },
    ],
    component: createMpm2dLessonScreen(context),
  })
  context.registerCommand({
    id: 'open-mpm2d',
    title: 'Open Analytic Geometry (MPM2D)',
    run: () => context.openScreen('lesson-1'),
  })
}
