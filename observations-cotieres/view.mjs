import { decode, expectedPerDay, segments, summarize, toCsv } from './series.mjs';

const $ = id => document.getElementById(id);
const fmt = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
function svg(name, attributes, value) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [key, val] of Object.entries(attributes)) element.setAttribute(key, val);
  if (value !== undefined) element.textContent = value;
  return element;
}

const select = $('day');
let csvUrl;
fetch('./noaa.json').then(response => {
  if (!response.ok) throw new Error('Archive inaccessible.');
  return response.json();
}).then(payload => {
  const { sources, byDay } = decode(payload);
  const values = [...byDay.values()].flat().filter(row => row.plotted).map(row => row.value);
  const low = values.length ? Math.floor(Math.min(...values)) : 0;
  const high = values.length ? Math.max(low + 1, Math.ceil(Math.max(...values))) : 1;
  const minX = 56, maxX = 615, minY = 18, maxY = 182;
  const y = value => maxY - (value - low) / (high - low) * (maxY - minY);
  $('grid').replaceChildren(
    ...[low, (low + high) / 2, high].flatMap(value => [
      svg('line', { x1:minX, x2:maxX, y1:y(value), y2:y(value), stroke:'currentColor', opacity:.35 }),
      svg('text', { x:minX - 7, y:y(value) + 4, 'text-anchor':'end', fill:'currentColor', 'font-size':14 }, fmt.format(value))
    ]),
    ...[0,6,12,18,24].map(hour => svg('text', { x:minX+(maxX-minX)*hour/24,y:206,'text-anchor':'middle',fill:'currentColor','font-size':14 }, hour + ' h'))
  );
  for (const day of [...byDay.keys()].sort()) {
    const option = document.createElement('option');
    option.value = day;
    option.textContent = day.split('-').reverse().join('/');
    select.append(option);
  }
  function render() {
    const day = select.value;
    const rows = byDay.get(day);
    const summary = summarize(rows);
    const start = Date.parse(day + 'T00:00:00Z');
    const x = row => minX + (row.epoch - start) / 86_400_000 * (maxX - minX);
    $('series').replaceChildren(...segments(rows).map(group => group.length === 1 ?
      svg('circle',{ cx:x(group[0]),cy:y(group[0].value),r:3,class:'sample' }) :
      svg('polyline',{ points:group.map(row => x(row)+','+y(row.value)).join(' '),class:'series' })));
    const range = summary.count ? ' ; de ' + fmt.format(summary.min) + ' à ' + fmt.format(summary.max) + ' °C.' : ' ; aucune plage calculable.';
    $('status').textContent = summary.count + ' mesures tracées sur ' + expectedPerDay +
      ' attendues, ' + summary.missing + ' absentes, ' + summary.omitted + ' écartées du graphique' + range;
    $('rows').replaceChildren(...rows.map(row => {
      const tr = document.createElement('tr');
      for (const value of [row.time.slice(11),row.value === null ? 'Indisponible' : fmt.format(row.value),row.flags]) {
        const td = document.createElement('td');
        td.textContent = value;
        tr.append(td);
      }
      return tr;
    }));
    $('source').href = sources.get(day);
    $('source').hidden = false;
    if (csvUrl) URL.revokeObjectURL(csvUrl);
    csvUrl = URL.createObjectURL(new Blob([toCsv(rows, payload.metadata.id)], {type:'text/csv;charset=utf-8'}));
    $('export').href = csvUrl;
    $('export').download = 'noaa-' + payload.metadata.id + '-' + day + '.csv';
    $('export').hidden = rows.length === 0;
    $('observation').hidden = false;
  }
  select.disabled = false;
  select.addEventListener('change', render);
  render();
}).catch(() => {
  $('status').textContent = 'Le relevé n’a pas pu être chargé ou vérifié. Réessaie ou ouvre l’archive JSON ; aucune valeur n’est inventée.';
  $('observation').hidden = true;
  $('source').hidden = true;
  $('export').hidden = true;
  select.disabled = true;
});
