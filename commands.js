const normalize=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[.,!?¿¡]/g,'').replace(/\s+/g,' ').trim();
const names={terreno:'Topografía',topografia:'Topografía',muros:'Muros',muro:'Muros',electricidad:'Electricidad','instalaciones electricas':'Electricidad',estructuras:'Estructuras',estructura:'Estructuras',piping:'Piping',tuberias:'Piping',equipos:'Equipos y modelo CH4','modelo ch4':'Equipos y modelo CH4',chancador:'Equipos y modelo CH4',grua:'Grúa móvil','grua movil':'Grúa móvil'};
export function parseCommand(text){
 const s=normalize(text).replace(/^muestrame /,'muestra ');
 if(['ayuda','comandos','que puedo escribir'].includes(s))return {type:'help'};
 if(['mostrar todo','muestra todo','ver todo','restaurar todo'].includes(s))return {type:'all'};
 if(['encuadrar','encuadrar modelo','centrar modelo'].includes(s))return {type:'view',view:'perspective'};
 if(['vista superior','ver desde arriba','desde arriba'].includes(s))return {type:'view',view:'top'};
 if(['vista frontal','ver de frente','de frente'].includes(s))return {type:'view',view:'front'};
 if(['perspectiva','vista perspectiva'].includes(s))return {type:'view',view:'perspective'};
 if(['activar malla','mostrar malla','ver malla'].includes(s))return {type:'wire',enabled:true};
 if(['desactivar malla','ocultar malla','quitar malla'].includes(s))return {type:'wire',enabled:false};
 if(['quitar corte','sin corte','modelo completo'].includes(s))return {type:'section',value:100};
 const cut=s.match(/^corte (\d{1,3})(?:\s*%)?$/);
 if(cut&&Number(cut[1])<=100)return {type:'section',value:Number(cut[1])};
 const m=s.match(/^(mostrar solo|muestra solo|ver solo|solo|ocultar|oculta|esconder|mostrar|muestra|ver) (?:el |la |los |las )?(.+)$/);
 if(m&&names[m[2]])return {type:'layer',layer:names[m[2]],mode:m[1].includes('solo')?'only':['ocultar','oculta','esconder'].includes(m[1])?'hide':'show'};
 return null;
}
