import * as THREE from 'three';

export function setupFlight(camera, controls, invalidate, motion=()=>{}) {
 const panel=document.createElement('div');
 panel.id='flight';
 panel.innerHTML=`<button id="pilot" aria-expanded="false" aria-controls="flight-tools">✥　Dron</button>
 <section id="flight-tools" hidden>
 <div class="flight-title">VUELO SIMULADO <button id="land" title="Volver al encuadre anterior (Esc)" aria-label="Volver al encuadre anterior">×</button></div>
 <button id="manual" type="button">Volver a cámara manual</button>
 <div><button id="orbit">Órbita</button> <button id="survey">Barrido</button></div>
 <label>Altura sobre la losa <output></output><input type="range" min="30" max="105" value="54" step="1"></label>
 <div><button id="pause">Pausar</button><small></small></div>
 </section>`;
 document.body.append(panel);
 const el=s=>panel.querySelector(s), range=el('input'), tools=el('section');
 let saved, mode, t, last, paused;
 // V5 uses Blender X,Y,Z mapped to Three X,Z,-Y after scene recentering.
 const point=(x,y,z)=>new THREE.Vector3(x+9.26553,z+27.99354,-y-6.43242);
 const track=new THREE.CatmullRomCurve3([[-74,-14],[10,-14],[20,-4],[10,6],[-74,6],[-84,16],[-74,26],[10,26]].map(([x,y])=>point(x,y,0)),false,'catmullrom',.23);
 function place(){
  const h=Number(range.value);
  el('output').textContent=h+' m';
  if(mode==='orbit'){
   const a=Math.PI*1.25+t*Math.PI*2;
   camera.position.copy(point(-13+62*Math.cos(a),7+62*Math.sin(a),4.749+h));
   controls.target.copy(point(-13,7,-5));
  }else{
   const p=track.getPointAt(t);
   camera.position.set(p.x,p.y+h+4.749,p.z);
   controls.target.set(p.x,p.y,p.z-.01);
  }
  const label=(mode==='orbit'?'Órbita · ':'Barrido · ')+Math.round(t*100)+' %';
  if(el('small').textContent!==label)el('small').textContent=label;
  camera.lookAt(controls.target);invalidate();
 }
 function pause(value){paused=value;last=0;
  controls.enabled=paused;
  camera.near=paused?saved[3]:4;camera.far=paused?saved[4]:700;
  camera.updateProjectionMatrix();motion(!paused);el('#pause').textContent=t===1?'Repetir':paused?'Continuar':'Pausar';}
 function start(kind){
  if(!saved)saved=[camera.position.clone(),controls.target.clone(),controls.enableDamping,camera.near,camera.far];
  // The lowest flight stays well above the plant. Separate the slabs from
  // the terrain even when the orbit sees them at grazing angles.
  camera.near=4;camera.far=700;camera.updateProjectionMatrix();
  controls.enableDamping=false;controls.update();controls.enabled=false;
  tools.hidden=false;el('#pilot').hidden=true;el('#pilot').setAttribute('aria-expanded','true');
  mode=kind;t=0;pause(matchMedia('(prefers-reduced-motion: reduce)').matches);
  for(const id of ['orbit','survey'])el('#'+id).setAttribute('aria-pressed',String(id===kind));
  place();
 }
 function stop(keep=false){
  if(!saved)return;
  if(!keep){camera.position.copy(saved[0]);controls.target.copy(saved[1]);}
  controls.enableDamping=saved[2];
  camera.near=saved[3];camera.far=saved[4];camera.updateProjectionMatrix();
  motion(false);controls.enabled=true;controls.update();saved=null;tools.hidden=true;el('#pilot').hidden=false;
  el('#pilot').setAttribute('aria-expanded','false');invalidate();
 }
 el('#pilot').onclick=el('#orbit').onclick=()=>start('orbit');
 el('#survey').onclick=()=>start('survey');
 el('#pause').onclick=()=>{if(t===1)t=0;pause(!paused)};
 function leave(keep){
  if(!saved)return;
  stop(keep);
  el('#pilot').focus({preventScroll:true});
 }
 el('#manual').onclick=()=>leave(true);
 el('#land').onclick=()=>leave(false);
 range.oninput=place;
 // Capture before OrbitControls handles the first gesture.
 const takeOver=()=>{if(saved&&!paused)pause(true)};
 for(const event of ['pointerdown','wheel'])controls.domElement?.addEventListener(event,takeOver,{capture:true,passive:true});
 addEventListener('keydown',e=>{if(e.key==='Escape')leave(false)});
 document.addEventListener('click',e=>{if(e.target.closest('[data-caex],[data-view],#quick-fit,#reset,#cut-toggle,#commands-toggle,#panel-toggle'))stop()},true);
 return {stop, tick(now){
  if(!saved||paused)return false;
  if(!paused){
   t=Math.min(1,t+(last?Math.max(0,Math.min(now-last,100)):0)/(mode==='orbit'?42000:55000));last=now;
   place();if(t===1)pause(true);
  }
  return true;
 }};
}
