import { defineMod, type ModContext } from '@syntax/sdk'
import { GeometryCourse } from './mpm2d/GeometryCourse'
import './course.css'

const screen = {
  id: 'course',
  title: 'Analytic Geometry',
  kind: 'course' as const,
  summary: 'MPM2D Unit 2',
  component: GeometryCourse,
}

export default defineMod({
  activate(ctx: ModContext) {
    ctx.registerScreen(screen)
    ctx.registerCommand({ id: 'open', title: 'Open Analytic Geometry', run: () => ctx.openScreen(screen.id) })
  },
})
