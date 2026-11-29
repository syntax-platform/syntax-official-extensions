import type { UserConfig } from 'vite'
import { syntaxMod } from '@syntax/vite-plugin'

export default {
  publicDir: '../video-walkthroughs/assets',
  plugins: [syntaxMod()],
} satisfies UserConfig
