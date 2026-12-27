/**
 * CSV export utility for AgroGuide recommendation history.
 */

function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildHistoryCsv(records) {
  const headers = [
    'Date & Time',
    'Soil Type',
    'Season',
    'Rainfall Category',
    'Rainfall (mm)',
    'Water Availability',
    'Eligible Crops Count',
    'Rank 1 Crop',
    'Rank 1 Score (/100)',
    'Rank 2 Crop',
    'Rank 2 Score (/100)',
    'Rank 3 Crop',
    'Rank 3 Score (/100)',
  ];

  const rows = records.map((entry) => {
    const formattedDate = new Date(entry.timestamp).toLocaleString('en-IN');
    const r1 = entry.recommendations[0];
    const r2 = entry.recommendations[1];
    const r3 = entry.recommendations[2];

    return [
      formattedDate,
      entry.soilType,
      entry.season,
      entry.rainfall,
      entry.rainfallMm ?? '',
      entry.waterAvailability,
      entry.eligibleCount ?? entry.recommendations.length,
      r1 ? r1.cropName : 'None',
      r1 ? r1.score : '',
      r2 ? r2.cropName : '',
      r2 ? r2.score : '',
      r3 ? r3.cropName : '',
      r3 ? r3.score : '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
}

export function downloadHistoryCsv(records) {
  const csvContent = buildHistoryCsv(records);
  // Add UTF-8 BOM for clean Excel compatibility on Windows and macOS
  const blob = new Blob(['\uFEFF' + csvContent], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `agroguide-history-${dateTag}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
