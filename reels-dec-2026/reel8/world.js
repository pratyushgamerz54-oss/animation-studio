/* Reel 8: 1950 World Cup, cinematic diorama look. Sets built once in buildWorld(). */
let WD = null;
async function buildWorld() {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, W / H, .1, 600);
  WD = {scene, camera, L: {}};
  scene.add(CINE.skyDome('#4f93dc', '#98c4ec', '#f1e4c6'));
  const li = CINE.lights(scene, {sun: [10, 14, 8], int: 3.2, hemi: 1.05, fog: 0xeadfc6, near: 35, far: 190, area: 16}); Object.assign(WD, li);
  // pitch set
  const P = new THREE.Group(); scene.add(P); WD.L.pitch = P;
  P.add(CINE.ground(140, 140, '#5f8f3a', '#7ba648', 30));
  const pitchGrass = CINE.grass(90000, 26, 26, {col: 0x5d8e34, tip: 0x9cc356}); pitchGrass.scale.set(1, .28, 1); P.add(pitchGrass);
  const verge = CINE.grass(30000, 60, 8, {col: 0x5a8a30, tip: 0xb3c95c}); verge.position.z = -24; P.add(verge);
  // pitch lines
  const lm = new THREE.MeshBasicMaterial({color: 0xf4f1e6}); const line = (w, d, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lm); m.rotation.x = -Math.PI / 2; m.position.set(x, .012, z); P.add(m); };
  line(.1, 40, -9, -10); line(18, .1, 0, -6);
  // simple stands (until the asset arrives)
  const st = new THREE.Group(); for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(46, .5, 1.1), new THREE.MeshStandardMaterial({color: i % 2 ? '#d7cdb8' : '#c9bea6', roughness: 1})); s.position.set(0, .25 + i * .5, -26 - i * 1.1); s.castShadow = s.receiveShadow = true; st.add(s); } P.add(st);
  for (let i = 0; i < 14; i++) { const t = CINE.tree({seed: i, h: 2.2 + hash(i) * 1.6, r: .9, cols: i % 3 ? ['#e3a33b', '#d9822f', '#f0c24e'] : ['#7aa644', '#5f8f3a', '#93b94f']}); t.position.set(-24 + i * 3.6 + hash(i * 3) * 1.5, 0, -34 - hash(i * 7) * 6); t.scale.setScalar(1.4); P.add(t); }
  for (let i = 0; i < 8; i++) { const t = CINE.tree({seed: 40 + i, h: 2.4, r: .8}); t.position.set(-16 - hash(i) * 6, 0, -4 - i * 3.2); t.scale.setScalar(1.3); P.add(t); }
  const goal = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({color: '#f6f3ea', roughness: .6}); [[-3.6, 1.2], [3.6, 1.2]].forEach(([x]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 2.4, 10), gm); p.position.set(x, 1.2, 0); p.castShadow = true; goal.add(p); });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, 7.3, 10), gm); bar.rotation.z = Math.PI / 2; bar.position.y = 2.4; bar.castShadow = true; goal.add(bar); goal.position.set(0, 0, -14); P.add(goal);
  WD.ind = [5, 9, 7].map((n, i) => { const p = PUPPET.make({skin: ['#a8714c', '#8d5a3b', '#b98157'][i], top: '#f3f0e8', style: 'jersey', number: n, collar: '#1e2a52', numCol: '#1e2a52', shorts: '#1f2b55', sleeve: '#f3f0e8', shortSleeve: true, feet: 'bare', hair: '#16100c', mustache: i === 0, hairStyle: ['short', 'side', 'curly'][i], armband: i === 0}); P.add(p.root); return p; });
  WD.fra = [0, 1].map(i => { const p = PUPPET.make({shortSleeve: true, hairStyle: 'side', skin: ['#f0c8a8', '#e2b48f'][i], top: '#2f4f9e', style: 'jersey', number: [10, 4][i], collar: '#f2efe6', numCol: '#f2efe6', shorts: '#f2efe6', sleeve: '#2f4f9e', socks: '#c0392b', feet: 'boots', hair: ['#5a3b22', '#2a1d14'][i]}); P.add(p.root); return p; });
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.12, 20, 14), CINE.cel('#c98a4a')); ball.castShadow = true; P.add(ball); WD.ball = ball;
}
