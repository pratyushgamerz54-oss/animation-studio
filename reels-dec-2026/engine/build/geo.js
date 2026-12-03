// Builds per-reel map data from npm data packages (run once): node engine/build/geo.js NODE_MODULES_DIR
const fs = require('fs'), path = require('path'), nm = process.argv[2], topo = require(nm + '/topojson-client');
const R = path.resolve(__dirname, '../..');
function simplify(ring, tol) { if (ring.length < 4) return ring; const keep = new Uint8Array(ring.length); keep[0] = keep[ring.length - 1] = 1;
  const m = ring.length >> 1; keep[m] = 1; const st = [[0, m], [m, ring.length - 1]]; while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [x1, y1] = ring[a], [x2, y2] = ring[b];
    for (let i = a + 1; i < b; i++) { const [x, y] = ring[i]; const d = Math.abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / (Math.hypot(y2 - y1, x2 - x1) || 1e-9); if (d > md) { md = d; mi = i; } }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  return ring.filter((_, i) => keep[i]).map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)]); }
function polys(geom, tol) { const cs = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates; return cs.map(p => simplify(p[0], tol)).filter(r => r.length > 3); }
// Middle East + neighbours (world-atlas 50m)
const w = require(nm + '/world-atlas/countries-50m.json'); const fc = topo.feature(w, w.objects.countries);
const want = ['Iran','Iraq','Saudi Arabia','United Arab Emirates','Oman','Qatar','Kuwait','Bahrain','Pakistan','Afghanistan','Turkey','Syria','Jordan','Israel','Yemen','Egypt','Turkmenistan','Lebanon','Palestine','Azerbaijan','Armenia','Georgia','Uzbekistan','Sri Lanka','Nepal','China','Somalia','Ethiopia','Eritrea','Djibouti','Sudan','Bangladesh','Myanmar','Kazakhstan','Russia','Libya'];
const ME = {}; fc.features.forEach(f => { if (want.includes(f.properties.name)) ME[f.properties.name] = polys(f.geometry, .03); });
fs.mkdirSync(R + '/reel3/data', { recursive: true }); fs.writeFileSync(R + '/reel3/data/geo.js', 'const GEO = ' + JSON.stringify(ME) + ';\n');
// world land (110m) for globe-ish wide map used in reel4 (India–US line)
const land = topo.feature(require(nm + '/world-atlas/land-110m.json'), require(nm + '/world-atlas/land-110m.json').objects.land);
const LAND = land.features.flatMap(f => polys(f.geometry, .2));
// US states
const us = require(nm + '/us-atlas/states-10m.json'); const sf = topo.feature(us, us.objects.states); const US = {};
sf.features.forEach(f => { const n = f.properties.name; if (['Alaska','Hawaii','Puerto Rico','American Samoa','Guam','Commonwealth of the Northern Mariana Islands','United States Virgin Islands'].includes(n)) return; US[n] = polys(f.geometry, .03); });
fs.mkdirSync(R + '/reel4/data', { recursive: true }); fs.writeFileSync(R + '/reel4/data/geo.js', 'const US = ' + JSON.stringify(US) + ';\nconst LAND = ' + JSON.stringify(LAND) + ';\n');
// India states (svg-maps, CC BY 4.0) for reel1
const src = fs.readFileSync(nm + '/@svg-maps/india/index.js', 'utf8').replace('export default', 'module.exports =');
fs.writeFileSync('/tmp/_india.js', src); const IN = require('/tmp/_india.js');
fs.mkdirSync(R + '/reel1/data', { recursive: true }); fs.writeFileSync(R + '/reel1/data/states.js', 'const STATES = ' + JSON.stringify({ viewBox: IN.viewBox, locations: IN.locations.map(l => ({ id: l.id, name: l.name, path: l.path })) }) + ';\n');
console.log('ME', Object.keys(ME).length, 'US', Object.keys(US).length, 'IN', IN.locations.length, IN.locations.map(l => l.id).join(','));
