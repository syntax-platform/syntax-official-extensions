import { Badge, Button, Card } from '@syntax/ui'
import type { NativeExtension } from './syntax-api'

const FORMULAS = [
  { name: 'Slope between two points', expr: 'm = (y2 - y1) / (x2 - x1)', note: 'Rise over run' },
  { name: 'Perpendicular slope', expr: 'm_perp = -1 / m', note: 'Flip the fraction and switch the sign' },
  { name: 'Slope-intercept form', expr: 'y = m x + b', note: 'Slope m, y-intercept (0, b)' },
  { name: 'Midpoint', expr: 'M = ((x1 + x2) / 2, (y1 + y2) / 2)', note: 'Average x and average y' },
  { name: 'Distance (length)', expr: 'd = sqrt((x2 - x1)^2 + (y2 - y1)^2)', note: 'Pythagorean theorem on the grid' },
] as const

function FormulaReferencePanel({ onClose }: { courseId?: string; onClose?: () => void }) {
  return (
    <Card
      tone="secondary"
      data-course-tool-panel="syntax.formula-playbook"
      style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Badge tone="accent">Optional Tool</Badge>
          <strong>Formula Playbook (MPM2D)</strong>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close formulas
          </Button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
        {FORMULAS.map(item => (
          <Card key={item.name} padding="sm">
            <div style={{ fontSize: '12.5px', color: 'var(--muted)', fontWeight: 600 }}>{item.name}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, marginTop: '4px' }}>
              {item.expr}
            </div>
            <div style={{ fontSize: '12.5px', color: 'var(--muted)', marginTop: '3px' }}>{item.note}</div>
          </Card>
        ))}
      </div>
    </Card>
  )
}

function StandaloneFormulaScreen() {
  return (
    <section aria-label="Formula Playbook" style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>Formula Playbook</h1>
        <p style={{ color: 'var(--muted)', fontSize: '14px', marginTop: '4px' }}>
          Standalone quick reference sheet that also adds a Formulas button inside MPM2D Analytic Geometry lessons.
        </p>
      </div>
      <FormulaReferencePanel />
    </section>
  )
}

export const activate: NativeExtension['activate'] = context => {
  context.registerScreen({
    id: 'playbook',
    title: 'Formula Playbook',
    kind: 'tool',
    subtitle: 'Quick reference for slopes, midpoints, and distances',
    component: StandaloneFormulaScreen,
  })
  context.registerCommand({
    id: 'open-playbook',
    title: 'Open Formula Playbook',
    run: () => context.openScreen('playbook'),
  })
  context.registerCourseTool({
    id: 'mpm2d-formulas',
    title: 'Formula Playbook',
    buttonLabel: 'Formulas',
    targetCourses: ['syntax.mpm2d-analytic-geometry'],
    component: FormulaReferencePanel,
  })
}
