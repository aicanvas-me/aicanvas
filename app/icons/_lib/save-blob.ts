export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  // Revoked late: an immediate revoke can cancel the download in Safari and Firefox.
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
