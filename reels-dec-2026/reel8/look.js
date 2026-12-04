/* look-dev: second N shows camera preset N (node stills.js look.html out 0,1,2,...) */
const CAMS = [
  ['street', [12, 7, 26], [-4, 6, -12], 'walk'],      // crane top
  ['street', [6, 3.2, 10], [-2, 2.6, -5], 'walk'],    // mid street
  ['street', [3.5, 1.6, 3.2], [0, 1.5, -4.2], 'walk'], // close, people
  ['office', [1.6, 1.9, 3.2], [0, 1.2, -1.2], 'off'],
  ['office', [-.6, 1.35, 1.0], [0, 1.4, -1.4], 'off'],
  ['pitch', [-1.2, 1.6, 5.6], [.3, 1.4, -1.5], 'pitch'],
  ['pitch', [8, 9, 18], [0, 1, -10], 'pitch'],
];
const S8 = [{ tin: null, noHud: true, draw(t) { const [set, p, l, who] = CAMS[Math.min(CAMS.length - 1, Math.floor(t))]; const o = SETS[set].at;
  WD.camera.position.set(o[0] + p[0], p[1], o[2] + p[2]); WD.use(set); WD.camera.lookAt(o[0] + l[0], l[1], o[2] + l[2]); CINE.tick();
  if (who === 'walk') WD.P.walkers.forEach((w, i) => { w.root.position.set(-4 + i * 2.6 + (t % 1) * 1.2, .18, i % 2 ? -3.7 : -4.6); w.pose({walk: t * 5 + i, face: 'neutral'}); });
  if (who === 'off') WD.P.official.pose({face: 'shock', armR: .6, armL: .4});
  if (who === 'pitch') { WD.ind.forEach((q, i) => { q.root.position.set(-1.2 + i * 1.1, 0, -1 - i * .4); q.pose({face: ['smile', 'proud', 'angry'][i]}); });
    WD.fra.forEach((q, i) => { q.root.position.set(1.6 + i * 1.2, 0, -2.6 - i * .8); q.pose({face: ['smug', 'shock'][i]}); }); WD.ball.position.set(.4, 0, -.2); }
  const f = who === 'off' ? WD.P.official.head : who === 'pitch' ? WD.ind[0].head : who === 'walk' ? WD.P.walkers[1].head : 25;
  CINE.draw(WD.scene, WD.camera, {focus: f, aperture: who === 'walk' || who === 'off' || who === 'pitch' ? 1 : .3, exposure: who === 'off' ? 1.3 : 1.2, warm: .8, sat: 1.22, bloom: .25});
}}];
REEL({scenes: S8, file: 8, tag: 'STORY', accent: '#c7372f', capBox: 'rgba(0,0,0,0)', capMax: 2, capLen: 12, capSize: 76, capY: 1500, tail: 1.8});
startPlayer(() => buildWorld());
