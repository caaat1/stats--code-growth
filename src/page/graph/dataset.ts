import type { PageGraphLibrary } from './library.ts'

export type PageGraphDataset =
  InstanceType<PageGraphLibrary>['data']['datasets'][number]
