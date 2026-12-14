import {setupSky,streamSurfaces} from './environment.js';
import {parseCommand} from './commands.js';
import {installTextureMemoryPipeline} from './texture-memory.js';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
const $=id=>document.getElementById(id);
const versions = {
 '9': {name:'Versión 9 · Planta', asset: 'mina-v9-planta.glb'},
  '8': { name: 'Versión 8 · CAEX', asset: 'mina-v8-caex.glb' },
  '1': { name: 'Versión 1', asset: 'mina-v1.glb' },
  '2': { name: 'Versión 2 · B2', asset: 'mina-v2-b2.glb' },
  '3': { name: 'Versión 3 · CH4', asset: 'mina-v3-ch4.glb' },
  '4': { name: 'Versión 4 · Chancador', asset: 'mina-v4-chancador.glb' },
  '5': { name: 'Versión 5 · Texturas', asset: 'mina-v5-chancador.glb' },
  '7': { name: 'Versión 7', asset: 'mina-v7-chancador.glb' },
  '6': { name: 'Versión 6', asset: 'mina-v6-chancador.glb' },
};
const requestedVersion = new URLSearchParams(location.search).get('version');
const version = Object.hasOwn(versions, requestedVersion) ? requestedVersion : '7';
const { name: versionName, asset } = versions[version];
if (['5','6','7','8','9'].includes(version)) {
  $('model-heading').textContent='Chancador completo';
  $('model-description').textContent='Terreno, muros, equipos y grúa móvil con las texturas del paquete Unity.';
  $('source-name').textContent=version === '6'
    ? 'Chancador_Completo_correccion.unitypackage'
    : 'Chancador_Completo.unitypackage';
}
if (version === '7') $('source-name').textContent='Chancador_Completov2.unitypackage';
if (version === '8') {
  $('source-name').textContent='Chancador_Completov3.unitypackage';
  $('model-description').textContent='Planta, grúa móvil y dos camiones CAEX. Vista de prueba de la entrega de Estela.';
  $('caex-tools').hidden=false;
}
if(version==='9'){
 $('source-name').textContent='Chancador_Completov4.unitypackage';
 $('model-description').textContent='Chancador primario, sistema eléctrico, grúa móvil y dos camiones CAEX.';
 $('caex-tools').hidden=false;
}
if (version === '4') {
  $('model-heading').textContent='Chancador en su terreno';
  $('model-description').textContent='Terreno texturizado, muros y grúa móvil.';
  $('source-name').textContent='Chancador_Completo';
}
if (version === '3') {
  $('model-description').textContent = 'Modelo mecánico CH4.';
  $('source-name').textContent = 'CHCO-0220-MEC-MOD-00001_CH4';
}
document.title='Mina · '+versionName;
$('version-label').textContent=versionName.toUpperCase();
document.querySelectorAll('[data-version]').forEach(a=>{a.classList.toggle('active',a.dataset.version===version);if(a.dataset.version===version)a.setAttribute('aria-current','page');});
if(version==='1'){$('model-heading').innerHTML='El terreno,<br>desde otra perspectiva.';$('model-description').textContent='Topografía y muros del modelo original.';$('source-name').textContent='CHCO-0220-CL-MOD-00001_CH4';}
window.minaVersion=version;

const scene=new THREE.Scene();scene.background=new THREE.Color('#0a0d36');
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,100000);
function createRenderer(){let lastError;for(const options of [{antialias:true,powerPreference:'default'},{antialias:false,powerPreference:'default'}]){try{return new THREE.WebGLRenderer(options);}catch(error){lastError=error;}}throw new Error('WebGL no está disponible. Cierra las pestañas del visor y reinicia completamente el navegador. Si persiste, comprueba la aceleración gráfica en su configuración.',{cause:lastError});}
const renderer=createRenderer();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<=700?1.5:1.7));renderer.localClippingEnabled=true;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;$('viewer').appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.08;controls.screenSpacePanning=true;
// Rendimiento: se dibuja solo cuando algo cambia y se baja la resolución mientras se orbita.
const maxPR=Math.min(devicePixelRatio,innerWidth<=700?1.5:1.7);let curPR=maxPR,dirty=true,restoreTimer;
let graphicsFailed=false;
function showGraphicsError(){
 graphicsFailed=true;dirty=false;window.minaReady=false;
 $('loading').style.display='grid';
 $('load-text').textContent='El visor perdió la conexión con la tarjeta gráfica. Vuelve a cargar el modelo.';
 $('progress').parentElement.hidden=true;$('load-retry').hidden=false;
}
renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();showGraphicsError();});
// Released CPU bitmaps cannot recreate textures after a context reset.
renderer.domElement.addEventListener('webglcontextrestored',showGraphicsError);
function setPR(v){if(Math.abs(v-curPR)<.01)return;curPR=v;renderer.setPixelRatio(v);renderer.setSize(innerWidth,innerHeight);dirty=true;}
controls.addEventListener('change',()=>{dirty=true;});
controls.addEventListener('start',()=>{clearTimeout(restoreTimer);if(maxPR>1.05)setPR(Math.max(1,maxPR*.62));});
controls.addEventListener('end',()=>{clearTimeout(restoreTimer);restoreTimer=setTimeout(()=>setPR(maxPR),280);});
['click','input','change','keyup'].forEach(t=>addEventListener(t,()=>{dirty=true;},true));
const matCache=new Map(),allMats=new Set();let clipOn=false;
scene.add(new THREE.HemisphereLight(0xe8f3ff,0x515848,1.3));const sun=new THREE.DirectionalLight(0xfff6e7,2.0);sun.position.set(1,2,1);scene.add(sun);const fill=new THREE.DirectionalLight(0x9bbbd7,.7);fill.position.set(-1,.4,-1);scene.add(fill);
const draco=new DRACOLoader().setDecoderPath('/vendor/draco/');const loader=new GLTFLoader().setDRACOLoader(draco);
draco.setWorkerLimit(2);
const loadSurfaces=version==='9'?streamSurfaces(loader,renderer):null;
if(version==='9')setupSky(scene,()=>{dirty=true;});
else $('sky').parentElement.remove();
if(version==='8')installTextureMemoryPipeline(loader,renderer,(phase,count,total)=>{
 if(graphicsFailed)return;
 $('load-text').textContent=phase==='decode'?`Cargando texturas originales · ${count}`:`Preparando vista · ${count} de ${total}`;
});
let model,box,center,size,distance,meshes=[];const plane=new THREE.Plane(new THREE.Vector3(0,-1,0),1e8);
function offset(){camera.setViewOffset(innerWidth,innerHeight,innerWidth>700?-145:0,0,innerWidth,innerHeight);}offset();
function view(type='perspective'){if(!model)return;controls.target.copy(center);const offsets={perspective:new THREE.Vector3(1,.65,1),top:new THREE.Vector3(0,1,.0001),front:new THREE.Vector3(0,.12,1)};camera.position.copy(center).add(offsets[type].normalize().multiplyScalar(distance*Math.max(1,1/camera.aspect)*(innerWidth<=700?.5:1)));camera.up.set(0,1,0);camera.lookAt(center);controls.update();document.querySelectorAll('[data-view]').forEach(b=>{
 const active=b.dataset.view===type;
 b.classList.toggle('active',active);
 b.setAttribute('aria-pressed',String(active));
 });}
const onModel=gltf=>{model=gltf.scene;scene.add(model);const completeBox=new THREE.Box3().setFromObject(model);box=new THREE.Box3();model.traverse(o=>{if((o.isMesh||o.isLine)&&o.userData.layer==='Topografía')box.expandByObject(o);});if(box.isEmpty())box.copy(completeBox);center=box.getCenter(new THREE.Vector3());size=box.getSize(new THREE.Vector3());distance=Math.max(...size.toArray())/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.25;camera.near=Math.max(distance/10000,.01);camera.far=Math.max(distance*30,completeBox.getSize(new THREE.Vector3()).length()*3);camera.updateProjectionMatrix();controls.minDistance=distance*.002;controls.maxDistance=distance*8;
model.traverse(o=>{if(o.isMesh||o.isLine){meshes.push(o);o.visible=true;let layer=o.userData.layer;for(let p=o.parent;!layer&&p;p=p.parent){if(p.userData.layer)layer=p.userData.layer;else if(/muro/i.test(p.name))layer='Muros';}o.userData.layer=layer||(version==='1'?'Topografía':'Otros elementos');const original=Array.isArray(o.material)?o.material:[o.material];const mats=original.map(m0=>{const key=m0.uuid+'|'+o.userData.layer;let m=matCache.get(key);if(!m){m=m0.clone();if(version==='1'&&m.color)m.color.set(o.userData.layer==='Muros'?'#aeb8bf':'#84907c');if(o.isMesh)m.side=THREE.DoubleSide;if('metalness' in m&&!m.metalnessMap)m.metalness=0;if('roughness' in m&&!m.roughnessMap)m.roughness=.9;matCache.set(key,m);allMats.add(m);}return m;});o.material=Array.isArray(o.material)?mats:mats[0];}});
const counts=new Map();meshes.forEach(o=>counts.set(o.userData.layer,(counts.get(o.userData.layer)||0)+(o.userData.elementCount??1)));
const order=['Topografía','Muros','Electricidad','Estructuras','Piping','Equipos y modelo CH4','Grúa móvil','CAEX 01','CAEX 02','Otros elementos'];
const colors={'Topografía':'#b7c3aa','Muros':'#b7c9d8','Electricidad':'#f3d45c','Estructuras':'#61c9d9','Piping':'#fa8a76','Equipos y modelo CH4':'#b79be4','Grúa móvil':'#f0ad1a','CAEX 01':'#fb8e52','CAEX 02':'#05f2db','Otros elementos':'#aabac1'};
$('layers').replaceChildren();for(const name of order.filter(n=>counts.has(n))){const label=document.createElement('label');label.className='layer';const text=document.createElement('span');const dot=document.createElement('i');dot.className='dot';dot.style.background=colors[name];text.append(dot,document.createTextNode(name));const count=document.createElement('small');count.className='layer-count';count.textContent=counts.get(name).toLocaleString('es-CL');text.append(count);const input=document.createElement('input');input.type='checkbox';input.checked=true;input.dataset.layer=name;input.onchange=()=>{
  meshes.forEach(o=>{if(o.userData.layer===name)o.visible=input.checked;});
  syncLayerStatus();
 };label.append(text,input);$('layers').append(label);}
syncLayerStatus();setCut(100);view();
if(graphicsFailed||renderer.getContext().isContextLost()){showGraphicsError();return;}
renderer.render(scene,camera);
if(renderer.getContext().isContextLost()){showGraphicsError();return;}
$('loading').style.display='none';$('status').textContent=`${versionName} · ${[...counts.values()].reduce((a,b)=>a+b,0).toLocaleString('es-CL')} elementos`;window.minaReady=true;window.minaModel=model;window.minaLayers=Object.fromEntries(counts);dirty=true;
if(loadSurfaces){
 const status=$('status').textContent;
 loadSurfaces(allMats,(done,total,failed)=>{
  dirty=true;
  $('status').textContent=done<total?'Texturas · '+done+' de '+total:failed?'Texturas pendientes · '+failed:status;
 });
}
};
const onLoadError=error=>{console.error(error);$('load-text').textContent='No se pudo cargar el modelo. Vuelve a intentar para cargar la escena.';$('progress').parentElement.hidden=true;$('load-retry').hidden=false;};
// La descarga arranca en el <head> (window.__glb) en paralelo con los módulos JS.
(async()=>{try{
 let res=await window.__glb;if(!res||!res.ok)res=await fetch('/assets/'+asset);if(!res.ok)throw new Error('HTTP '+res.status);
 const total=Number(res.headers.get('content-length'))||0;let buf;
 if(res.body&&total){const reader=res.body.getReader(),parts=[];let got=0;for(;;){const {done,value}=await reader.read();if(done)break;parts.push(value);got+=value.length;const percent=Math.min(100,Math.round(got/total*100));$('progress').style.width=percent+'%';$('load-text').textContent=percent>=100?'Preparando superficies…':`Cargando modelo · ${percent}%`;}buf=await new Blob(parts).arrayBuffer();}
 else buf=await res.arrayBuffer();
 $('load-text').textContent='Preparando superficies…';
 loader.parse(buf,'/assets/',onModel,onLoadError);
}catch(e){onLoadError(e);}})();
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>view(b.dataset.view));
$('reset').onclick=$('quick-fit').onclick=()=>view();
$('load-retry').onclick=()=>location.reload();
$('wire').onchange=e=>allMats.forEach(m=>m.wireframe=e.target.checked);
$('section').oninput=e=>{$('cut-range').value=e.target.value;if(!box)return;const t=Number(e.target.value)/100;plane.constant=t===1?1e9:box.min.y+size.y*t;const wantClip=t<1;if(wantClip!==clipOn){clipOn=wantClip;allMats.forEach(m=>{m.clippingPlanes=wantClip?[plane]:null;});}$('section-value').textContent=t===1?'Completo':Math.round(t*100)+'%';$('cut-value').textContent=$('section-value').textContent;
 $('cut-toggle').classList.toggle('has-cut',wantClip);
 for(const id of ['section','cut-range'])$(id).setAttribute('aria-valuetext',t===1?'Modelo completo':$('cut-value').textContent);
 document.querySelectorAll('[data-cut]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.cut)===Number(e.target.value))));};
function setCut(v){$('section').value=v;$('section').dispatchEvent(new Event('input'));}
$('cut-range').oninput=e=>setCut(e.target.value);
document.querySelectorAll('[data-cut]').forEach(b=>b.onclick=()=>setCut(b.dataset.cut));
$('cut-toggle').onclick=()=>{const open=$('cut-panel').hidden;$('cut-panel').hidden=!open;$('cut-toggle').setAttribute('aria-expanded',String(open));};
$('fullscreen').onclick=async()=>{
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else await document.documentElement.requestFullscreen();
 }catch(error){console.warn('No se pudo cambiar la pantalla completa',error);}
};
document.addEventListener('fullscreenchange',()=>{
 const active=Boolean(document.fullscreenElement);
 $('fullscreen').setAttribute('aria-pressed',String(active));
 $('fullscreen').setAttribute('aria-label',active?'Salir de pantalla completa':'Pantalla completa');
});
const raycaster=new THREE.Raycaster();let down;renderer.domElement.addEventListener('pointerdown',e=>down={x:e.clientX,y:e.clientY});renderer.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>5||!model)return;raycaster.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),camera);const hit=raycaster.intersectObjects(meshes,false).find(h=>h.object.visible&&h.point.y<=plane.constant);if(hit){const sel=$('selection');sel.hidden=false;const nm=hit.object.name.replace(/^.*\//,'').replace(/^(MI?_)/,'').replace(/[._]+/g,' ').trim();const l=document.createElement('b');l.textContent=hit.object.userData.layer;const n=document.createElement('span');n.textContent=nm&&nm!==hit.object.userData.layer?nm:'';sel.replaceChildren(l,...(n.textContent?[n]:[]));}else $('selection').hidden=true;});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;offset();camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);dirty=true;});
renderer.setAnimationLoop(()=>{if(graphicsFailed)return;controls.update();if(dirty){dirty=false;renderer.render(scene,camera);}});

$('panel-toggle').onclick=()=>{const open=document.body.classList.toggle('controls-open');$('panel-toggle').setAttribute('aria-expanded',String(open));};

const commandPanel=$('commands-panel');
function toggleCommands(open){commandPanel.hidden=!open;$('commands-toggle').setAttribute('aria-expanded',String(open));if(open&&!matchMedia('(max-width:700px)').matches)$('command-input').focus();}
$('commands-toggle').onclick=()=>toggleCommands(commandPanel.hidden);
$('commands-close').onclick=()=>{toggleCommands(false);syncSheetState();$('commands-toggle').focus();};
$('layers-close').onclick=()=>{closeSheets();syncSheetState();$('panel-toggle').focus();};
if(version==='1'){$('command-isolate').dataset.command='solo muros';$('command-isolate').textContent='Solo muros';$('command-input').placeholder='Ej.: solo muros';}
function setLayer(input,checked){input.checked=checked;input.dispatchEvent(new Event('change'));}
function syncLayerStatus(){
 const inputs=[...$('layers').querySelectorAll('[data-layer]')];
 const active=inputs.filter(input=>input.checked).length;
 $('layer-status').textContent=active+' de '+inputs.length+' visibles';
 $('show-layers').disabled=active===inputs.length;
}
$('show-layers').onclick=()=>{
 $('layers').querySelectorAll('[data-layer]:not(:checked)').forEach(input=>setLayer(input,true));
 $('layers').querySelector('[data-layer]')?.focus({preventScroll:true});
};
document.querySelectorAll('[data-caex]').forEach(button=>button.onclick=()=>{
 if(!model)return;
 const target=button.dataset.caex;
 document.querySelectorAll('[data-caex]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 document.querySelectorAll('[data-layer]').forEach(input=>setLayer(input,target==='plant'||(target==='both'?input.dataset.layer.startsWith('CAEX '):input.dataset.layer===target)));
 setCut(100);
 if(target==='plant'){view();return;}
 const focusBox=new THREE.Box3();
 meshes.filter(mesh=>mesh.visible).forEach(mesh=>focusBox.expandByObject(mesh));
 if(focusBox.isEmpty())return;
 const focusCenter=focusBox.getCenter(new THREE.Vector3()),focusSize=focusBox.getSize(new THREE.Vector3());
 const focusDistance=Math.max(...focusSize.toArray())/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*1.45*Math.max(1,1/camera.aspect);
 controls.target.copy(focusCenter);camera.position.copy(focusCenter).add(new THREE.Vector3(1,.5,1).normalize().multiplyScalar(focusDistance));camera.lookAt(focusCenter);controls.update();dirty=true;
});
function runCommand(text){
 const command=parseCommand(text);const result=$('command-result');
 if(!command){result.textContent='No reconozco esa frase. Usa los ejemplos o escribe «ayuda». No se ha cambiado el modelo.';return;}
 if(command.type==='help'){result.textContent='Prueba: mostrar todo, ocultar terreno, solo muros, vista superior, corte 50% o quitar corte. Abre «Ver todas las órdenes» para más opciones.';return;}
 if(!model){result.textContent='Espera a que termine de cargar el modelo y vuelve a aplicar la orden.';return;}
 const layers=[...document.querySelectorAll('[data-layer]')];
 if(command.type==='layer'){
  const target=layers.find(input=>input.dataset.layer===command.layer);
  if(!target){result.textContent='La capa '+command.layer+' no está disponible en esta versión. No se ha cambiado el modelo.';return;}
  if(command.mode==='only')layers.forEach(input=>setLayer(input,input===target));else setLayer(target,command.mode==='show');
  result.textContent=command.mode==='only'?'Ahora se muestra solo '+command.layer+'.':command.mode==='hide'?'Capa oculta: '+command.layer+'.':'Capa visible: '+command.layer+'.';
 }else if(command.type==='view'){
  view(command.view);result.textContent='Vista aplicada: '+({top:'superior',front:'frontal',perspective:'perspectiva'}[command.view])+'.';
 }else if(command.type==='wire'){
  $('wire').checked=command.enabled;$('wire').dispatchEvent(new Event('change'));result.textContent=command.enabled?'Malla activada.':'Malla desactivada.';
 }else if(command.type==='section'){
  $('section').value=command.value;$('section').dispatchEvent(new Event('input'));result.textContent=command.value===100?'Corte retirado: modelo completo.':'Corte horizontal aplicado al '+command.value+'%.';
 }else if(command.type==='all'){
  layers.forEach(input=>setLayer(input,true));$('wire').checked=false;$('wire').dispatchEvent(new Event('change'));$('section').value=100;$('section').dispatchEvent(new Event('input'));view();result.textContent='Todas las capas visibles, sin corte ni malla. Modelo encuadrado.';
 }
}
$('command-form').onsubmit=e=>{e.preventDefault();runCommand($('command-input').value);};
document.querySelectorAll('[data-command]').forEach(button=>button.onclick=()=>{$('command-input').value=button.dataset.command;runCommand(button.dataset.command);});
function toggleVersions(open){
 $('versions-nav').hidden=!open;
 $('version-toggle').setAttribute('aria-expanded',String(open));
}

// ===== Paneles: una herramienta flotante a la vez, selector y ayuda táctil =====
const mobile=()=>matchMedia('(max-width:700px)').matches;
function closeSheets(except){
 if(except!=='layers'){document.body.classList.remove('controls-open');$('panel-toggle').setAttribute('aria-expanded','false');}
 if(except!=='cut'){$('cut-panel').hidden=true;$('cut-toggle').setAttribute('aria-expanded','false');}
 if(except!=='cmd'&&typeof toggleCommands==='function'){commandPanel.hidden=true;$('commands-toggle').setAttribute('aria-expanded','false');}
 toggleVersions(false);
}
function syncSheetState(){document.body.classList.toggle('sheet-open',document.body.classList.contains('controls-open')||!$('cut-panel').hidden||!commandPanel.hidden);}
const isOpen={layers:()=>document.body.classList.contains('controls-open'),cut:()=>!$('cut-panel').hidden,cmd:()=>!commandPanel.hidden};
[['panel-toggle','layers'],['cut-toggle','cut'],['commands-toggle','cmd']].forEach(([id,name])=>$(id).addEventListener('click',()=>{if(isOpen[name]())closeSheets(name);syncSheetState();}));
$('version-toggle').onclick=()=>{
 const open=$('versions-nav').hidden;
 if(open&&mobile()){closeSheets();syncSheetState();}
 toggleVersions(open);
};
document.addEventListener('pointerdown',event=>{
 if(event.target instanceof Element&&!event.target.closest('#version-toggle,#versions-nav'))toggleVersions(false);
});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape'||document.fullscreenElement)return;
 if(!$('versions-nav').hidden){toggleVersions(false);$('version-toggle').focus();return;}
 const focusedPanel=event.target instanceof Element&&event.target.closest('#commands-panel,#cut-panel,#layers-panel');
 if(!mobile()&&focusedPanel?.id==='layers-panel')return;
 const active=focusedPanel?.id==='commands-panel'&&!commandPanel.hidden?'commands-toggle':
  focusedPanel?.id==='cut-panel'&&!$('cut-panel').hidden?'cut-toggle':
  !commandPanel.hidden?'commands-toggle':!$('cut-panel').hidden?'cut-toggle':
  isOpen.layers()?'panel-toggle':null;
 if(active){closeSheets();syncSheetState();$(active).focus();}
});
renderer.domElement.addEventListener('pointerdown',()=>{if(mobile()){closeSheets('none');syncSheetState();}});
if(!document.documentElement.requestFullscreen)$('fullscreen').hidden=true;
if(mobile()){const h=$('touch-hint');h.hidden=false;setTimeout(()=>h.hidden=true,5200);}

// Release this page's GPU context when navigating away or closing the tab.
addEventListener('pagehide',()=>{renderer.setAnimationLoop(null);renderer.dispose();renderer.forceContextLoss();draco.dispose();});
addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
