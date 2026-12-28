// Turns { columns, rows } into spreadsheet text.
globalThis.Csv = (() => {
  const NUMBER = /^[+-]?[\d.,\s]*\d%?$/;

  // Text from a web page that starts with = + - @ would run as a formula in
  // Excel, so it gets a leading apostrophe. Real numbers are left alone.
  const safe = (v) => {
    const s = String(v ?? '');
    return /^[=+\-@\t\r]/.test(s) && !NUMBER.test(s) ? `'${s}` : s;
  };

  const quote = (v) => {
    const s = safe(v);
    return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  // The byte order mark makes Excel read accents and currency signs correctly.
  const toCsv = ({ columns, rows }) =>
    '\uFEFF' + [columns, ...rows].map((r) => r.map(quote).join(',')).join('\r\n') + '\r\n';

  const toTsv = ({ columns, rows }) =>
    [columns, ...rows].map((r) => r.map((v) => safe(v).replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');

  const pick = ({ columns, rows }, keep) => ({
    columns: columns.filter((_, i) => keep[i]),
    rows: rows.map((r) => r.filter((_, i) => keep[i])),
  });

  const fileName = (title) =>
    (title || 'export')
      .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 60)
      .replace(/[. ]+$/, '') || 'export';

  return { toCsv, toTsv, pick, fileName };
})();
