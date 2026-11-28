import type { NativeExtension } from './syntax-api'

const THEME_CSS = `
:root {
  --surface: #faf6ee;
  --secondary: #f1eadc;
  --accent-blue: #9a3412;
}
:root[data-theme='dark'] {
  --surface: #1b1917;
  --secondary: #26221e;
  --accent-blue: #fb923c;
}
:root[data-warm-paper-accent='high'] {
  --border: color-mix(in srgb, #9a3412 28%, transparent);
}
`

export const activate: NativeExtension['activate'] = context => {
  context.registerStyles({
    id: 'warm-paper',
    scope: 'global',
    css: THEME_CSS,
  })

  let highContrast = false
  context.registerCommand({
    id: 'toggle-paper-contrast',
    title: 'Warm Paper: Toggle Accent Border',
    run: () => {
      highContrast = !highContrast
      if (typeof document !== 'undefined') {
        if (highContrast) document.documentElement.dataset.warmPaperAccent = 'high'
        else delete document.documentElement.dataset.warmPaperAccent
      }
    },
  })

  context.onDispose(() => {
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.warmPaperAccent
    }
  })
}
