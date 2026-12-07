/* look-dev for sets/stadium.js: second N shows camera preset N (node stills.js _look_stadium.html out 0.5,1.5,...) */
const CAMS = [
  ['london', [8, 9, 30], [-2, 5, -27], 'lon'],      // wide establishing
  ['london', [3, 2.6, 13], [1, 1.6, 0], 'lon'],      // mid: players in rain
  ['london', [.4, .22, 5.6], [-.4, .3, 3.0], 'lonFeet'], // low: bare feet + puddles
  ['london', [-14, 3.2, -12], [-22, 3.6, -25], 'lon'], // scoreboard + banner
  ['helsinki', [14, 7, 34], [-14, 14, -40], 'hel'],
  ['helsinki', [3, 2.6, 13], [1, 1.6, 0], 'hel'],
  ['helsinki', [19, 3.4, -13], [26, 5, -28], 'hel'],
  ['helsinki', [-14, 4, 26], [-50, 8, 6], 'hel'],
  ['locker', [2.4, 1.9, 3.3], [-.6, 1.15, -1.6], 'lock', 58],
  ['locker', [.6, 1.5, 3.2], [-.4, .9, .3], 'lock'],
  ['locker', [.45, 1.55, 2.1], [-.4, .5, .45], 'lock'],
];
const S8 = [{ tin: null, noHud: true, draw(t) { const [set, p, l, who, fov] = CAMS[Math.min(CAMS.length - 1, Math.floor(t))]; const o = SETS[set].at; WD.camera.fov = fov || 34;
  WD.camera.position.set(o[0] + p[0], p[1], o[2] + p[2]); WD.use(set); WD.camera.lookAt(o[0] + l[0], l[1], o[2] + l[2]); CINE.tick();
  let f = 25, ex = 1.15, warm = .6, sat = 1.2, ap = .4;
  if (who === 'lon' || who === 'lonFeet') { const L = WD.P.london; L.tick(t);
    L.ind.forEach((q, i) => { q.root.position.set(-1.6 + i * 1.1, 0, 3.4 - (i % 2) * .7); q.pose({walk: t * 6 + i, face: ['proud', 'determined', 'smile', 'determined', 'smile'][i]}); });
    L.fra.forEach((q, i) => { q.root.position.set(2.5 + i * 1.3, 0, -.5 - (i % 2) * .9); q.pose({face: 'smug'}); }); L.ball.position.set(.8, 0, 4.4);
    f = who === 'lonFeet' ? L.ind[1].root : L.ind[0].head; ex = p[1] > 8 ? 1.15 : 1.35; warm = -.1; sat = 1.3; ap = who === 'lon' && p[1] > 8 ? .1 : .35; }
  if (who === 'hel') { const P = WD.P.helsinki; P.ind.forEach((q, i) => { q.root.position.set(-1.6 + i * 1.1, 0, 3.4 - (i % 2) * .7); q.pose({face: 'sad', nod: .2}); });
    P.yug.forEach((q, i) => { q.root.position.set(2.5 + i * 1.3, 0, -.5 - (i % 2) * .9); q.pose({face: 'smile', armR: i === 0 ? 2.6 : .1}); }); P.setScore('YUGOSLAVIA', Math.min(10, Math.floor((t - 4) * 6)), 'INDIA', 1);
    f = p[1] > 6 ? 60 : P.ind[0].head; ap = p[1] > 6 ? .05 : .35; ex = 1.1; sat = 1.3; }
  if (who === 'lock') { const K = WD.P.locker; K.players[0].pose({face: 'thinking', armR: .8}); K.players[1].pose({face: 'proud'}); f = Math.floor(t) >= 9 ? K.box.root : 4; ex = 1.4; warm = .8; sat = 1.4; ap = Math.floor(t) >= 9 ? .5 : .15; }
  CINE.draw(WD.scene, WD.camera, {focus: f, aperture: ap, exposure: ex, warm, sat, bloom: .25});
}}];
REEL({scenes: S8, file: 8, tag: 'STORY', accent: '#c7372f', capBox: 'rgba(0,0,0,0)', capMax: 2, capLen: 12, capSize: 76, capY: 1500, tail: 1.8});
startPlayer(() => buildWorld());
