export const expectedPerDay = 240;
export const cadence = 360_000;

export function decode(payload) {
  if (payload?.metadata?.id !== '9410230' || payload.timezone !== 'UTC' ||
      payload.recordUnit !== '°C' || !Array.isArray(payload.sources) || !Array.isArray(payload.rows)) {
    throw new Error('Archive ou unités non reconnues.');
  }
  const sources = new Map(payload.sources);
  if (!sources.size || sources.size !== payload.sources.length) throw new Error('Dates sources manquantes ou en double.');
  for (const [day, source] of sources) {
    const url = new URL(source);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || url.origin !== 'https://api.tidesandcurrents.noaa.gov' ||
        url.pathname !== '/api/prod/datagetter' || url.searchParams.get('station') !== payload.metadata.id ||
        url.searchParams.get('product') !== 'water_temperature' || url.searchParams.get('units') !== 'metric' ||
        url.searchParams.get('time_zone') !== 'gmt' ||
        ['begin_date', 'end_date'].some(key => url.searchParams.get(key) !== day.replaceAll('-', ''))) {
      throw new Error('Provenance NOAA incohérente.');
    }
  }
  const byDay = new Map([...sources.keys()].map(day => [day, []]));
  const seen = new Set();
  for (const [time, raw, flags] of payload.rows) {
    if (typeof time !== 'string' || !/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(time) ||
        typeof raw !== 'string' || typeof flags !== 'string' || !/^[01],[01],[01]$/.test(flags)) {
      throw new Error('Format d’une ligne non reconnu.');
    }
    const day = time.slice(0, 10);
    const epoch = Date.parse(time.replace(' ', 'T') + ':00Z');
    if (!byDay.has(day) || !Number.isFinite(epoch) || epoch % cadence !== 0 ||
        new Date(epoch).toISOString().slice(0, 16).replace('T', ' ') !== time || seen.has(epoch)) {
      throw new Error('Horodatage hors archive, hors cadence ou répété.');
    }
    seen.add(epoch);
    const value = /^-?\d+(?:\.\d+)?$/.test(raw) && Number.isFinite(Number(raw)) ? Number(raw) : null;
    byDay.get(day).push({ time, epoch, value, flags, plotted: value !== null && flags === '0,0,0' });
  }
  for (const rows of byDay.values()) rows.sort((a, b) => a.epoch - b.epoch);
  return { sources, byDay };
}

export function summarize(rows) {
  const values = rows.filter(row => row.plotted).map(row => row.value);
  return { count: values.length,
    omitted: rows.length - values.length, missing: expectedPerDay - rows.length,
    min: values.length ? Math.min(...values) : null, max: values.length ? Math.max(...values) : null };
}

export function segments(rows) {
  const groups = [];
  let previous = null;
  let points = [];
  for (const row of rows) {
    if (!row.plotted || (previous !== null && row.epoch - previous !== cadence)) {
      if (points.length) groups.push(points);
      points = [];
    }
    if (row.plotted) points.push(row);
    previous = row.epoch;
  }
  if (points.length) groups.push(points);
  return groups;
}

export function toCsv(rows, station) {
  const cell = value => '"' + String(value).replaceAll('"', '""') + '"';
  return ['station_id,time_utc,temperature_c,noaa_flags',
    ...rows.map(row => [station, row.time.replace(' ', 'T') + ':00Z', row.value ?? '', row.flags].map(cell).join(',')),
    ''].join('\r\n');
}
