// node extract.mjs in.glb out.glb SPEC
// SPEC: comma list. '*' = whole scene; 'Name' = keep that node (world transform baked);
//       'Name@x,y,z' (use ';' between coords: Name@0;2;0) = keep node and place its bbox bottom-centre at x,y,z;
//       '!Name' = drop that node.
//       'box:x0;x1;z0;z1' = keep every mesh node whose world bbox centre lies inside that x/z rectangle
//       (for packs where one prop is many unnamed pieces). Result is re-centred (x/z = 0, lowest point y = 0) and pruned.
import {NodeIO} from '@gltf-transform/core'; import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {getBounds, prune, dedup} from '@gltf-transform/functions';
const [inp,out,spec]=process.argv.slice(2);
const parts=spec.split(','); const excl=parts.filter(n=>n.startsWith('!')).map(n=>n.slice(1));
const keepSpec=parts.filter(n=>!n.startsWith('!'));
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc=await io.read(inp); const root=doc.getRoot();
const scenes=root.listScenes(); const sc=root.getDefaultScene()||scenes[0];
const holder=doc.createNode('model');
if(keepSpec[0]==='*'){ for(const c of sc.listChildren()){ sc.removeChild(c); holder.addChild(c);} }
else{
  const all=root.listNodes(); const keep=[];
  for(const s of keepSpec.filter(s=>s.startsWith('box:'))){ const [x0,x1,z0,z1]=s.slice(4).split(';').map(Number);
    for(const n of all){ if(!n.getMesh()||keep.some(k=>k[0]===n)) continue; const b=getBounds(n); const cx=(b.min[0]+b.max[0])/2, cz=(b.min[2]+b.max[2])/2;
      if(cx>=x0&&cx<=x1&&cz>=z0&&cz<=z1) keep.push([n,undefined]); } }
  for(const s of keepSpec.filter(s=>!s.startsWith('box:'))){ const [nm,pos]=s.split('@'); const n=all.find(x=>x.getName()===nm); if(!n){console.error('missing node',nm);process.exit(1);} keep.push([n,pos]); }
  for(const [n,pos] of keep){ const m=n.getWorldMatrix(); const p=n.getParentNode(); if(p) p.removeChild(n); else sc.removeChild(n); n.setMatrix(m); holder.addChild(n);
    if(pos){ const t=pos.split(';').map(Number); const b=getBounds(n); const tr=n.getTranslation();
      n.setTranslation([tr[0]+t[0]-(b.min[0]+b.max[0])/2, tr[1]+t[1]-b.min[1], tr[2]+t[2]-(b.min[2]+b.max[2])/2]); } }
  for(const c of sc.listChildren()) sc.removeChild(c);
}
for(const s of scenes) if(s!==sc) s.dispose();
for(const n of root.listNodes()) if(excl.includes(n.getName())) n.dispose();
for(const n of root.listNodes()) if(n.getCamera()) n.setCamera(null);
sc.addChild(holder);
const b=getBounds(holder); holder.setTranslation([-(b.min[0]+b.max[0])/2,-b.min[1],-(b.min[2]+b.max[2])/2]);
await doc.transform(prune({keepLeaves:false}), dedup());
for(const a of root.listAnimations()) if(a.listChannels().some(c=>!c.getTargetNode())) a.dispose();
await io.write(out,doc);
const b2=getBounds(sc); console.log(out.split('/').pop(), 'size', b2.max.map((v,k)=>(v-b2.min[k]).toFixed(2)).join('x'));
