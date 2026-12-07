/* look-dev for SETS.map only (owned by the map set agent): second N shows camera preset N */
const CAMS = [   // [cam pos, look-at] in set-local coords (set origin [0,0,300]), focus target
  [[2.4, 2.9, 5.4], [-.4, 1.0, -1.0], 'india'],          // wide establishing
  [[.72, 2.35, .45], [.62, .9, -.1], 'india'],        // top-down over the table
  [[.62, 1.32, .42], [.66, .98, -.15], 'india'],      // close on India token
  [[-.86, 1.3, .82], [-.96, .98, .25], 'brazil'],     // close on Brazil
  [[.70, 1.6, -.02], [.68, .9, -.22], 'india'],       // whole India from above (map check)
];
const S8 = [{ tin: null, noHud: true, draw(t) { const i = Math.min(CAMS.length - 1, Math.floor(t)), [p, l, f] = CAMS[i], o = SETS.map.at;
  WD.camera.position.set(o[0] + p[0], p[1], o[2] + p[2]); WD.use('map'); WD.camera.lookAt(o[0] + l[0], l[1], o[2] + l[2]); CINE.tick();
  const tk = WD.P.map.tokens[f], v = new THREE.Vector3(); tk.getWorldPosition(v);
  CINE.draw(WD.scene, WD.camera, {focus: i === 0 ? v : v, aperture: i === 0 ? .25 : .25, maxblur: .005, exposure: 1.25, warm: .8, sat: 1.22, bloom: .22});
}}];
REEL({scenes: S8, file: 8, tag: 'STORY', accent: '#c7372f', capBox: 'rgba(0,0,0,0)', capMax: 2, capLen: 12, capSize: 76, capY: 1500, tail: 1.8});
startPlayer(() => buildWorld());
