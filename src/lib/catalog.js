import fs from 'node:fs';

const CSV_URL = process.env.CATALOG_CSV_URL || 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQScqsBrtgH-6d4k79fBHW7VypD0YdfSDweP5pvh8hQhQQs_RcohtSmwdlxkWsCPkgAwC-E5LrYw-Ua/pub?gid=245164647&single=true&output=csv';
const FALLBACK = 'src/data/songs.json';

function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

export async function loadCatalog() {
  let songs = [];
  if (CSV_URL) {
    try {
      const res = await fetch(CSV_URL);
      if (res.ok) {
        const rows = parseCSV(await res.text()).slice(1);
        songs = rows.map(([song, artist]) => ({ song: (song || '').trim(), artist: (artist || '').trim() })).filter((s) => s.song);
        fs.writeFileSync(FALLBACK, JSON.stringify(songs, null, 1));
      }
    } catch (e) { console.warn('Catalog fetch failed, using saved copy:', e.message); }
  }
  if (!songs.length && fs.existsSync(FALLBACK)) songs = JSON.parse(fs.readFileSync(FALLBACK, 'utf8'));
  const seen = new Set();
  songs = songs.filter((s) => { const k = (s.song + '|' + s.artist).toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; });
  const originals = songs.filter((s) => /^shivan luca$/i.test(s.artist));
  const covers = songs.filter((s) => !/^shivan luca$/i.test(s.artist)).sort((a, b) => a.artist.replace(/^[^a-z0-9]+/i,'').localeCompare(b.artist.replace(/^[^a-z0-9]+/i,'')) || a.song.localeCompare(b.song));
  const n = songs.length;
  const label = n >= 50 ? `${Math.floor(n / 50) * 50}+` : `${n}`;
  return { covers, originals, total: n, label };
}
