import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { DrawWorkspace, SplitPane, useDrawEngine, type DrawDocument } from '@syntax/draw'
import { useSyntaxTheme, type ModContext } from '@syntax/sdk'

function DrawingSurface({ ctx, documentKey, initial }: {
  ctx: ModContext
  documentKey: string
  initial?: DrawDocument
}) {
  const theme = useSyntaxTheme()
  const options = useMemo(() => ({
    defaultValue: initial,
    onChange: (document: DrawDocument) => {
      void ctx.storage.set(document, documentKey).catch(() => ctx.toast.error('Drawing could not be saved.'))
    },
  }), [ctx, documentKey, initial])
  const { engine } = useDrawEngine(options)
  return <DrawWorkspace engine={engine} theme={theme} background="grid" />
}

export default function ScratchWorkspace({ ctx, documentKey, lesson, onClose }: {
  ctx: ModContext
  documentKey: string
  lesson: ReactNode
  onClose: () => void
}) {
  const theme = useSyntaxTheme()
  const [data, setData] = useState<{ document?: DrawDocument }>()
  useEffect(() => {
    let active = true
    void ctx.storage.get<DrawDocument>(documentKey).then(
      document => { if (active) setData({ document }) },
      () => { if (active) setData({}) },
    )
    return () => { active = false }
  }, [ctx, documentKey])
  return (
    <SplitPane
      theme={theme}
      open
      onOpenChange={open => { if (!open) onClose() }}
      style={{ height: 'min(80dvh, 48rem)', minHeight: '26rem' }}
      primary={<div className="ag-scratch-scroll">{lesson}</div>}
      secondary={data ? <DrawingSurface key={documentKey} ctx={ctx} documentKey={documentKey} initial={data.document} /> : <p>Loading drawing…</p>}
    />
  )
}
