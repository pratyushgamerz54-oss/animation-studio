/* look-dev test (temporary) */
const S8 = [
{ tin: null, noHud: true, draw(t, d, s) { CINE.tick();
    WD.ind.forEach((p, i) => { p.root.position.set(-1.2 + i * 1.1, 0, -1 - i * .4); p.root.rotation.y = .35 - i * .15; p.pose({face: ['smile', 'proud', 'angry'][i], walk: i === 2 ? t * 6 : null, armR: i === 0 ? 2.2 : null}); });
    WD.fra.forEach((p, i) => { p.root.position.set(1.6 + i * 1.2, 0, -2.6 - i * .8); p.root.rotation.y = -.6; p.pose({face: ['smug', 'shock'][i]}); });
    WD.ball.position.set(.4, .12, -.2);
    const k = io(t / d); WD.camera.position.set(lerp(-1.2, .6, k), lerp(1.5, 1.7, k), lerp(5.6, 5.0, k)); WD.camera.lookAt(.3, 1.6, -1.5);
    CINE.draw(WD.scene, WD.camera, {focus: WD.ind[0].head, aperture: 1, exposure: 1.12, warm: 1});
  }}];
REEL({scenes: S8, file: 8, tag: 'STORY', accent: '#c7372f', capBox: 'rgba(0,0,0,0)', capMax: 2, capLen: 12, capSize: 76, capY: 1500, tail: 1.8});
startPlayer(() => buildWorld());
