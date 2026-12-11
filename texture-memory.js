// Keep original texture pixels. Bound decode concurrency and release CPU
// ImageBitmaps after their complete GPU upload, including all shared uses.
export function limitImageDecodes(imageLoader, limit=2, onProgress=()=>{}) {
 const original=imageLoader.load.bind(imageLoader);
 const queue=[];let active=0,completed=0;
 function pump(){
  while(active<limit&&queue.length){
   const {url,onLoad,onProgress:progress,onError}=queue.shift();active++;
   let finished=false;
   const finish=()=>{if(finished)return;finished=true;active--;completed++;onProgress(completed);pump();};
   try{
    original(url,image=>{try{onLoad(image);}finally{finish();}},progress,error=>{try{onError?.(error);}finally{finish();}});
   }catch(error){try{onError?.(error);}finally{finish();}}
  }
 }
 imageLoader.load=(url,onLoad,onProgress,onError)=>{queue.push({url,onLoad,onProgress,onError});pump();};
}

export async function uploadAndReleaseImages(scenes,renderer,{onProgress=()=>{},yieldTask=()=>new Promise(resolve=>setTimeout(resolve,0))}={}){
 const groups=new Map();
 for(const scene of scenes)scene.traverse(object=>{
  const materials=Array.isArray(object.material)?object.material:[object.material];
  for(const material of materials){
   if(!material)continue;
   for(const texture of Object.values(material)){
    if(!texture?.isTexture||!texture.image)continue;
    const image=texture.image;
    if(!groups.has(image))groups.set(image,new Set());
    groups.get(image).add(texture);
   }
  }
 });
 const gl=renderer.getContext();let completed=0;
 for(const [image,textures] of groups){
  if(gl.isContextLost())throw Error('Se perdió el contexto gráfico');
  // Samplers and color spaces are finalized by GLTFLoader before afterRoot.
  for(const texture of textures)renderer.initTexture(texture);
  // Wait for the upload to finish before freeing the source. This avoids
  // retaining all decoded PNGs alongside GPU textures and staging copies.
  gl.finish();
  if(gl.isContextLost()||gl.getError()===gl.OUT_OF_MEMORY)throw Error('No hay memoria gráfica suficiente');
  image.close?.();
  onProgress(++completed,groups.size);
  await yieldTask();
 }
 return completed;
}

export function installTextureMemoryPipeline(loader,renderer,onProgress){
 loader.register(parser=>({
  name:'MINVERSO_texture_memory',
  beforeRoot(){limitImageDecodes(parser.textureLoader,2,count=>onProgress('decode',count));},
  afterRoot(result){return uploadAndReleaseImages(result.scenes,renderer,{onProgress:(count,total)=>onProgress('upload',count,total)});}
 }));
}
