/* eslint-disable-next-line import-x/no-extraneous-dependencies --
   types only, gone after the build: the page loads the library
   itself from its CDN (user, 2026-12-25) */
import type { Chart } from 'chart.js'

export type PageGraphLibrary = typeof Chart<'line', (number | undefined)[]>
