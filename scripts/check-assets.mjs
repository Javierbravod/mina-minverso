import {readFileSync,existsSync,statSync} from 'node:fs';
const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const assets=['mina-v10-descarga.glb'];
if(!source.includes(assets[0]))throw Error('Falta el modelo activo');
for(const asset of assets){const path=new URL('../assets/'+asset,import.meta.url);if(!existsSync(path))throw Error('Falta '+asset);const data=readFileSync(path);if(data.readUInt32LE(0)!==0x46546c67||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==data.length)throw Error('GLB inválido: '+asset);if(statSync(path).size>=100*1024*1024)throw Error('Archivo supera límite de GitHub: '+asset)}
// The FBX exporter can mistakenly interpret the crane's color maps as alpha.
// Solid crane surfaces must stay opaque so the boom, chassis and wheels render.
for(const asset of assets){
const craneData=readFileSync(new URL('../assets/'+asset,import.meta.url));
const craneDoc=JSON.parse(craneData.subarray(20,20+craneData.readUInt32LE(12)).toString('utf8'));
const trucks=craneDoc.nodes.filter(node=>node.mesh!=null && node.name?.startsWith('CAEX'));
if(trucks.length!==1 || trucks[0].name!=='CAEX 01')throw Error('La zona de descarga debe tener un solo CAEX');
for(const part of ['Wheels','Exterior','Interiors','ArmFront','ArmRear','Chassis']){
 const name='MI_MobileCrane_'+part+'.001';
 const material=craneDoc.materials.find(m=>m.name===name);
 if(!material||(material.alphaMode??'OPAQUE')!=='OPAQUE')throw Error('Material de grúa debe ser opaco: '+name);
}
// Version 8 keeps original-resolution PNGs outside the GLB. Validate every
// referenced file so a deployment cannot omit a texture or contain a JPEG.
for(const image of craneDoc.images??[]){
 if(!image.uri||!/^mina-v8-textures\/[a-f0-9]{64}\.png$/.test(image.uri))throw Error('Textura v8 debe ser PNG externo sin pérdida');
 const path=new URL('../assets/'+image.uri,import.meta.url);
 if(!existsSync(path))throw Error('Falta textura '+image.uri);
 const texture=readFileSync(path);
 if(texture.subarray(0,8).toString('hex')!=='89504e470d0a1a0a')throw Error('PNG inválido '+image.uri);
 if(texture.length>=100*1024*1024)throw Error('Textura supera límite de GitHub');
}
}
console.log('OK: modelo final completo, dentro del límite de GitHub y grúa opaca');
