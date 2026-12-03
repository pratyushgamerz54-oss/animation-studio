// Exports every design proposal from sheets.html:
//   CHxx_<Name>/CHxx_<Name>_design_sheet_v01.png   full sheet (2400×3500)
//   CHxx_<Name>/parts/*.svg                        separated animation parts
//   CHxx_<Name>/CHxx_<Name>_rig_v01.json           part list + pivots + bounding boxes
//   CAST_lineup_CH02-CH10_v01.png                   height lineup
// Usage (from the-last-10/character-design):  node tools/export.js
// Never overwrites: if a v01 file exists, the next free version number is used.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const free = (dir, base, ext) => { let v = 1, p; do { p = path.join(dir, `${base}_v${String(v).padStart(2, '0')}${ext}`); v++; } while (fs.existsSync(p)); return p; };
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 2400, height: 1400 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + path.join(ROOT, 'sheets.html'));
  await page.waitForFunction(() => window.SHEETS_READY, null, { timeout: 90000 });
  const cast = await page.evaluate(() => CAST.map(c => ({ id: c.id, name: c.name, age: c.age, role: c.role })));
  for (const c of cast) {
    const slug = `${c.id}_${c.name.replace(/[^A-Za-z]+/g, '')}`, dir = path.join(ROOT, slug), pdir = path.join(dir, 'parts');
    fs.mkdirSync(pdir, { recursive: true });
    const sheetPath = free(dir, `${slug}_design_sheet`, '.png');
    await (await page.$(`#${c.id} svg`)).screenshot({ path: sheetPath });
    const parts = await page.evaluate(id => PARTS[id], c.id);
    const rig = { id: c.id, name: c.name, age: c.age, role: c.role, units: '1 head = 100 units, feet at y=0, up is negative', parts: [] };
    for (const p of parts) {
      const [x, y, w, h] = p.bbox, pad = 6, file = p.name.replace(/[^a-z_]+/gi, '_').replace(/_+$/, '') + '.svg';
      fs.writeFileSync(path.join(pdir, file), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(x - pad).toFixed(1)} ${(y - pad).toFixed(1)} ${(w + 2 * pad).toFixed(1)} ${(h + 2 * pad).toFixed(1)}" width="${Math.round((w + 2 * pad) * 4)}" height="${Math.round((h + 2 * pad) * 4)}">${p.svg}</svg>`);
      rig.parts.push({ name: p.name, file: 'parts/' + file, pivot: p.pivot.map(v => +v.toFixed(1)), bbox: p.bbox.map(v => +v.toFixed(1)) });
    }
    fs.writeFileSync(free(dir, `${slug}_rig`, '.json'), JSON.stringify(rig, null, 1));
    console.log(c.id, '→', path.relative(ROOT, sheetPath), parts.length, 'parts');
  }
  // lineup
  const svg = await page.evaluate(() => {
    const W = 3020, H = 1300, base = 1150, S = 1.3, o = [`<rect width="${W}" height="${H}" fill="#efe9de"/>`];
    o.push(RIG.txt('THE LAST 10 · CAST LINEUP · CH02–CH10 (v01 proposals)', 60, 80, 40, '#2b2321', { w: 700, font: 'Oswald, sans-serif', ls: 2 }));
    o.push(RIG.txt('Same 7-head grid for everyone · relative heights from scale factor · CH01 Aarav slot kept for the approved design', 60, 120, 22, '#7b7064'));
    for (let i = 0; i <= 8; i++) { const y = base - i * 100 * S; o.push(`<line x1="40" x2="${W - 40}" y1="${y}" y2="${y}" stroke="#d6cdbd" stroke-width="1.5" stroke-dasharray="${i ? '6 8' : '0'}"/>`); }
    o.push(`<rect x="70" y="${base - 720 * S}" width="190" height="${720 * S}" rx="14" fill="none" stroke="#b9ae9e" stroke-width="3" stroke-dasharray="12 10"/>` +
      RIG.txt('CH01', 165, base - 380 * S, 30, '#9d9384', { a: 'middle', w: 700, font: 'Oswald, sans-serif' }) + RIG.txt('AARAV', 165, base - 340 * S, 26, '#9d9384', { a: 'middle', w: 700, font: 'Oswald, sans-serif' }) + RIG.txt('approved design', 165, base - 305 * S, 18, '#9d9384', { a: 'middle' }) + RIG.txt('(not redrawn)', 165, base - 280 * S, 18, '#9d9384', { a: 'middle' }));
    CAST.forEach((ch, i) => { const cx = 410 + i * 300;
      o.push(`<ellipse cx="${cx}" cy="${base + 4}" rx="100" ry="14" fill="#000" opacity=".08"/>` + RIG.g(RIG.figure(ch, 'front'), `translate(${cx} ${base}) scale(${S})`));
      o.push(RIG.txt(ch.id, cx, base + 50, 24, ch.accentUI, { a: 'middle', w: 700, font: 'Oswald, sans-serif', ls: 2 }) + RIG.txt(ch.name.toUpperCase(), cx, base + 82, 24, '#2b2321', { a: 'middle', w: 700, font: 'Oswald, sans-serif' }) + RIG.txt(`${ch.age} · ${ch.role}`, cx, base + 110, 17, '#7b7064', { a: 'middle' }));
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${o.join('')}</svg>`;
  });
  await page.setContent(`<html><head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Oswald:wght@700&family=Inter:wght@500;700&display=swap"></head><body style="margin:0">${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800);
  const lp = free(ROOT, 'CAST_lineup_CH02-CH10', '.png');
  await (await page.$('svg')).screenshot({ path: lp });
  console.log('lineup →', path.relative(ROOT, lp), 'errors:', errs);
  await b.close();
})();
