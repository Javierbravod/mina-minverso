import {test} from 'node:test';
import assert from 'node:assert/strict';
import {limitImageDecodes,uploadAndReleaseImages} from '../texture-memory.js';

test('limits pending image decodes and continues after a failed image',()=>{
 const pending=[];const received=[];
 const loader={load(url,ok,progress,fail){pending.push({url,ok,fail});}};
 limitImageDecodes(loader,2);
 for(let i=0;i<5;i++)loader.load(String(i),image=>received.push(image),undefined,()=>received.push('error'));
 assert.deepEqual(pending.map(p=>p.url),['0','1']);
 pending[0].ok('image0');assert.equal(pending.length,3);
 pending[1].fail(Error('network'));assert.equal(pending.length,4);
 pending[2].ok('image2');assert.equal(pending.length,5);
 pending[3].ok('image3');pending[4].ok('image4');
 assert.deepEqual(received,['image0','error','image2','image3','image4']);
});

test('uploads all uses of a shared bitmap before closing it without resizing',async()=>{
 const events=[];
 const image={width:4096,height:4096,close(){events.push('close');}};
 const a={isTexture:true,image,name:'color'},b={isTexture:true,image,name:'other sampler'};
 const scene={traverse(fn){fn({material:[{map:a},{map:b,roughnessMap:b}]});fn({material:{map:a}});}};
 const gl={OUT_OF_MEMORY:1285,isContextLost:()=>false,finish(){events.push('finish');},getError:()=>0};
 const renderer={getContext:()=>gl,initTexture(texture){events.push(texture.name);}};
 assert.equal(await uploadAndReleaseImages([scene],renderer,{yieldTask:async()=>{}}),1);
 assert.deepEqual(events,['color','other sampler','finish','close']);
 assert.equal(image.width,4096);assert.equal(image.height,4096);
});

test('does not close source pixels when the upload fails',async()=>{
 let closed=false;
 const texture={isTexture:true,image:{close(){closed=true;}}};
 const scene={traverse(fn){fn({material:{map:texture}});}};
 const gl={OUT_OF_MEMORY:1285,isContextLost:()=>false,finish(){},getError:()=>1285};
 await assert.rejects(uploadAndReleaseImages([scene],{getContext:()=>gl,initTexture(){}},{yieldTask:async()=>{}}),/memoria/);
 assert.equal(closed,false);
});
