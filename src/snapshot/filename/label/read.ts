const FILENAME =
  /^\d{4}-(?<month>\d{2})-(?<day>\d{2})T(?<hour>\d{2})-(?<minute>\d{2}).*$/v

export function readSnapshotFilenameLabel(filename: string): string {
  return filename.replace(FILENAME, '$<month>/$<day> $<hour>:$<minute>')
}
