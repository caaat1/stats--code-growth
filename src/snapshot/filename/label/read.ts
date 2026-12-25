const FILENAME =
  /^\d{4}-(?<month>\d{2})-(?<day>\d{2})T(?<hour>\d{2})-(?<minute>\d{2}).*$/v

export function readSnapshotFilenameLabel(
  filename: string,
  isYearShown = false
): string {
  const label = filename.replace(FILENAME, '$<month>/$<day> $<hour>:$<minute>')
  if (isYearShown) {
    return `${filename.split('-', 1).at(0) ?? ''}/${label}`
  }
  return label
}
