import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CheckBar,
  ChoiceGroup,
  CompletionCard,
  LessonHeader,
  LessonShell,
  Toggle,
  WorkedSteps,
} from '@syntax/ui'
import type { NativeData, NativeExtension, NativeExtensionContext } from './syntax-api'

const BIT_VALUES = [8, 4, 2, 1] as const

const BINARY_OPTIONS = [
  { id: 'a', label: '8', detail: '1000 in binary' },
  { id: 'b', label: '10', detail: '8 + 2 = 10' },
  { id: 'c', label: '12', detail: '1100 in binary' },
  { id: 'd', label: '15', detail: '1111 in binary' },
] as const

function createBinaryBasicsScreen(context: NativeExtensionContext) {
  return function BinaryBasicsScreen() {
    const [step, setStep] = useState(0)
    const [bits, setBits] = useState<[boolean, boolean, boolean, boolean]>([false, false, false, false])
    const [bitEval, setBitEval] = useState<'idle' | 'correct' | 'incorrect'>('idle')
    const [choiceSelected, setChoiceSelected] = useState<string[]>([])
    const [choiceEval, setChoiceEval] = useState<'idle' | 'correct' | 'incorrect'>('idle')
    const [completed, setCompleted] = useState(false)
    const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
    const [saveError, setSaveError] = useState<string>()

    useEffect(() => {
      let alive = true
      void context.loadData().then(raw => {
        if (!alive || context.signal.aborted) return
        if (raw && typeof raw === 'object' && !Array.isArray(raw) && raw.completed === true) {
          setCompleted(true)
          setSaveStatus('saved')
        }
      }).catch(() => undefined)
      return () => { alive = false }
    }, [])

    const decimalValue = bits.reduce((sum, on, idx) => sum + (on ? BIT_VALUES[idx] : 0), 0)
    const binaryText = bits.map(on => (on ? '1' : '0')).join('')

    async function completeCourse() {
      setStep(2)
      setSaveStatus('saving')
      setSaveError(undefined)
      context.playSound('complete')
      try {
        await context.saveData({ completed: true } as NativeData)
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

    if (step === 2) {
      return (
        <LessonShell>
          {saveStatus === 'error' && saveError && (
            <Card tone="secondary" role="alert" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <span>Could not save lesson progress: {saveError}</span>
              <Button variant="secondary" size="sm" onClick={() => void completeCourse()}>Retry save</Button>
            </Card>
          )}
          <CompletionCard
            title="Lesson Complete: Binary & Logic Basics"
            subtitle="You built a 4-bit binary number using place values and converted 1010 to decimal 10."
            stats={[
              { label: 'Subject', value: 'Computer Science' },
              { label: 'Progress', value: '1 / 1' },
              { label: 'Status', value: saveStatus === 'saved' ? 'Saved' : saveStatus === 'error' ? 'Save failed' : 'Saving...' },
            ]}
            primaryLabel="Review lesson"
            onPrimary={() => {
              setStep(0)
              setBits([false, false, false, false])
              setBitEval('idle')
              setChoiceSelected([])
              setChoiceEval('idle')
            }}
          />
        </LessonShell>
      )
    }

    return (
      <LessonShell
        header={
          <LessonHeader
            title="Binary & Logic Basics"
            subtitle="Computer Science · 4-bit place values"
            stepIndex={step}
            stepCount={2}
            rightSlot={completed ? <Badge tone="success">Completed</Badge> : undefined}
          />
        }
        footer={
          step === 0 ? (
            <CheckBar
              status={bitEval}
              feedback={
                bitEval === 'correct'
                  ? 'Correct! 0101 equals 4 + 1 = 5.'
                  : bitEval === 'incorrect'
                    ? `Current total is ${decimalValue} (${binaryText}). Aim for 5.`
                    : `Toggle the bits to make decimal 5 (currently ${decimalValue}).`
              }
              primaryLabel={bitEval === 'correct' ? 'Continue' : 'Check bits'}
              onPrimary={() => {
                if (bitEval === 'correct') {
                  context.playSound('click')
                  setStep(1)
                  return
                }
                if (decimalValue === 5) {
                  context.playSound('correct')
                  setBitEval('correct')
                } else {
                  context.playSound('incorrect')
                  setBitEval('incorrect')
                }
              }}
            />
          ) : (
            <CheckBar
              status={choiceEval}
              feedback={
                choiceEval === 'correct'
                  ? 'Correct! 1010 in binary is 8 + 0 + 2 + 0 = 10.'
                  : choiceEval === 'incorrect'
                    ? 'Add the place values where a 1 appears: 8 and 2.'
                    : 'Choose the decimal value of 1010.'
              }
              primaryLabel={
                choiceEval === 'correct'
                  ? 'Finish lesson'
                  : choiceEval === 'incorrect'
                    ? 'Try again'
                    : 'Check answer'
              }
              primaryDisabled={choiceEval === 'idle' && choiceSelected.length === 0}
              onPrimary={() => {
                if (choiceEval === 'correct') {
                  void completeCourse()
                  return
                }
                if (choiceEval === 'incorrect') {
                  setChoiceEval('idle')
                  setChoiceSelected([])
                  return
                }
                if (choiceSelected[0] === 'b') {
                  context.playSound('correct')
                  setChoiceEval('correct')
                } else {
                  context.playSound('incorrect')
                  setChoiceEval('incorrect')
                }
              }}
            />
          )
        }
      >
        {step === 0 ? (
          <Card style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <p style={{ fontSize: '16px', margin: 0 }}>
              Each bit represents a power of 2. Flip the switches below to build the decimal number <strong>5</strong>.
            </p>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              {BIT_VALUES.map((val, idx) => (
                <div
                  key={val}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    background: 'var(--secondary)',
                    minWidth: '88px',
                  }}
                >
                  <span style={{ fontSize: '12px', color: 'var(--muted)', fontWeight: 600 }}>Place {val}</span>
                  <Toggle
                    label={`Bit ${val}`}
                    checked={bits[idx]}
                    onChange={checked => {
                      setBitEval('idle')
                      setBits(prev => {
                        const next: [boolean, boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean, boolean]
                        next[idx] = checked
                        return next
                      })
                    }}
                  />
                  <strong style={{ fontFamily: 'var(--font-mono)' }}>{bits[idx] ? '1' : '0'}</strong>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Badge tone="neutral">Binary: {binaryText}</Badge>
              <Badge tone="accent">Decimal: {decimalValue}</Badge>
            </div>
          </Card>
        ) : (
          <>
            <WorkedSteps
              steps={[
                {
                  heading: 'Write the 4-bit place values',
                  summary: '8, 4, 2, 1',
                  body: <span>From left to right, a 4-bit binary number uses place values <strong>8, 4, 2, 1</strong>.</span>,
                },
                {
                  heading: 'Add only the active bits in 1010',
                  summary: '8 + 2 = 10',
                  body: <span>The 1s sit in the 8s place and the 2s place, giving <strong>8 + 2 = 10</strong>.</span>,
                },
              ]}
            />
            <Card style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <p style={{ fontSize: '17px', fontWeight: 600, margin: 0 }}>
                What decimal value does the binary number 1010 represent?
              </p>
              <ChoiceGroup
                label="Binary to decimal options"
                options={BINARY_OPTIONS}
                selected={choiceSelected}
                evaluation={choiceEval}
                correctIds={['b']}
                onToggle={id => setChoiceSelected([id])}
              />
            </Card>
          </>
        )}
      </LessonShell>
    )
  }
}

export const activate: NativeExtension['activate'] = context => {
  context.registerScreen({
    id: 'binary-lesson',
    title: 'Binary & Logic Basics',
    kind: 'course',
    subtitle: 'Computer Science · 4-bit binary numbers',
    component: createBinaryBasicsScreen(context),
  })
  context.registerCommand({
    id: 'open-binary-basics',
    title: 'Open Binary & Logic Basics',
    run: () => context.openScreen('binary-lesson'),
  })
}
