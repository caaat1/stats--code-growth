#!/usr/bin/env node

import { runCli } from './cli/run.ts'

const ARGV_SCRIPT_OFFSET = 2

process.exitCode = await runCli(
  process.argv.slice(ARGV_SCRIPT_OFFSET),
  process.cwd(),
  {
    line: (text) => {
      process.stdout.write(`${text}\n`)
    },
    problem: (text) => {
      process.stderr.write(`${text}\n`)
    },
  }
)
