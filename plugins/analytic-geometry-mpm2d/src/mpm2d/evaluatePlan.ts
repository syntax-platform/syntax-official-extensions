import type { PlanOrderPage } from './pageTypes'

export function evaluatePlanOrder(page: PlanOrderPage, chosen: string[]): { ok: boolean; feedback: string } {
  const match = page.validPlans.find(
    vp => vp.steps.length === chosen.length && vp.steps.every((id, i) => id === chosen[i]),
  )
  if (match) {
    const alts = page.validPlans.filter(vp => vp !== match)
    const suffix = alts.length > 0 ? ` (Also valid: ${alts.map(a => a.name).join(', ')}.)` : ''
    return { ok: true, feedback: `${match.name}: ${match.explanation}${suffix}` }
  }

  for (const rule of page.orderFeedback ?? []) {
    const iBefore = chosen.indexOf(rule.before)
    const iAfter = chosen.indexOf(rule.after)
    if (iBefore >= 0 && iAfter >= 0 && iBefore > iAfter) {
      return { ok: false, feedback: rule.message }
    }
  }

  let best = page.validPlans[0]
  let bestOverlap = -1
  for (const vp of page.validPlans) {
    const overlap = vp.steps.filter(s => chosen.includes(s)).length
    if (overlap > bestOverlap) {
      bestOverlap = overlap
      best = vp
    }
  }

  const extra = chosen.filter(id => !best.steps.includes(id))
  const missing = best.steps.filter(id => !chosen.includes(id))

  if (missing.length > 0) {
    const custom = page.missingFeedback?.find(m => missing.includes(m.missingId))
    if (custom) return { ok: false, feedback: custom.message }
  }
  if (extra.length > 0 && missing.length === 0) {
    const label = page.pool.find(b => b.id === extra[0])?.text ?? ''
    return { ok: false, feedback: `Extra step not needed here: “${label}”.` }
  }
  if (missing.length === 0 && extra.length === 0) {
    return { ok: false, feedback: 'Right steps, wrong order. Check which value you must find first.' }
  }
  return {
    ok: false,
    feedback: `Check what the question asks for at the end and work backwards (${best.steps.length} steps needed).`,
  }
}
