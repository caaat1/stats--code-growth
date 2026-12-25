import nodePath from 'node:path'

import { findConfigSchema } from '../../config/schema/find.ts'
import { createConfigSuggestion } from '../../config/suggestion/create.ts'
import type { ConfigSuggestion } from '../../config/suggestion.ts'
import { isFileExisting } from '../../file/existing/is.ts'
import { readGitFileList } from '../../git/file/list/read.ts'
import { message } from '../../message.ts'
import { findProjectRootDirectory } from '../../project/root/directory/find.ts'
import { statsDirectoryDefault } from '../directory/default.ts'
import { writeStatsFile } from '../file/write.ts'
import type { StatsInit } from '../init.ts'
import { createStatsPath } from '../path/create.ts'
import type { StatsPath } from '../path.ts'

const JSON_INDENT = 2

async function suggest(
  rootDirectory: string,
  statsDirectory: string
): Promise<ConfigSuggestion> {
  const file = await readGitFileList(rootDirectory)
  const generated = nodePath
    .relative(rootDirectory, statsDirectory)
    .replaceAll('\\', '/')
  return createConfigSuggestion(
    file.filter((each) => !each.startsWith(`${generated}/`))
  )
}

async function writeConfig(
  rootDirectory: string,
  path: StatsPath,
  { include, test }: ConfigSuggestion
): Promise<undefined> {
  const $schema = await findConfigSchema(rootDirectory, path.directory)
  const config = {
    ...($schema !== undefined && { $schema }),
    include: include.map((each) => each.path),
    project: nodePath.basename(rootDirectory),
    test,
  }
  await writeStatsFile(
    rootDirectory,
    path.config,
    `${JSON.stringify(config, undefined, JSON_INDENT)}\n`
  )
}

export async function runStatsInit(
  cwd: string,
  directory: string = statsDirectoryDefault
): Promise<StatsInit> {
  const rootDirectory = await findProjectRootDirectory(cwd)
  const path = createStatsPath(nodePath.resolve(rootDirectory, directory))
  if (await isFileExisting(path.config)) {
    throw new Error(message.problem.configExisting(path.config))
  }
  const suggestion = await suggest(rootDirectory, path.directory)
  if (suggestion.include.length === 0) {
    throw new Error(message.problem.suggestionEmpty(rootDirectory, path.config))
  }
  await writeConfig(rootDirectory, path, suggestion)
  return { config: path.config, suggestion }
}
