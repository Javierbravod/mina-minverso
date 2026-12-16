import {deckGroups} from './decks.js';
import * as THREE from 'three';

// Index-only LOD built from this GLB's decoded Draco primitives.
// Reuse positions, UVs, normals and materials without another texture upload.
export function flightDetail(invalidate) {
 const levels=[];
 let moving=false;
 function select(active){
  moving=active;
  for(const [mesh,full,light] of levels)mesh.geometry=active?light:full;
  invalidate();
 }
 async function prepare(gltf){
  try{
   const res=await fetch('/assets/flight-v1.bin');
   if(!res.ok)throw Error(res.status);
   const data=new Uint32Array(await res.arrayBuffer());
   const lookup=new Map();
   gltf.scene.traverse(mesh=>{
    const id=gltf.parser.associations.get(mesh);
    if(mesh.isMesh&&id)lookup.set(id.meshes+'/'+id.primitives,mesh);
   });
   const ready=[];
   for(let i=0;i<data.length;){
    const [m,p,n,count,len,a,b,c]=data.subarray(i,i+8);i+=8;
    const mesh=lookup.get(m+'/'+p), full=mesh?.geometry, ix=full?.index?.array;
    if(!ix||full.attributes.position.count!==n||ix.length!==count||ix[0]!==a||ix[1]!==b||ix[2]!==c||!len||len%3||i+len>data.length)throw Error('Índices incompatibles');
    const light=new THREE.BufferGeometry();
    light.attributes=full.attributes;
    light.boundingBox=full.boundingBox;light.boundingSphere=full.boundingSphere;
    light.setIndex(new THREE.BufferAttribute(data.subarray(i,i+len),1));i+=len;
    if(full.userData.deckHeight)deckGroups(light,full.userData.deckHeight);
    ready.push([mesh,full,light]);
   }
   levels.push(...ready);select(moving);
  }catch(error){console.warn('Se mantiene el detalle completo',error)}
 }
 return {prepare,select};
}
