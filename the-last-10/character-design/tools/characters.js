/* THE LAST 10 — CH02–CH10 canon (as given) + design choices. CH01 Aarav is intentionally absent: his approved design is not redrawn. */
(function () {
const R = window.RIG;
let ZID = 0;
const zoom = (view, x, y, s) => ch => { const id = 'z' + (ZID++), k = ch.scale || 1;
  return `<clipPath id="${id}"><circle r="112"/></clipPath><g clip-path="url(#${id})"><rect x="-130" y="-130" width="260" height="260" fill="#f3ede3"/>${R.g(R.figure(ch, view), `scale(${s}) translate(${-x * k} ${-y * k})`)}</g><circle r="112" fill="none" stroke="#2b2321" stroke-width="2.5"/>`; };
const icon = fn => ch => `<circle r="112" fill="#f3ede3" stroke="#2b2321" stroke-width="2.5"/>` + fn(ch);
const BASE6 = [['neutral', 'Neutral'], ['happy', 'Happy'], ['surprised', 'Surprised'], ['angry', 'Angry'], ['sad', 'Sad']];

window.CAST = [
{ id: 'CH02', name: 'Dr. Meera', age: 32, role: 'Scientist', traits: 'Logical · intelligent', accentUI: '#1f8a8a',
  silhouette: 'Silhouette: compact bob + glasses, tailored teal blazer, straight upright posture',
  fem: 1, skin: '#d9a47e', eye: '#4a3226', lip: '#b5656a', hair: '#211b1d',
  hairStyle: {width: 7, top: 4, len: 26, flare: 3, fringe: 'side', coverSide: 26, strands: [[6, -46, 18, -30], [-18, -50, -10, -34]]},
  glasses: 1, glassesC: '#26262c',
  top: 'blazer', jacket: '#1f8a8a', collar: 'lapel', open: 1, inner: '#f1ece2', innerNeck: 1, lanyard: '#0f5c66', watch: '#cfd3d6',
  pants: '#3a3d46', shoes: '#262224', build: {sw: 50, ww: 33, hw: 41, arm: 12.5, leg: 18.5}, scale: .95, hem: -362,
  expressions: [...BASE6, ['analytical', 'Analytical (signature)']],
  gestures: [['open', 'Explaining'], ['point', 'Pointing out data'], ['fist', 'Resolve'], ['hold:tablet', 'Data pad']],
  callouts: [
    {title: 'Rectangular glasses', notes: ['Dark acetate frame', 'Lens tint: subtle cyan'], draw: icon(ch => R.g(R.glasses(ch, 'front'), 'scale(3.2) translate(0 0)'))},
    {title: 'Teal blazer', notes: ['Notched lapel, single-breasted', 'Matte wool, no shine'], draw: zoom('front', 0, -540, 2.2)},
    {title: 'Lab ID lanyard', notes: ['Teal strap, white card', 'Swings on fast turns'], draw: zoom('front', 0, -470, 2.6)},
    {title: 'Data pad', notes: ['Carried in left hand', 'Screen glow = scene light'], draw: icon(ch => R.g(R.gesture(ch, 'hold:tablet'), 'translate(0 40) scale(1.5)'))}]},

{ id: 'CH03', name: 'Kabir', age: 28, role: 'Engineer', traits: 'Sarcastic · practical', accentUI: '#e0902a',
  silhouette: 'Silhouette: messy spiky hair, boxy hoodie, heavy tool belt widens the hips',
  skin: '#c98f65', eye: '#3b2616', lip: '#a8615a', hair: '#5b3a24', stubble: 1,
  hairStyle: {width: 6, top: 10, len: -4, flare: 0, fringe: 'messy'},
  top: 'hoodie', jacket: '#8d9196', trim: '#ece9e1', open: 0, cuff: '#7c8085',
  pants: '#4f5040', pantsStyle: 'cargo', boots: 1, shoes: '#6b4a2e',
  belt: {c: '#5a3b22', pouches: 1, tools: 1, pouch: '#8a5f37'},
  build: {sw: 60, ww: 44, hw: 44, arm: 15, leg: 22}, scale: 1, hem: -352,
  expressions: [...BASE6, ['smirk', 'Sarcastic smirk (signature)']],
  gestures: [['open', 'Shrug / "seriously?"'], ['point', 'Pointing'], ['thumbs', 'Fixed it'], ['hold:wrench', 'Wrench grip']],
  callouts: [
    {title: 'Tool belt', notes: ['Leather, two pouches', 'Wrench + screwdriver'], draw: zoom('front', 0, -390, 2.1)},
    {title: 'Grey hoodie', notes: ['Heavy cotton, kangaroo pocket', 'Off-white drawstrings'], draw: zoom('front', 0, -520, 2)},
    {title: 'Work boots', notes: ['Scuffed brown leather', 'Thick dark sole'], draw: zoom('front', 22, -40, 2.6)},
    {title: 'Messy hair', notes: ['Spiky clumps, never neat', 'Light stubble'], draw: zoom('q', 0, -660, 2.1)}]},

{ id: 'CH04', name: 'Zoya', age: 24, role: 'Medical student', traits: 'Caring · brave', accentUI: '#c7362f',
  silhouette: 'Silhouette: high long ponytail, cropped red bomber, stethoscope loop',
  fem: 1, skin: '#e0b08c', eye: '#5a3b26', lip: '#c0656f', hair: '#2a1b18',
  hairStyle: {width: 4, top: 8, len: -2, flare: 0, fringe: 'sidebang', tail: 'pony', tie: '#c0302b'},
  top: 'bomber', jacket: '#c7362f', trim: '#7a1e1c', collar: 'rib', open: 1, inner: '#f5f2ea', innerNeck: 1, cuff: '#7a1e1c', stethoscope: '#2d3a4a', watch: '#e9e5dc',
  pants: '#3d5a86', pantsStyle: 'jeans', shoes: '#ecebe6', sole: '#c9c6bd',
  build: {sw: 48, ww: 32, hw: 41, arm: 12.5, leg: 18.5}, scale: .94, hem: -380,
  expressions: [...BASE6, ['concerned', 'Concerned (signature)']],
  gestures: [['open', 'Calming'], ['point', 'Directing'], ['fist', 'Brave'], ['hold:bandage', 'First aid']],
  callouts: [
    {title: 'Stethoscope', notes: ['Worn around the neck', 'Silver chest piece'], draw: zoom('front', 0, -540, 2.2)},
    {title: 'Red bomber', notes: ['Cropped, ribbed hem & cuffs', 'Dark-red rib trim'], draw: zoom('front', 0, -400, 2)},
    {title: 'High ponytail', notes: ['Red hair tie', 'Swings — secondary motion'], draw: zoom('side', -30, -650, 2.1)},
    {title: 'Sneakers', notes: ['White canvas', 'Grey sole'], draw: zoom('front', 20, -40, 2.6)}]},

{ id: 'CH05', name: 'Ryan', age: 30, role: 'Former astronaut', traits: 'Calm · observant', accentUI: '#3a6fb8',
  silhouette: 'Silhouette: neat short hair, broad squared shoulders, blue flight jacket with patches',
  skin: '#b98563', eye: '#3a2a20', lip: '#9e5e56', hair: '#1c1716', nameTag: 'RYAN',
  hairStyle: {width: 3, top: 6, len: -6, flare: 0, fringe: 'part', strands: [[4, -50, 20, -40], [-8, -50, -24, -40]]},
  top: 'flight', jacket: '#2f5d9e', trim: '#1d2c4a', collar: 'rib', open: 0, cuff: '#1d2c4a', patch: '#d8c27a', sleevePatch: '#c43f2f', dogtag: 1, watch: '#d0d3d6',
  pants: '#262c3d', boots: 1, shoes: '#2a2422',
  build: {sw: 62, ww: 44, hw: 43, arm: 15.5, leg: 22}, scale: 1.02, hem: -360,
  expressions: [...BASE6, ['calmfocus', 'Calm focus (signature)']],
  gestures: [['open', 'Steady'], ['point', 'Observing'], ['fist', 'Ready'], ['peace', 'Two-finger signal']],
  callouts: [
    {title: 'Mission patch', notes: ['Fictional mission emblem', 'Embroidered, gold border'], draw: zoom('front', -38, -500, 3)},
    {title: 'Flight jacket', notes: ['Navy rib collar & hem', 'Name tag: RYAN'], draw: zoom('front', 0, -520, 2)},
    {title: 'Dog tag', notes: ['Steel chain, under collar', 'Keepsake from service'], draw: zoom('front', 0, -570, 3.2)},
    {title: 'Flight boots', notes: ['Dark leather', 'Laced, mid-calf'], draw: zoom('front', 22, -50, 2.4)}]},

{ id: 'CH06', name: 'Ananya', age: 26, role: 'Journalist', traits: 'Curious · determined', accentUI: '#b8742f',
  silhouette: 'Silhouette: shoulder-length wavy hair, field jacket, camera strap diagonal',
  fem: 1, skin: '#c88f6b', eye: '#4a3020', lip: '#b0605f', hair: '#3a2219',
  hairStyle: {width: 9, top: 6, len: 62, flare: 6, fringe: 'center', coverSide: 62, strands: [[-30, -30, -40, 20], [30, -30, 40, 20], [10, -48, 18, -30]]},
  top: 'field', jacket: '#8a5a36', collar: 'shirt', open: 1, inner: '#5d6b4f', innerNeck: 1, pockets: 1, camera: 1, strap: '#2f2420',
  pants: '#2f3340', pantsStyle: 'jeans', boots: 1, shoes: '#4a3424',
  build: {sw: 49, ww: 33, hw: 41, arm: 12.5, leg: 18.5}, scale: .95, hem: -350,
  expressions: [...BASE6, ['curious', 'Curious (signature)']],
  gestures: [['open', 'Asking'], ['point', 'Look there'], ['fist', 'Determined'], ['hold:camera', 'Shooting']],
  callouts: [
    {title: 'Camera', notes: ['Compact mirrorless', 'Red record dot'], draw: icon(ch => R.cameraIcon(0, 0, 2.4))},
    {title: 'Brown field jacket', notes: ['Waxed cotton', 'Two flap chest pockets'], draw: zoom('front', 0, -510, 2)},
    {title: 'Camera strap', notes: ['Worn cross-body', 'Stitched webbing'], draw: zoom('front', -20, -440, 2.2)},
    {title: 'Wavy hair', notes: ['Centre part, to shoulders', 'Loose, moves with wind'], draw: zoom('q', 0, -640, 2)}]},

{ id: 'CH07', name: 'Dev', age: 35, role: 'Survival expert', traits: 'Tough · responsible', accentUI: '#6b7d3f',
  silhouette: 'Silhouette: widest frame of the group, full beard, backpack + rope coil',
  skin: '#a8724f', eye: '#2e2018', lip: '#8e5148', hair: '#1f1814', beard: 1, beardC: '#211915', browW: 4.4,
  hairStyle: {width: 2, top: 3, len: -8, flare: 0, fringe: 'buzz', strands: []},
  top: 'utility', jacket: '#5a6b3a', collar: 'shirt', open: 1, inner: '#3d3a33', innerNeck: 1, pockets: 1, hipPockets: 1, rolled: 1, pack: '#4b5a34', rope: 1,
  pants: '#5b4a36', pantsStyle: 'cargo', boots: 1, shoes: '#3b2a1e',
  belt: {c: '#3a2c1f', radio: 1},
  build: {sw: 70, ww: 50, hw: 48, arm: 17.5, leg: 24}, scale: 1.05, hem: -352,
  expressions: [...BASE6, ['commanding', 'Commanding (signature)']],
  gestures: [['halt', 'Stop / hold'], ['point', 'Go that way'], ['fist', 'Tough'], ['hold:radio', 'Radio check']],
  callouts: [
    {title: 'Backpack harness', notes: ['Olive, chest-strap clip', 'Pack reads in every view'], draw: zoom('front', 0, -520, 2)},
    {title: 'Rolled sleeves', notes: ['Forearms always visible', 'Shows he does the work'], draw: zoom('front', 74, -420, 2.2)},
    {title: 'Rope coil', notes: ['Over left shoulder', 'Natural hemp colour'], draw: zoom('front', -38, -536, 2.4)},
    {title: 'Full beard', notes: ['Short, dense, shaped', 'Hides mouth corners — lips stay readable'], draw: zoom('q', 0, -640, 2.1)}]},

{ id: 'CH08', name: 'Ishaan', age: 19, role: 'Tech expert', traits: 'Smart · impulsive', accentUI: '#26b6e8',
  silhouette: 'Silhouette: big curly hair, slim frame, headphones round the neck',
  skin: '#d2a07a', eye: '#3a2617', lip: '#a8615e', hair: '#1d1513',
  hairStyle: {width: 12, top: 16, len: -2, flare: 0, fringe: 'curly', curly: 1, strands: []},
  top: 'hoodie', jacket: '#25252b', trim: '#39d0ff', open: 0, cuff: '#1b1b20', headphones: '#34353d', accent: '#39d0ff', watch: '#39d0ff',
  pants: '#5a5d66', shoes: '#e9e7e2', sole: '#39b8e0',
  build: {sw: 51, ww: 37, hw: 38, arm: 12, leg: 17.5}, scale: .98, hem: -352,
  expressions: [...BASE6, ['excited', 'Excited (signature)']],
  gestures: [['point', 'Got it!'], ['thumbs', 'Hacked'], ['peace', 'Peace'], ['open', 'Wait, wait']],
  callouts: [
    {title: 'Headphones', notes: ['Around the neck, cyan glow', 'Never on the ears in dialogue'], draw: zoom('front', 0, -585, 2.6)},
    {title: 'Black hoodie', notes: ['Cyan drawstrings', 'Slightly oversized'], draw: zoom('front', 0, -470, 1.8)},
    {title: 'Curly hair', notes: ['Volume: 1.2× skull width', 'Curls bounce on impulsive moves'], draw: zoom('front', 0, -670, 1.8)},
    {title: 'Sneakers', notes: ['Off-white, cyan sole', 'Smartwatch on left wrist'], draw: zoom('front', 19, -36, 2.6)}]},

{ id: 'CH09', name: 'Sara', age: 27, role: 'Geologist', traits: "Understands Earth's geological structures", accentUI: '#2f7f78',
  silhouette: 'Silhouette: tied-back low bun, beige field jacket, rock hammer at hip',
  fem: 1, skin: '#d6a580', eye: '#4d3a22', lip: '#b4686a', hair: '#4a2e1f', freckles: 1,
  hairStyle: {width: 3, top: 5, len: -2, flare: 0, fringe: 'swept', tail: 'bun', tie: '#2f6f6a', strands: [[6, -48, 20, -36], [-8, -48, -22, -36]]},
  top: 'field', jacket: '#c8b48a', collar: 'shirt', open: 1, inner: '#2f7f78', innerNeck: 1, pockets: 1, loupe: 1,
  pants: '#8a7a58', pantsStyle: 'cargo', boots: 1, shoes: '#6a4a30',
  belt: {c: '#5a4030', hammer: 1},
  build: {sw: 50, ww: 34, hw: 42, arm: 13, leg: 19}, scale: .96, hem: -352,
  expressions: [...BASE6, ['fascinated', 'Fascinated (signature)']],
  gestures: [['open', 'Explaining strata'], ['point', 'Fault line here'], ['fist', 'Focused'], ['hold:rock', 'Rock sample']],
  callouts: [
    {title: 'Rock hammer', notes: ['Steel head, wood handle', 'Hangs on right hip'], draw: zoom('front', 34, -370, 2.2)},
    {title: 'Hand lens', notes: ['10× loupe on a cord', 'Used in close-ups'], draw: zoom('front', 2, -510, 3.2)},
    {title: 'Beige field jacket', notes: ['Canvas, sample pockets', 'Teal tee underneath'], draw: zoom('front', 0, -500, 2)},
    {title: 'Low bun', notes: ['Hair always tied for fieldwork', 'Teal hair tie'], draw: zoom('side', -30, -650, 2.1)}]},

{ id: 'CH10', name: 'Vikram', age: 42, role: 'Security chief', traits: 'Disciplined · protective', accentUI: '#8a95a8',
  silhouette: 'Silhouette: tallest, straight military stance, dark uniform, duty belt',
  skin: '#b07a55', eye: '#2c2119', lip: '#8f5650', hair: '#3b3836', browC: '#5a5754', lines: 1, earpiece: 1,
  hairStyle: {width: 2, top: 4, len: -8, flare: 0, fringe: 'recede', grey: '#c4c1ba', strands: [[0, -52, 18, -44]]},
  top: 'uniform', jacket: '#232a36', collar: 'mandarin', open: 0, button: '#7d8590', badge: '#c9a54a', backText: 'SECURITY', backTextBg: '#3a4352', backTextC: '#e8e4da',
  pants: '#1e232d', boots: 1, shoes: '#141414',
  belt: {c: '#14161a', radio: 1, torch: 1},
  build: {sw: 66, ww: 50, hw: 46, arm: 16.5, leg: 23.5}, scale: 1.04, hem: -352,
  expressions: [...BASE6, ['stern', 'Stern (signature)']],
  gestures: [['halt', 'Halt'], ['point', 'Command'], ['fist', 'Discipline'], ['hold:flashlight', 'Sweep light']],
  callouts: [
    {title: 'Chief badge', notes: ['Brass shield on chest', 'SECURITY name strip'], draw: zoom('front', 20, -515, 2.6)},
    {title: 'Earpiece', notes: ['Coiled wire into collar', 'Always on'], draw: zoom('side', -8, -640, 2.6)},
    {title: 'Duty belt', notes: ['Radio + torch, no firearm', 'Matte black webbing'], draw: zoom('front', 0, -390, 2.1)},
    {title: 'Salt-and-pepper hair', notes: ['Grey at the temples', 'Slight recession, forehead lines'], draw: zoom('front', 0, -670, 2.2)}]}
];
})();
