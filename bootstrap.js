// Capture failures before app.js can install its own loading/error handlers.
const loading=document.getElementById('loading');
const text=document.getElementById('load-text');
const retry=document.getElementById('load-retry');
retry.addEventListener('click',()=>location.reload());
function report(error){
 console.error('Inicio del visor:',error);
 loading.style.display='grid';
 text.textContent='No se pudo iniciar el visor: '+(error?.message||String(error));
 document.getElementById('progress').parentElement.hidden=true;
 retry.hidden=false;
}
window.addEventListener('error',event=>{if(event.error)report(event.error);});
window.addEventListener('unhandledrejection',event=>report(event.reason));
try{await import('./app.js');}catch(error){report(error);}
