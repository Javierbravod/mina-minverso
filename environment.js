import * as THREE from 'three';

export function setupSky(scene,refresh){
 const canvas=document.createElement('canvas');
 canvas.width=2;
 canvas.height=1024;
 const ctx=canvas.getContext('2d');
 const gradient=ctx.createLinearGradient(0,0,0,1024);
 for(const [height,color] of [[0,'#528fc7'],[.28,'#afd3ee'],[.53,'#f2e6d4'],[1,'#a99884']])gradient.addColorStop(height,color);
 ctx.fillStyle=gradient;
 ctx.fillRect(0,0,2,1024);
 const sky=new THREE.CanvasTexture(canvas);
 sky.colorSpace=THREE.SRGBColorSpace;
 const toggle=document.getElementById('sky');
 try{toggle.checked=localStorage.getItem('mina-sky')!=='off';}catch{}
 function apply(){
  scene.background=toggle.checked?sky:new THREE.Color('#0a0d36');
  refresh();
 }
 toggle.onchange=()=>{
  try{localStorage.setItem('mina-sky',toggle.checked?'on':'off');}catch{}
  apply();
 };
 apply();
}

// Load the geometry first. Share one GPU upload per PNG and release each
// decoded bitmap before requesting the next one.
export function streamSurfaces(loader,renderer){
 const jobs=new Map();
 loader.register(parser=>({
  name:'MinversoSurfaces',
  beforeRoot(){
   for(const mat of parser.json.materials){
    const pbr=mat.pbrMetallicRoughness;
    for(const [owner,key,slots] of [[pbr,'baseColorTexture',['map']],[mat,'normalTexture',['normalMap']],[pbr,'metallicRoughnessTexture',['metalnessMap','roughnessMap']]]){
     const ref=owner?.[key];
     if(!ref)continue;
     const uri=parser.json.images[parser.json.textures[ref.index].source].uri;
     if(!jobs.has(uri))jobs.set(uri,[]);
     jobs.get(uri).push({name:mat.name,slots,ref});
     delete owner[key];
    }
   }
  }
 }));
 return async(materials,progress)=>{
  let done=0,failed=0;
  const gl=renderer.getContext();
  const ordered=[...jobs].sort((a,b)=>Number(b[1][0].slots[0]==='map')-Number(a[1][0].slots[0]==='map'));
  const pending=new Map();
  async function download(uri){
   const response=await fetch('/assets/'+uri,{signal:AbortSignal.timeout(60000)});
   if(!response.ok)throw Error('HTTP '+response.status);
   return response.blob();
  }
  for(const [uri,uses] of ordered){
   for(const [url] of ordered.slice(done,done+4)){
    if(!pending.has(url))pending.set(url,download(url).catch(()=>null));
   }
   if(gl.isContextLost())return;
   let bitmap;
   try{
    const blob=await pending.get(uri);
    pending.delete(uri);
    if(!blob)throw Error('Descarga de textura');
    bitmap=await createImageBitmap(blob,{colorSpaceConversion:'none',premultiplyAlpha:'none'});
    const tex=new THREE.Texture(bitmap);
    tex.flipY=false;
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
    if(uses[0].slots[0]==='map')tex.colorSpace=THREE.SRGBColorSpace;
    tex.needsUpdate=true;
    renderer.initTexture(tex);
    if(gl.getError()!==gl.NO_ERROR){tex.dispose();throw Error('GPU');}
    for(const {name,slots,ref} of uses)for(const m of materials)if(m.name===name){
     for(const slot of slots)m[slot]=tex;
     if(slots.includes('metalnessMap'))m.metalness=m.roughness=1;
     if(slots.includes('normalMap'))m.normalScale.set(ref.scale??1,-(ref.scale??1));
     m.needsUpdate=true;
    }
   }catch(error){failed++;console.warn(uri,error);}
   finally{bitmap?.close();}
   progress(++done,jobs.size,failed);
   await new Promise(resolve=>setTimeout(resolve,10));
  }
 };
}
