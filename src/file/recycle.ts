import { runProcess } from '../process/run.ts'

export async function recycleFile(path: string): Promise<undefined> {
  const quoted = `'${path.replaceAll("'", "''")}'`
  await runProcess({
    argument: [
      '-NoProfile',
      '-Command',
      'Add-Type -AssemblyName Microsoft.VisualBasic; ' +
        '[Microsoft.VisualBasic.FileIO.FileSystem]::DeleteFile(' +
        `${quoted}, 'OnlyErrorDialogs', 'SendToRecycleBin')`,
    ],
    command: 'powershell.exe',
  })
}
