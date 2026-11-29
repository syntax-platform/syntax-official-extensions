import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { STANDARD_SLOTS, SyntaxSlot, type ModContext } from '@syntax/sdk'
import {
  Button, CheckBar, ChoiceGroup, CompletionCard, ExplanationModal, LessonHeader,
  LessonShell, SequenceBuilder, StepLedger, WalkthroughDialog, WorkedSteps, type EvaluationState,
} from '@syntax/ui'
import { BrilliantGraph, gradeAnswer, MathInput, MathText, parseGhostGeometry, type GeoScene } from '@syntax/ui/math'
import { CompactExploration } from './explorations/CompactExploration'
import { evaluatePlanOrder } from './evaluatePlan'
import { isPenEnabledForPage, type GeoLesson, type GeoLessonPage, type MultiStepPage, type WorkedPage } from './pageTypes'
import { lessonWalkthrough } from './walkthrough/lessonWalkthrough'

const ScratchWorkspace = lazy(() => import('./ScratchWorkspace'))

type PageState = {
  correct?: boolean
  revealed?: boolean
  attempts?: number
  selected?: string[]
  answer?: string
  plan?: string[]
  readStep?: number
  substep?: number
  subSolved?: boolean
  walkthroughSeen?: boolean
}

export type LessonCheckpoint = { index: number; furthest: number; pages: Record<string, PageState> }

const empty: PageState = {}
const start: LessonCheckpoint = { index: 0, furthest: 0, pages: {} }

function Formula({ text }: { text: string }) {
  return <MathText text={text} stackedFractions />
}

function Graph({ scene }: { scene?: GeoScene }) {
  return scene && <div className="ag-graph"><BrilliantGraph scene={scene} /></div>
}

function Plan({ items }: { items: readonly string[] }) {
  return (
    <details className="ag-plan">
      <summary>Plan</summary>
      <ol>{items.map((item, index) => <li key={index}><Formula text={item} /></li>)}</ol>
    </details>
  )
}

function WorkedProblem({ page, ctx, solved }: { page: WorkedPage; ctx: ModContext; solved: () => void }) {
  return (
    <>
      <Plan items={page.plan} />
      <WorkedSteps
        steps={page.steps.map(step => ({
          heading: <Formula text={step.heading} />,
          preVisual: <Graph scene={step.preScene ?? page.preScene} />,
          solutionVisual: <Graph scene={step.scene} />,
          lines: step.mathLines.map((line, index) => <Formula key={index} text={line} />),
        }))}
        onStepChange={() => ctx.playSound('click')}
        onAllRevealed={solved}
      />
    </>
  )
}

export function LessonPlayer({ ctx, lesson, checkpoint, onBack, onFinish, onRescue }: {
  ctx: ModContext
  lesson: GeoLesson
  checkpoint?: LessonCheckpoint
  onBack: () => void
  onFinish: () => void
  onRescue: (id: string) => void
}) {
  const [state, setState] = useState(() => checkpoint ?? start)
  const [completedScore, setCompletedScore] = useState<number>()
  const [scratch, setScratch] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const pages = [...lesson.pages, ...lesson.checks]
  const index = Math.min(Math.max(0, state.index), pages.length - 1)
  const page = pages[index]
  const isCheck = index >= lesson.pages.length

  useEffect(() => {
    let current = true
    void ctx.storage.set(state, 'lesson:' + lesson.id).then(
      () => { if (current) setSaveError(false) },
      () => { if (current) setSaveError(true) },
    )
    return () => { current = false }
  }, [ctx, lesson.id, state])

  function goTo(next: number) {
    if (next < 0 || next >= pages.length) return
    setState(current => ({ ...current, index: next, furthest: Math.max(current.furthest, next) }))
    setScratch(false)
  }

  function advance() {
    if (index + 1 < pages.length) return goTo(index + 1)
    setCompletedScore(lesson.checks.filter(check => state.pages[check.id]?.correct).length)
    onFinish()
    ctx.playSound('complete')
    setState(start)
  }

  if (!page) return <p>No pages in this lesson.</p>
  if (completedScore !== undefined) {
    return (
      <>
        <CompletionCard title={lesson.title + ' complete'} subtitle="Return to the course path to choose your next lesson."
          score={lesson.checks.length ? { correct: completedScore, total: lesson.checks.length } : undefined}
          primaryLabel="Back to course" onPrimary={onBack} />
        <SyntaxSlot name={STANDARD_SLOTS.LESSON_COMPLETION_ACTIONS} context={{ lessonId: lesson.id, correct: completedScore }} />
      </>
    )
  }

  const canDraw = isPenEnabledForPage(page, isCheck)
  const slotContext = { lessonId: lesson.id, pageId: page.id, isCheck }
  const lessonView = (
    <LessonShell
      className="ag-lesson"
      header={
        <LessonHeader
          title={lesson.title}
          subtitle={isCheck ? 'Lesson check' : 'Practice'}
          stepIndex={index} stepCount={pages.length} furthestStep={state.furthest}
          onBack={onBack} backLabel="Back to course"
          onNavigate={offset => goTo(index + offset)}
          rightSlot={
            <>
              <SyntaxSlot name={STANDARD_SLOTS.LESSON_HEADER_ACTIONS} context={slotContext} />
              {canDraw && (
                <Button size="sm" variant={scratch ? 'primary' : 'secondary'} aria-pressed={scratch}
                  onClick={() => setScratch(!scratch)}>Scratchpad</Button>
              )}
            </>
          }
        />
      }
    >
      {saveError && <p role="status">This lesson position could not be saved.</p>}
      <SyntaxSlot name={STANDARD_SLOTS.LESSON_BODY_ABOVE} context={slotContext} />
      <Problem
        key={page.id} ctx={ctx} lessonId={lesson.id} page={page} state={state.pages[page.id] ?? empty}
        onChange={patch => setState(current => ({
          ...current,
          pages: { ...current.pages, [page.id]: { ...current.pages[page.id], ...patch } },
        }))}
        onAdvance={advance} onRescue={onRescue}
      />
      <SyntaxSlot name={STANDARD_SLOTS.LESSON_BODY_BELOW} context={slotContext} />
      <SyntaxSlot name={STANDARD_SLOTS.LESSON_WORKSPACE_SPLIT} context={slotContext} />
    </LessonShell>
  )
  if (!scratch || !canDraw) return lessonView
  return (
    <Suspense fallback={lessonView}>
      <ScratchWorkspace ctx={ctx} documentKey={'drawing:' + lesson.id + ':' + page.id} lesson={lessonView} onClose={() => setScratch(false)} />
    </Suspense>
  )
}

function Problem({ ctx, lessonId, page, state, onChange, onAdvance, onRescue }: {
  ctx: ModContext
  lessonId: string
  page: GeoLessonPage
  state: PageState
  onChange: (patch: Partial<PageState>) => void
  onAdvance: () => void
  onRescue: (id: string) => void
}) {
  const [feedback, setFeedback] = useState('')
  const [showExplanation, setShowExplanation] = useState(false)
  const [showWalkthrough, setShowWalkthrough] = useState(false)
  const [peek, setPeek] = useState(false)
  const selected = state.selected ?? []
  const answer = state.answer ?? ''
  const attempts = state.attempts ?? 0
  const currentStep = page.kind === 'multi-step' ? page.steps[state.substep ?? 0] : undefined
  const canContinue = page.kind === 'explore' || state.correct || state.revealed || (page.kind === 'worked' && state.walkthroughSeen)
  const evaluation: EvaluationState = state.correct || state.subSolved ? 'correct' : feedback ? 'incorrect-retry' : 'idle'

  function setAnswer(next: string) {
    setFeedback('')
    onChange({ answer: next })
  }

  function changeChoice(id: string) {
    if (canContinue) return
    setFeedback('')
    onChange({
      selected: page.kind === 'multi-choice'
        ? selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id]
        : [id],
    })
  }

  function finishGrade(ok: boolean, message?: string, formatError?: boolean) {
    setFeedback(message ?? (ok ? 'Correct.' : 'Check your answer and try again.'))
    if (!formatError) ctx.playSound(ok ? 'correct' : 'incorrect')
    if (ok) onChange({ correct: true })
    else if (!formatError) onChange({ attempts: attempts + 1 })
  }

  function grade() {
    if (canContinue) return onAdvance()
    if (page.kind === 'plan-order') {
      const result = evaluatePlanOrder(page, state.plan ?? [])
      return finishGrade(result.ok, result.feedback)
    }
    if (page.kind === 'math-input' || (page.kind === 'multi-step' && currentStep)) {
      if (!answer.trim()) return
      const spec = page.kind === 'math-input' ? page.answer : currentStep!.answer
      const result = gradeAnswer(answer, spec)
      if (page.kind === 'multi-step' && result.correct) {
        ctx.playSound('correct')
        setFeedback('Correct.')
        onChange({ subSolved: true })
        return
      }
      return finishGrade(result.correct, result.feedback, result.isFormatError)
    }
    const expected = correctChoices(page)
    const ok = expected.length > 0 && selected.length === expected.length && selected.every(id => expected.includes(id))
    const hint = 'options' in page ? page.options.find(option => selected.includes(option.id))?.hint : undefined
    if (selected.length) finishGrade(ok, ok ? undefined : hint)
  }

  function goNextStep(multi: MultiStepPage) {
    if ((state.substep ?? 0) + 1 >= multi.steps.length) {
      onChange({ correct: true, subSolved: false })
      setFeedback('')
      return
    }
    onChange({ substep: (state.substep ?? 0) + 1, subSolved: false, answer: '', attempts: 0 })
    setFeedback('')
  }

  const isMath = page.kind === 'math-input' || page.kind === 'multi-step'
  const input = (spec: Parameters<typeof MathInput>[0]['spec'], placeholder?: string, nudge?: string) => (
    <MathInput
      label="Your answer" value={answer} spec={spec} placeholder={placeholder}
      evaluation={evaluation} pinnedHint={attempts > 0 ? nudge : undefined}
      active={!canContinue && !state.subSolved && !showWalkthrough && !showExplanation}
      onChange={setAnswer} onSubmit={grade}
    />
  )
  const explanation = 'explanation' in page ? page.explanation : undefined
  const walkthrough = showWalkthrough ? lessonWalkthrough(ctx, lessonId, page) : null

  let content: ReactNode
  switch (page.kind) {
    case 'explore':
      content = <CompactExploration kind={page.exploration} onSound={cue => ctx.playSound(cue === 'grid-snap' ? 'click' : cue)} />
      break
    case 'worked':
      content = (
        <>
          <WorkedProblem page={page} ctx={ctx} solved={() => onChange({ correct: true })} />
          {page.checkChoice && (
            <details className="ag-plan">
              <summary>{page.checkChoice.prompt ?? 'Check the worked answer'}</summary>
              <WorkedCheck choice={page.checkChoice} />
            </details>
          )}
        </>
      )
      break
    case 'math-input':
      content = (
        <>
          {page.plan && <Plan items={page.plan} />}
          <div className="ag-graph">
            <BrilliantGraph
              scene={state.correct && page.solvedScene ? page.solvedScene : page.scene}
              ghost={state.correct ? null : parseGhostGeometry(answer, page.answer.kind)}
              animateDrawIn
            />
          </div>
          {input(page.answer, page.placeholder, page.nudge)}
        </>
      )
      break
    case 'multi-step':
      content = currentStep && (
        <>
          <Plan items={page.plan} />
          <StepLedger activeIndex={state.substep ?? 0} items={page.steps.map((step, i) => ({
            id: step.id, label: step.label,
            status: i < (state.substep ?? 0) || state.correct ? 'done' : undefined,
            detail: i < (state.substep ?? 0) || state.correct ? <Formula text={step.ledgerResult} /> : undefined,
          }))} />
          <p><Formula text={currentStep.prompt} /></p>
          <Graph scene={state.subSolved || state.correct ? currentStep.solvedScene : currentStep.scene} />
          {input(currentStep.answer, currentStep.placeholder, currentStep.nudge)}
        </>
      )
      break
    case 'plan-order':
      content = (
        <>
          <Graph scene={page.scene} />
          <SequenceBuilder
            pool={page.pool.map(block => ({ id: block.id, plainText: block.text, label: <Formula text={block.text} /> }))}
            chosen={state.plan ?? []} onChange={plan => { setFeedback(''); onChange({ plan }) }}
            expectedSlots={page.validPlans[0]?.steps.length ?? 3} validSequences={page.validPlans}
            dynamicSlots hideRowHints allowSelfTest defaultSelfTest={page.defaultOralTest}
            evaluation={evaluation} active={!canContinue && !showExplanation && !showWalkthrough}
          />
        </>
      )
      break
    default: {
      const scene = page.kind === 'read-plan'
        ? page.planSteps[state.readStep ?? 0]?.scene
        : page.kind === 'choice' && state.correct ? page.solvedScene ?? page.scene : page.scene
      content = (
        <>
          {page.kind === 'read-plan' && (
            <StepLedger ariaLabel="Inspect plan" activeIndex={state.readStep ?? 0}
              onSelect={readStep => onChange({ readStep })}
              items={page.planSteps.map(step => ({ label: <Formula text={step.text} /> }))} />
          )}
          {page.kind === 'read-plan' && page.blindScene && !peek && !canContinue
            ? <Button size="sm" variant="secondary" onClick={() => setPeek(true)}>Peek sketch</Button>
            : <Graph scene={scene} />}
          <ChoiceGroup
            label="Answer options" layout={page.kind === 'choice' && page.layout === 'steps' ? 'steps' : 'auto'}
            options={page.options.map(option => ({ id: option.id, label: <Formula text={option.label} />, plainText: option.label }))}
            selected={selected} multiple={page.kind === 'multi-choice'} correctIds={correctChoices(page)}
            evaluation={evaluation} disabled={Boolean(canContinue)} active={!showExplanation && !showWalkthrough}
            onToggle={changeChoice}
          />
        </>
      )
    }
  }

  const nextStep = page.kind === 'multi-step' && state.subSolved
  const ready = canContinue || nextStep || (isMath ? Boolean(answer.trim())
    : page.kind === 'plan-order' ? Boolean(state.plan?.length) : selected.length > 0)
  return (
    <div className="ag-problem" data-page-id={page.id}>
      {'source' in page && page.source && <p className="ag-source">{page.source}</p>}
      <h2><Formula text={page.prompt} /></h2>
      {content}
      {page.kind !== 'explore' && (
        <div className="ag-actions">
          <Button size="sm" variant="secondary" onClick={() => setShowWalkthrough(true)}>Walkthrough</Button>
          {explanation && (
            <Button size="sm" variant="secondary" onClick={() => setShowExplanation(true)}>Explanation</Button>
          )}
        </div>
      )}
      <CheckBar
        primaryLabel={canContinue ? 'Continue' : nextStep ? 'Next step' : page.kind === 'worked' ? 'Continue' : 'Check'}
        primaryDisabled={!ready}
        status={evaluation}
        feedback={feedback}
        hint={page.kind === 'worked' && !canContinue ? 'Reveal each step or watch the walkthrough.' : undefined}
        onPrimary={() => nextStep && page.kind === 'multi-step' ? goNextStep(page) : grade()}
      />
      {explanation && (
        <ExplanationModal
          open={showExplanation} title="Explanation" onClose={() => setShowExplanation(false)}
          canContinue continueLabel="Return to problem"
          onContinue={() => {
            if (attempts > 0) onChange({ revealed: true })
            setShowExplanation(false)
          }}
          steps={explanation.steps.map(step => ({
            body: <Formula text={step.text} />,
            detail: step.math ? <Formula text={step.math} /> : undefined,
            visual: <Graph scene={step.scene} />,
          }))}
        />
      )}
      <WalkthroughDialog spec={walkthrough} open={showWalkthrough} autoPlay={false} onLaunchRescue={onRescue}
        onClose={() => {
          setShowWalkthrough(false)
          if (page.kind === 'worked') onChange({ walkthroughSeen: true })
        }} />
    </div>
  )
}

function correctChoices(page: GeoLessonPage) {
  if (page.kind === 'multi-choice') return page.correctIds
  if (page.kind === 'choice' || page.kind === 'read-plan') return [page.correctId]
  return []
}

function WorkedCheck({ choice }: { choice: NonNullable<WorkedPage['checkChoice']> }) {
  const [selected, set] = useState('')
  return <ChoiceGroup options={choice.options.map(option => ({ id: option.id, label: <Formula text={option.label} /> }))}
    selected={selected ? [selected] : []} correctIds={[choice.correctId]}
    evaluation={selected ? selected === choice.correctId ? 'correct' : 'incorrect-retry' : 'idle'}
    onToggle={set} active={false} />
}
