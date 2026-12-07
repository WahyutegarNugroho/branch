/** Neutralize CSV formula prefixes (=, +, -, @, tab, CR, including after line breaks) and quote-escape values safely. */
export function escapeCsvCell(value: string | undefined): string {
  let raw = value ?? ''
  // Neutralize any formula prefix at start of cell or immediately after an embedded line break
  raw = raw.replace(/(\r?\n)([\t\r ]*[=+\-@])/g, "$1'$2")
  if (/^[\t\r\n ]*[=+\-@]/.test(raw) || raw.startsWith('\t') || raw.startsWith('\r')) {
    raw = `'${raw}`
  }
  return `"${raw.replace(/"/g, '""')}"`
}

export function exportAnalyticsToCsv(rawRecords: Array<Record<string, string>>): boolean {
  if (!rawRecords || rawRecords.length === 0) return false

  const headers = [
    'ID',
    'Date/Time',
    'Type',
    'Link Title',
    'Link URL',
    'Device',
    'Referrer',
    'Country',
    'City',
    'UTM Source',
    'UTM Medium',
    'UTM Campaign',
  ]

  const csvRows = [
    headers.join(','),
    ...rawRecords.map((row) =>
      [
        escapeCsvCell(row.id),
        escapeCsvCell(row.created_at),
        escapeCsvCell(row.type),
        escapeCsvCell(row.link_title),
        escapeCsvCell(row.link_url),
        escapeCsvCell(row.device),
        escapeCsvCell(row.referrer),
        escapeCsvCell(row.country),
        escapeCsvCell(row.city),
        escapeCsvCell(row.utm_source),
        escapeCsvCell(row.utm_medium),
        escapeCsvCell(row.utm_campaign),
      ].join(',')
    ),
  ]

  const csvContent = '\uFEFF' + csvRows.join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.setAttribute('href', url)
  link.setAttribute('download', `branch_bio_analytics_${new Date().toISOString().split('T')[0]}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
  return true
}
