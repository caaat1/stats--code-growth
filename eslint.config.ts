import type { Linter } from 'eslint'
import {
  type Project,
  buildLayerList,
  buildProject,
  pluginNNamespace,
} from '@fibber/eslint-config-taut'
import { buildPaletteDecision } from '@fibber/hwb-workbench/taut'

import packageJson from './package.json' with { type: 'json' }

const taut: Project = buildProject({
  decision: [...buildPaletteDecision()],
  layer: buildLayerList({ engines: packageJson.engines.node }),
})

const config: Linter.Config[] = [
  {
    ignores: [
      'dist/',
      'stats/general/data/',
      'stats/general/graph/',
      'stats/general/latest.md',
    ],
  },
  ...taut.config,
  {
    files: ['src/page/graph/**/*.ts'],
    languageOptions: { globals: { document: 'readonly' } },
    name: 'codebase-growth/page',
  },
  {
    name: 'codebase-growth/bin',
    settings: {
      [pluginNNamespace]: {
        convertPath: [
          {
            exclude: ['src/**/*.test.ts', 'src/page/graph/**'],
            include: ['src/**/*.ts'],
            replace: [String.raw`^src/(.+)\.ts$`, 'dist/$1.js'],
          },
        ],
      },
    },
  },
]

export { taut }
export default config
