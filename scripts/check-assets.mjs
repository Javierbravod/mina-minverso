import {readFileSync,existsSync,statSync} from 'node:fs';
const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const assets=[...source.matchAll(/asset:\s*'([^']+\.glb)'/g)].map(m=>m[1]);
if(assets.length!==7||new Set(assets).size!==7)throw Error('Se requieren siete versiones de modelo');
for(const asset of assets){const path=new URL('../assets/'+asset,import.meta.url);if(!existsSync(path))throw Error('Falta '+asset);const data=readFileSync(path);if(data.readUInt32LE(0)!==0x46546c67||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==data.length)throw Error('GLB inválido: '+asset);if(statSync(path).size>=100*1024*1024)throw Error('Archivo supera límite de GitHub: '+asset)}
console.log('OK: siete modelos GLB completos y dentro del límite de GitHub');
