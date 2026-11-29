import type { ModContext } from '@syntax/sdk'
import type { WalkthroughMediaSource, WalkthroughSpec } from '@syntax/ui'
import { BrilliantGraph, MathText } from '@syntax/ui/math'
import type { GeoLessonPage } from '../pageTypes'
import { getWalkthroughForPage } from './walkthroughData'
import type { WalkthroughLensAsset } from './videoTypes'

function mediaAt(ctx: ModContext, source: WalkthroughLensAsset): WalkthroughMediaSource {
  const url = (path?: string) => path && ctx.assetUrl(path.replace(/^\/assets\//, ''))
  return {
    light: url(source.light), dark: url(source.dark), captionsVtt: url(source.captions),
    companionTrack: url(source.sema),
  }
}

export function lessonWalkthrough(ctx: ModContext, lessonId: string, page: GeoLessonPage): WalkthroughSpec {
  const original = getWalkthroughForPage(lessonId, page)
  return {
    id: original.pageId,
    title: original.title,
    rescue: {
      id: original.rescueLessonId,
      title: 'Review the prerequisite',
      message: original.rescueMessage,
      ctaLabel: 'Open refresher',
    },
    lenses: original.lenses.map(lens => ({
      id: lens.id,
      label: lens.label,
      video: lens.asset ? mediaAt(ctx, lens.asset) : undefined,
      steps: lens.beats.map(beat => ({
        id: beat.id,
        label: original.steps[beat.stepIndex]?.label ?? beat.title,
        title: beat.title,
        caption: beat.caption,
        chapter: lens.asset?.chapters.find(chapter => chapter.beatId === beat.id),
        fallbackVisual: beat.scene ? <BrilliantGraph scene={beat.scene} /> : undefined,
        fallbackLines: beat.mathLines?.map((line, i) => <MathText key={i} text={line} stackedFractions />),
      })),
    })),
  }
}
