export type ExportFormat = 'csv' | 'tsv' | 'xlsx'

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

function escapeCsvCell(value: unknown, delimiter: string) {
  const v = value === null || typeof value === 'undefined' ? '' : String(value)
  // For TSV, keep it simple and just replace tabs/newlines.
  if (delimiter === '\t') {
    return v.replace(/\t/g, ' ').replace(/\r?\n/g, ' ')
  }
  const needsQuote = v.includes('"') || v.includes(',') || v.includes('\n') || v.includes('\r')
  const escaped = v.replace(/"/g, '""')
  return needsQuote ? `"${escaped}"` : escaped
}

export function exportDelimited(
  format: 'csv' | 'tsv',
  filenameBase: string,
  headers: string[],
  rows: Array<Array<unknown>>
) {
  const delimiter = format === 'tsv' ? '\t' : ','
  const content = [
    headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter),
    ...rows.map((r) => r.map((cell) => escapeCsvCell(cell, delimiter)).join(delimiter)),
  ].join('\n')

  const mime = format === 'tsv' ? 'text/tab-separated-values;charset=utf-8' : 'text/csv;charset=utf-8'
  downloadBlob(new Blob([content], { type: mime }), `${filenameBase}.${format}`)
}

export async function exportXlsx(filenameBase: string, headers: string[], rows: Array<Array<unknown>>) {
  const XLSX = await import('xlsx')
  const data = [headers, ...rows]
  const ws = XLSX.utils.aoa_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Data')
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  downloadBlob(
    new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }),
    `${filenameBase}.xlsx`
  )
}
