window.loadGLB=(b64,tex)=>new Promise(res=>{const T=THREE,raw=Uint8Array.from(atob(b64),c=>c.charCodeAt(0)),dv=new DataView(raw.buffer),n=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(raw.slice(20,20+n))),B=28+n;
const N={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},C={5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array};
const acc=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],K=C[a.componentType],c=N[a.type],s=v.byteStride||c*K.BYTES_PER_ELEMENT,o=B+(v.byteOffset||0)+(a.byteOffset||0),out=new K(a.count*c);
for(let k=0;k<a.count;k++)out.set(new K(raw.buffer.slice(o+k*s,o+k*s+c*K.BYTES_PER_ELEMENT)),k*c);return out};
const joints=new Set(j.skins[0].joints),nodes=j.nodes.map((d,i)=>{const o=joints.has(i)?new T.Bone():new T.Object3D();o.name='n'+i;if(d.matrix)new T.Matrix4().fromArray(d.matrix).decompose(o.position,o.quaternion,o.scale);else{if(d.translation)o.position.fromArray(d.translation);if(d.rotation)o.quaternion.fromArray(d.rotation);if(d.scale)o.scale.fromArray(d.scale)}return o});
const root=new T.Group();j.nodes.forEach((d,i)=>(d.children||[]).forEach(c=>nodes[i].add(nodes[c])));nodes.forEach(o=>{if(!o.parent)root.add(o)});
const p=j.meshes[0].primitives[0],A=p.attributes,g=new T.BufferGeometry(),at=(k,i,s,norm)=>g.setAttribute(k,new T.BufferAttribute(acc(i),s,norm));
at('position',A.POSITION,3);at('normal',A.NORMAL,3);at('uv',A.TEXCOORD_0,2);at('skinIndex',A.JOINTS_0,4);at('skinWeight',A.WEIGHTS_0,4,j.accessors[A.WEIGHTS_0].componentType!=5126);g.setIndex(new T.BufferAttribute(acc(p.indices),1));
const img=new Image();img.onload=()=>{const t=new T.Texture(img);t.flipY=false;t.encoding=T.sRGBEncoding;t.needsUpdate=true;
const mesh=new T.SkinnedMesh(g,new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.18,skinning:true}));mesh.frustumCulled=false;mesh.castShadow=true;
const mi=j.nodes.findIndex(d=>d.mesh===0);nodes[mi].add(mesh);root.updateMatrixWorld(true);
const ib=acc(j.skins[0].inverseBindMatrices),sk=new T.Skeleton(j.skins[0].joints.map(i=>nodes[i]),j.skins[0].joints.map((_,k)=>new T.Matrix4().fromArray(ib,k*16)));mesh.bind(sk,mesh.matrixWorld);
const clips={};j.animations.forEach(a=>{const tr=a.channels.map(c=>{const s=a.samplers[c.sampler],path={translation:'position',rotation:'quaternion',scale:'scale'}[c.target.path],K=path=='quaternion'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;return new K('n'+c.target.node+'.'+path,acc(s.input),acc(s.output))});clips[a.name]=new T.AnimationClip(a.name,-1,tr)});
res({root,mesh,sk,clips,mixer:new T.AnimationMixer(root)})};img.src='data:image/jpeg;base64,'+tex});

/* Yeni karakteri eskisinin yerine koyar; yüklenemezse eski Mango kalır */
loadGLB(MODEL,MODEL_TEX).then(M=>{
  const w=new THREE.Group(); w.scale.setScalar(1.172); w.position.y=-1.244; w.add(M.root);
  hero.children.forEach(c=>c.visible=false); hero.add(w);
  const run=M.mixer.clipAction(M.clips.Running), walk=M.mixer.clipAction(M.clips.Walking);
  let cur=walk.play(), last=performance.now();
  const step=now=>{ const dt=Math.max(0,Math.min(.05,(now-last)/1000)); last=now; requestAnimationFrame(step);
    if(state==='pause')return;
    const next=state==='menu'||state==='over'?walk:run;
    if(next!==cur){ next.reset().play(); cur.crossFadeTo(next,.2,false); cur=next }
    M.mixer.update(dt) };
  requestAnimationFrame(step);
});
