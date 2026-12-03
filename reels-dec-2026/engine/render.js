// Renders reelN/index.html frame by frame. Usage (from reels-dec-2026/):
//   node engine/render.js reel1                 -> reel1/video_only.mp4 + reel1/tools/sfx.json + timing.json
//   node engine/render.js reel1 --cues-only     -> only sfx.json / timing.json
//   node engine/render.js reel1 --stills 1,5.5,12 -> PNG frames in reel1/stills/ (for checking)
//   node engine/render.js reel1 --from 10 --to 20 -> partial clip reel1/part.mp4
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
const reel = process.argv[2]; const dir = path.resolve(__dirname, '..', reel); const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
(async () => {
  const b = await chromium.launch({ args: ['--disable-web-security', '--allow-file-access-from-files', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('PAGE ERROR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text()); });
  await p.goto('file://' + path.join(dir, 'index.html'));
  await p.waitForFunction(() => window.__doc && (window.__doc.ready || window.__doc.error), null, { timeout: 180000 });
  const err = await p.evaluate(() => window.__doc.error); if (err) { console.log('INIT ERROR', err); process.exit(1); }
  await p.evaluate(() => window.__doc.stop());
  const { total, sfx, mid, scenes, climax } = await p.evaluate(() => ({ total: window.__doc.total, sfx: window.__doc.sfx, mid: window.__doc.mid(), climax: window.__doc.climax(), scenes: S.map(s => [s.t0, s.dur]) }));
  fs.mkdirSync(path.join(dir, 'tools'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'tools', 'sfx.json'), JSON.stringify(sfx, null, 1));
  fs.writeFileSync(path.join(dir, 'tools', 'timing.json'), JSON.stringify({ total, mid: mid[0] || [0, 0], hookEnd: scenes[1] ? scenes[1][0] : 4, endStart: scenes[scenes.length - 1][0], scenes, ...(climax ? { climax } : {}) }, null, 1));
  console.log('total', total, 'scenes', scenes.length);
  if (process.argv.includes('--cues-only')) { await b.close(); return; }
  const fps = 30;
  if (arg('--stills')) {
    fs.mkdirSync(path.join(dir, 'stills'), { recursive: true });
    for (const t of arg('--stills').split(',').map(Number)) {
      const d = await p.evaluate(g => { window.__doc.render(g); return document.getElementById('cv').toDataURL('image/jpeg', .85); }, t);
      fs.writeFileSync(path.join(dir, 'stills', `t${t.toFixed(2)}.jpg`), Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'));
    }
    await b.close(); console.log('stills done'); return;
  }
  const from = +(arg('--from') || 0), to = +(arg('--to') || total), outName = arg('--from') ? 'part.mp4' : 'video_only.mp4';
  const n0 = Math.round(from * fps), n1 = Math.round(to * fps);
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', path.join(dir, outName)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = n0; f < n1; f++) {
    const d = await p.evaluate(g => { window.__doc.render(g); return document.getElementById('cv').toDataURL('image/jpeg', .94); }, (f + .5) / fps);
    if (!ff.stdin.write(Buffer.from(d.slice(d.indexOf(',') + 1), 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (f % 150 === 0) console.log('frame', f, '/', n1, ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await b.close(); console.log('video done', outName);
})();
