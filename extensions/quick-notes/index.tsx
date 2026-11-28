import { useCallback, useEffect, useRef, useState } from 'react'
import type { NativeData, NativeExtension, NativeExtensionContext } from './syntax-api'

interface SavedNotes {
  text: string
  updatedAt?: string
}

type NotePhase = 'loading' | 'load-error' | 'ready' | 'saving' | 'saved' | 'save-error'

function readSavedText(raw: NativeData | undefined): { text: string; updatedAt?: string } {
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && typeof raw.text === 'string') {
    return {
      text: raw.text,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : undefined,
    }
  }
  return { text: '' }
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function createQuickNotesScreen(context: NativeExtensionContext) {
  return function QuickNotesScreen() {
    const [text, setText] = useState('')
    const [phase, setPhase] = useState<NotePhase>('loading')
    const [errorMessage, setErrorMessage] = useState<string>()
    const [updatedAt, setUpdatedAt] = useState<string>()
    const timerRef = useRef<number | undefined>()
    const dirtyRef = useRef(false)
    const latestTextRef = useRef('')
    const seqRef = useRef(0)

    const loadNotes = useCallback(async () => {
      if (context.signal.aborted) return
      setPhase('loading')
      setErrorMessage(undefined)
      try {
        const raw = await context.loadData()
        if (context.signal.aborted) return
        const loaded = readSavedText(raw)
        latestTextRef.current = loaded.text
        dirtyRef.current = false
        setText(loaded.text)
        setUpdatedAt(loaded.updatedAt)
        setPhase(loaded.updatedAt ? 'saved' : 'ready')
      } catch (error) {
        if (context.signal.aborted) return
        setErrorMessage(formatError(error))
        setPhase('load-error')
      }
    }, [])

    const persist = useCallback(async (nextText: string) => {
      if (context.signal.aborted) return
      const seq = ++seqRef.current
      setPhase('saving')
      setErrorMessage(undefined)
      const now = new Date().toISOString()
      const payload: SavedNotes = { text: nextText, updatedAt: now }
      try {
        await context.saveData(payload as unknown as NativeData)
        if (seq !== seqRef.current || nextText !== latestTextRef.current || context.signal.aborted) return
        dirtyRef.current = false
        setUpdatedAt(now)
        setPhase('saved')
      } catch (error) {
        if (seq !== seqRef.current || context.signal.aborted) return
        setErrorMessage(formatError(error))
        setPhase('save-error')
      }
    }, [])

    const flushPending = useCallback(() => {
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current)
        timerRef.current = undefined
      }
      if (dirtyRef.current && !context.signal.aborted) {
        void persist(latestTextRef.current)
      }
    }, [persist])

    useEffect(() => {
      void loadNotes()
      const onVisibilityChange = () => {
        if (document.visibilityState === 'hidden') flushPending()
      }
      window.addEventListener('pagehide', flushPending)
      document.addEventListener('visibilitychange', onVisibilityChange)
      return () => {
        window.removeEventListener('pagehide', flushPending)
        document.removeEventListener('visibilitychange', onVisibilityChange)
        if (timerRef.current !== undefined) {
          window.clearTimeout(timerRef.current)
          timerRef.current = undefined
        }
        if (dirtyRef.current && !context.signal.aborted) {
          void context.saveData({
            text: latestTextRef.current,
            updatedAt: new Date().toISOString(),
          }).catch(() => undefined)
        }
      }
    }, [loadNotes, flushPending])

    function handleChange(nextText: string) {
      seqRef.current += 1
      setText(nextText)
      latestTextRef.current = nextText
      dirtyRef.current = true
      setPhase('saving')
      setErrorMessage(undefined)
      if (timerRef.current !== undefined) {
        window.clearTimeout(timerRef.current)
      }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = undefined
        void persist(latestTextRef.current)
      }, 250)
    }

    const statusLabel = phase === 'loading'
      ? 'Loading notes...'
      : phase === 'load-error'
        ? 'Could not load'
        : phase === 'saving'
          ? 'Saving...'
          : phase === 'saved'
            ? 'Saved'
            : phase === 'save-error'
              ? 'Save failed'
              : 'Ready'

    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0
    const isError = phase === 'load-error' || phase === 'save-error'

    return (
      <section
        aria-label="Quick Notes"
        style={{
          maxWidth: '760px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '-0.02em', margin: 0 }}>
              Quick Notes
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
              Plain-text scratchpad stored locally on this device.
            </p>
          </div>
          <div
            role="status"
            aria-live="polite"
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: isError ? 'color-mix(in srgb, #ef4444 75%, var(--text))' : 'var(--muted)',
            }}
          >
            {statusLabel}
            {updatedAt && phase === 'saved' ? ` · ${wordCount} ${wordCount === 1 ? 'word' : 'words'}` : ''}
          </div>
        </header>

        {phase === 'load-error' && errorMessage && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              padding: '12px 14px',
              borderRadius: '12px',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              background: 'rgba(239, 68, 68, 0.1)',
              fontSize: '13.5px',
            }}
          >
            <span>Could not load your saved notes: {errorMessage}</span>
            <button
              type="button"
              className="sx-btn-secondary sx-btn-sm"
              onClick={() => void loadNotes()}
            >
              Retry load
            </button>
          </div>
        )}

        {phase === 'save-error' && errorMessage && (
          <div
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              flexWrap: 'wrap',
              padding: '12px 14px',
              borderRadius: '12px',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              background: 'rgba(239, 68, 68, 0.1)',
              fontSize: '13.5px',
            }}
          >
            <span>Could not save your notes: {errorMessage}</span>
            <button
              type="button"
              className="sx-btn-secondary sx-btn-sm"
              onClick={() => void persist(latestTextRef.current)}
            >
              Retry save
            </button>
          </div>
        )}

        <textarea
          aria-label="Quick Notes scratchpad"
          placeholder="Write your notes here..."
          value={text}
          disabled={phase === 'loading' || phase === 'load-error'}
          onChange={event => handleChange(event.target.value)}
          onBlur={flushPending}
          rows={14}
          style={{
            width: '100%',
            minHeight: '320px',
            padding: '16px 18px',
            borderRadius: '14px',
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontFamily: 'var(--font-sans)',
            fontSize: '15px',
            lineHeight: 1.6,
            resize: 'vertical',
            outlineOffset: '2px',
          }}
        />
      </section>
    )
  }
}

export const activate: NativeExtension['activate'] = context => {
  context.registerScreen({
    id: 'notes',
    title: 'Quick Notes',
    component: createQuickNotesScreen(context),
  })
  context.registerCommand({
    id: 'open-notes',
    title: 'Open Quick Notes',
    run: () => context.openScreen('notes'),
  })
}
