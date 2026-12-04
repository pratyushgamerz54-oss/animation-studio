/* Reel 8: 1950 World Cup, cinematic diorama look. All sets built once in buildWorld(); WD.use(name) shows one set
   and moves the sun/shadow box, sky and haze to it. Assets: ../assets/lib (CC-BY, see CREDITS.md). Characters: PUPPET (2D). */
let WD = null;
const SETS = {};
async function buildWorld() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, W / H, .1, 600);
  WD = {scene, camera, L: {}, P: {}};
  await CINE.load(['town_house_1', 'town_house_2', 'town_shop_1', 'town_cafe_1', 'street_lamp_1', 'street_lamp_2', 'car_old_1', 'tram_1',
    'tree_round_1', 'tree_round_2', 'tree_autumn_1', 'tree_autumn_2', 'tree_autumn_4', 'tree_poplar_1', 'tree_pine_1', 'tree_pine_2', 'bush_1', 'bush_2',
    'desk_1', 'chair_1', 'filing_cabinet_1', 'typewriter_1', 'telephone_1', 'ceiling_fan_1', 'wall_clock_1', 'window_1', 'door_1', 'bookshelf_1', 'paper_stack_1', 'desk_lamp_2',
    'bleachers_1', 'goal_1', 'ball_vintage_1', 'floodlight_1', 'scoreboard_1', 'corner_flag_1', 'bench_1', 'crates_1', 'cloud_1', 'cloud_2']);
  WD.sky = CINE.skyDome('#4f93dc', '#98c4ec', '#f1e4c6'); scene.add(WD.sky);
  Object.assign(WD, CINE.lights(scene, {sun: [10, 14, 8], int: 3.2, hemi: 1.05, fog: 0xeadfc6, near: 35, far: 190, area: 18}));
  for (const k in SETS) { const g = new THREE.Group(); g.visible = false; scene.add(g); WD.L[k] = g; SETS[k].build(g); }
  WD.use = name => { for (const k in WD.L) WD.L[k].visible = k === name; const o = SETS[name].env || {}, c = SETS[name].at || [0, 0, 0];
    WD.sun.position.set(c[0] + (o.sun || [10, 14, 8])[0], (o.sun || [10, 14, 8])[1], c[2] + (o.sun || [10, 14, 8])[2]); WD.sun.target.position.set(c[0], 0, c[2]);
    WD.sun.intensity = o.int ?? 3.2; WD.sun.color.set(o.col ?? 0xfff0d6); WD.hemi.intensity = o.hemi ?? 1.05;
    const a = o.area ?? 18; Object.assign(WD.sun.shadow.camera, {left: -a, right: a, top: a, bottom: -a}); WD.sun.shadow.camera.updateProjectionMatrix();
    scene.fog.color.set(o.fog ?? 0xeadfc6); scene.fog.near = o.near ?? 35; scene.fog.far = o.far ?? 190; WD.sky.position.copy(camera.position); WD.cur = name; };
}
const put = (g, name, o) => { const m = CINE.inst(name, o); g.add(m); return m; };
const box = (g, w, h, d, col, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({color: col, roughness: o.r ?? .95, map: o.map || null}));
  m.position.set(x, y, z); m.castShadow = o.cast ?? true; m.receiveShadow = true; g.add(m); return m; };
const plane = (g, w, d, col, x, y, z, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({color: col, roughness: 1, map: o.map || null}));
  m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; g.add(m); return m; };

/* ---------- Calcutta street, 1950 (shot 0 opening) ---------- */
SETS.street = {at: [0, 0, 0], env: {sun: [-9, 13, 10], int: 3.4, fog: 0xead9bd, near: 30, far: 150, area: 22}, build(g) {
  plane(g, 200, 200, '#b9a27c', 0, 0, 0, {map: CINE.noiseTex('#b9a27c', '#a48c66', 512, 1400)});           // dusty ground
  const road = plane(g, 120, 7.5, '#948a7c', 0, .01, 0, {map: CINE.noiseTex('#948a7c', '#82786b', 512, 1600)}); road.material.map.repeat.set(12, 1);
  [-4.4, 4.4].forEach(z => box(g, 120, .18, 1.6, '#c8b69a', 0, .09, z, {cast: false}));                     // footpaths
  [-.75, .75].forEach(z => box(g, 120, .03, .08, '#8b8a86', 0, .025, z, {cast: false, r: .4}));            // tram rails
  const houses = ['town_house_1', 'town_shop_1', 'town_house_2', 'town_house_1', 'town_cafe_1', 'town_house_2', 'town_shop_1', 'town_house_1', 'town_house_2'];
  houses.forEach((n, i) => { const x = -26 + i * 6.6; if (n === 'town_cafe_1') { box(g, 6.4, 7, 4, '#d9c7a4', x, 3.5, -8.6); put(g, n, {h: 4, at: [x, .18, -6.5]}); } else put(g, n, {h: 9 + hash(i) * 2.5, at: [x, .18, -7.6]}); });
  for (let i = 0; i < 10; i++) put(g, ['tree_round_1', 'tree_autumn_2', 'bush_2', 'tree_round_2'][i % 4], {h: i % 4 === 2 ? 1.2 : 5 + hash(i) * 2, at: [-28 + i * 6.2, .18, 16 + hash(i) * 4]});   // near side: trees only (camera side stays open)
  for (let i = 0; i < 9; i++) { put(g, i % 2 ? 'street_lamp_1' : 'street_lamp_2', {h: 4.6, at: [-24 + i * 6, .18, -4.9]}); }
  [[-16, 1], [-3, 2], [10, 1], [21, 2]].forEach(([x, k], i) => put(g, ['tree_round_1', 'tree_autumn_2', 'tree_round_2'][i % 3], {h: 6.5 + k, at: [x, .18, -5.3 + (i % 2) * .2]}));
  WD.P.tram = put(g, 'tram_1', {w: 11, at: [-13, .03, 0], ry: Math.PI / 2});
  WD.P.car = put(g, 'car_old_1', {w: 4.3, at: [6, 0, 2.4], ry: -Math.PI / 2});
  // the office window on the first floor of the shop at x≈0 (camera pushes into it)
  for (let i = 0; i < 6; i++) { const c = put(g, 'cloud_' + (1 + i % 2), {w: 14 + hash(i) * 10, at: [-60 + i * 26, 38 + hash(i * 3) * 10, -90 - hash(i * 5) * 30]}); c.traverse(m => { if (m.material) { m.material = m.material.clone(); m.material.fog = false; m.castShadow = false; } }); }
  // background trees behind the row (rooftop crane shot sees them)
  for (let i = 0; i < 16; i++) put(g, ['tree_round_1', 'tree_autumn_1', 'tree_poplar_1', 'tree_round_2'][i % 4], {h: 8 + hash(i) * 4, at: [-40 + i * 5.3, 0, -15 - hash(i * 2) * 5]});
  // people on the street (2D)
  WD.P.walkers = [0, 1, 2, 3].map(i => { const p = PUPPET.make({skin: ['#9a6644', '#b47a52', '#8a5636', '#a8714c'][i], style: ['kurta', 'suit', 'kurta', 'tshirt'][i], top: ['#efe9dc', '#5b5246', '#d8c9a2', '#c8553d'][i],
    pants: ['#efe9dc', '#4a4339', '#f0ebe0', '#3a3a44'][i], feet: 'shoes', hair: '#18110c', hairStyle: ['short', 'side', 'bald', 'curly'][i], hat: ['', 'trilby', 'gandhi', ''][i], mustache: i < 2}); g.add(p.root); return p; });
}};

/* ---------- Government office, 1950 ---------- */
SETS.office = {at: [0, 0, 0], env: {sun: [-6, 7, 9], int: 4.2, col: 0xffe2b0, hemi: .75, fog: 0x2b2118, near: 20, far: 60, area: 7}, build(g) {
  const O = new THREE.Group(); O.position.set(300, 0, 0); g.add(O); SETS.office.at = [300, 0, 0];
  const wood = CINE.noiseTex('#7a5233', '#6a4529', 256, 600, .6); wood.repeat.set(6, 6);
  plane(O, 9, 8, '#7a5233', 0, 0, 0, {map: wood});
  const wall = '#d8c8a4'; box(O, 9, 4.2, .2, wall, 0, 2.1, -3.6); box(O, .2, 4.2, 8, '#cdbb95', -4.5, 2.1, 0); box(O, .2, 4.2, 8, '#cdbb95', 4.5, 2.1, 0);
  box(O, 9, .14, .06, '#6a4a2e', 0, 1.0, -3.48);                                                         // dado rail
  box(O, 9, 1, .02, '#b9a57e', 0, .5, -3.48, {cast: false});
  put(O, 'window_1', {h: 2.1, at: [-1.9, .95, -3.5]}); put(O, 'window_1', {h: 2.1, at: [1.9, .95, -3.5]});
  put(O, 'door_1', {h: 2.3, at: [4.38, 0, 1.6], ry: -Math.PI / 2});
  WD.P.desk = put(O, 'desk_1', {h: .78, at: [0, 0, -.6]});
  WD.P.chair = put(O, 'chair_1', {h: 1.0, at: [0, 0, -1.6]});
  put(O, 'typewriter_1', {h: .22, at: [.45, .78, -.55], ry: .25}); put(O, 'telephone_1', {h: .22, at: [-.55, .78, -.75]});
  put(O, 'paper_stack_1', {h: .1, at: [-.25, .78, -.4], ry: .2}); put(O, 'desk_lamp_2', {h: .5, at: [-.7, .78, -.95], ry: .6});
  put(O, 'filing_cabinet_1', {h: 1.35, at: [-3.6, 0, -3.1]}); put(O, 'filing_cabinet_1', {h: 1.35, at: [-3.05, 0, -3.1]});
  put(O, 'bookshelf_1', {h: 2.1, at: [3.2, 0, -3.15]});
  WD.P.clock = put(O, 'wall_clock_1', {h: .5, at: [0, 2.75, -3.48]});
  WD.P.fan = put(O, 'ceiling_fan_1', {h: .45, at: [0, 3.55, -.4]});
  box(O, 9, .2, 8, '#e6dcc4', 0, 4.2, 0, {cast: false});
  // light shafts outside the windows: bright plane behind the glass
  [-1.9, 1.9].forEach(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({color: 0xfff1cc, toneMapped: false})); m.position.set(x, 2.0, -3.75); O.add(m); });
  WD.P.official = PUPPET.make({skin: '#9a6644', style: 'suit', top: '#e9e2d0', shirt: '#f4efe4', tie: '#7a2a24', pants: '#5b5246', feet: 'shoes', hair: '#1a120c', hairStyle: 'side', mustache: true, glasses: true});
  O.add(WD.P.official.root); WD.P.official.root.position.set(0, 0, -1.4);
}};

/* ---------- storybook / village pitch (also the match pitch base) ---------- */
SETS.pitch = {at: [0, 0, 0], env: {sun: [10, 14, 8], int: 3.2, fog: 0xeadfc6, near: 35, far: 190, area: 18}, build(g) {
  const P = new THREE.Group(); P.position.set(-300, 0, 0); g.add(P); SETS.pitch.at = [-300, 0, 0];
  P.add(CINE.ground(200, 200, '#5f8f3a', '#7ba648', 30));
  const pg = CINE.grass(90000, 26, 26, {col: 0x5d8e34, tip: 0x9cc356}); pg.scale.set(1, .28, 1); P.add(pg);
  const verge = CINE.grass(30000, 60, 8, {col: 0x5a8a30, tip: 0xb3c95c}); verge.position.z = -24; P.add(verge);
  const lm = new THREE.MeshBasicMaterial({color: 0xf4f1e6}); const line = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lm); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); P.add(m); };
  line(.1, 40, -9, -10); line(18, .1, 0, -6); line(.1, 8, -4.5, -10); line(.1, 8, 4.5, -10); line(9, .1, 0, -14 + 8);
  put(P, 'goal_1', {h: 2.44, at: [0, 0, -14], ry: Math.PI / 2});
  for (let i = 0; i < 5; i++) put(P, 'bleachers_1', {h: 3, at: [-16 + i * 8, 0, -25], ry: 0});
  for (let i = 0; i < 18; i++) put(P, ['tree_autumn_2', 'tree_autumn_1', 'tree_round_1', 'tree_autumn_4', 'tree_round_2', 'tree_pine_1'][i % 6], {h: 6 + hash(i) * 4, at: [-34 + i * 4 + hash(i * 3) * 2, 0, -32 - hash(i * 7) * 7]});
  for (let i = 0; i < 8; i++) put(P, i % 2 ? 'tree_autumn_2' : 'tree_round_1', {h: 5 + hash(i + 3) * 2, at: [-17 - hash(i) * 5, 0, -2 - i * 3.6]});
  for (let i = 0; i < 6; i++) put(P, i % 2 ? 'bush_1' : 'bush_2', {h: .9, at: [-14 + hash(i) * 2, 0, 2 - i * 4]});
  put(P, 'corner_flag_1', {h: 1.5, at: [-9, 0, -30 + 16]});
  WD.ind = [5, 9, 7].map((n, i) => { const p = PUPPET.make({skin: ['#a8714c', '#8d5a3b', '#b98157'][i], top: '#f3f0e8', style: 'jersey', number: n, collar: '#1e2a52', numCol: '#1e2a52', shorts: '#1f2b55', sleeve: '#f3f0e8', shortSleeve: true, feet: 'bare', hair: '#16100c', mustache: i === 0, hairStyle: ['short', 'side', 'curly'][i], armband: i === 0}); P.add(p.root); return p; });
  WD.fra = [0, 1].map(i => { const p = PUPPET.make({shortSleeve: true, hairStyle: 'side', skin: ['#f0c8a8', '#e2b48f'][i], top: '#2f4f9e', style: 'jersey', number: [10, 4][i], collar: '#f2efe6', numCol: '#f2efe6', shorts: '#f2efe6', sleeve: '#2f4f9e', socks: '#c0392b', feet: 'boots', hair: ['#5a3b22', '#2a1d14'][i]}); P.add(p.root); return p; });
  WD.ball = put(P, 'ball_vintage_1', {h: .22});
  WD.pitchRoot = P;
}};
