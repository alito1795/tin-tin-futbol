const DB_KEY="tintan_futbol_v1";
const emptyDB={matches:[],predictions:[]};
let db=loadDB();
const $=id=>document.getElementById(id);
function loadDB(){try{return {...emptyDB,...JSON.parse(localStorage.getItem(DB_KEY)||"{}")}}catch{return structuredClone(emptyDB)}}
function saveDB(){localStorage.setItem(DB_KEY,JSON.stringify(db));renderAll()}
function num(v){const n=Number(v);return Number.isFinite(n)?n:0}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function dayName(date){return new Date(date+"T12:00:00").toLocaleDateString("es-ES",{weekday:"long"})}
function teamMatches(team){return db.matches.filter(m=>m.home.toLowerCase()===team.toLowerCase()||m.away.toLowerCase()===team.toLowerCase()).sort((a,b)=>b.date.localeCompare(a.date))}
function stats(team,filter=()=>true){
 const ms=teamMatches(team).filter(filter);let s={n:ms.length,w:0,d:0,l:0,gf:0,ga:0,gf1:0,ga1:0,gf2:0,ga2:0,cf:0,ca:0,cf1:0,ca1:0,cf2:0,ca2:0,att:0,sot:0,rest:0,days:{}};
 for(const m of ms){const home=m.home.toLowerCase()===team.toLowerCase(),gf=home?m.hg:m.ag,ga=home?m.ag:m.hg;
 s.gf+=gf;s.ga+=ga;s.w+=gf>ga?1:0;s.d+=gf===ga?1:0;s.l+=gf<ga?1:0;
 const gf1=home?m.h1:m.a1,ga1=home?m.a1:m.h1,cf1=home?m.hc1:m.ac1,ca1=home?m.ac1:m.hc1;
 const gf2=gf-gf1,ga2=ga-ga1,cf=home?m.hc:m.ac,ca=home?m.ac:m.hc,cf2=cf-cf1,ca2=ca-ca1;
 s.gf1+=gf1;s.ga1+=ga1;s.gf2+=gf2;s.ga2+=ga2;s.cf+=cf;s.ca+=ca;s.cf1+=cf1;s.ca1+=ca1;s.cf2+=cf2;s.ca2+=ca2;
 s.att+=home?m.hat:m.aat;s.sot+=home?m.hsot:m.asot;s.rest+=home?m.hr:m.ar;
 const d=dayName(m.date);s.days[d]??={n:0,w:0,d:0,l:0,gf:0,ga:0};let x=s.days[d];x.n++;x.w+=gf>ga?1:0;x.d+=gf===ga?1:0;x.l+=gf<ga?1:0;x.gf+=gf;x.ga+=ga;
 }
 return s;
}
const avg=(v,n)=>n?(v/n).toFixed(2):"—";
function teamSummary(team){
 const s=stats(team),p=s.n?Math.round(s.w/s.n*100):0;
 return {s,win:p,attack:s.n?s.gf/s.n:0,defence:s.n?s.ga/s.n:0};
}
function classify(a,d){if(a>=1.7&&d<=1.1)return "Ofensivo y sólido";if(a>=1.5&&d>1.5)return "Ofensivo pero vulnerable";if(a<1.1&&d<=1.1)return "Defensivo";if(a<1.1&&d>1.5)return "Irregular";return "Equilibrado";}
function renderAnalysis(home,away){
 const A=teamSummary(home),B=teamSummary(away),a=A.s,b=B.s;
 const has=a.n+b.n>0;
 if(!has)return `<div class="empty">Todavía no hay partidos registrados para estos equipos. Añade resultados en la pestaña «Partidos».</div>`;
 // Heuristic probabilities from win rates, goal difference and home advantage; explicitly not calibrated betting odds.
 const scoreA=(A.win/100)*.55+(a.n?(a.gf-a.ga)/a.n*.10:0)+.08;
 const scoreB=(B.win/100)*.55+(b.n?(b.gf-b.ga)/b.n*.10:0);
 const ea=Math.exp(scoreA*2),eb=Math.exp(scoreB*2),ex=Math.exp(.45),sum=ea+eb+ex;
 const probs=[ea/sum*100,ex/sum*100,eb/sum*100];
 const p1=probs.map(x=>Math.round(x));p1[1]+=100-p1.reduce((x,y)=>x+y,0);
 const bestA=a.gf2>=a.gf1?"segunda":"primera",worstA=a.ga2>a.ga1?"segunda":"primera";
 const bestB=b.gf2>=b.gf1?"segunda":"primera",worstB=b.ga2>b.ga1?"segunda":"primera";
 const day=new Date(($("matchDate").value||new Date().toISOString().slice(0,10))+"T12:00:00").toLocaleDateString("es-ES",{weekday:"long"});
 const dayA=a.days[day],dayB=b.days[day];
 const prediction={id:Date.now(),date:$("matchDate").value||new Date().toISOString().slice(0,10),home,away,prob:p1,competition:$("competition").value||"",status:"Pendiente"};
 const saved=`<button class="primary wide" id="savePrediction">GUARDAR ESTE PRONÓSTICO</button>`;
 $("analysisOutput").innerHTML=`<div class="card report">
 <h2>${esc(home)} vs ${esc(away)}</h2><p class="hint">${esc(prediction.date)} · ${esc(prediction.competition||"Competición no indicada")}</p>
 <div class="result-grid"><div class="metric"><strong>${p1[0]}%</strong><small>Victoria local</small></div><div class="metric"><strong>${p1[1]}%</strong><small>Empate</small></div><div class="metric"><strong>${p1[2]}%</strong><small>Victoria visitante</small></div></div>
 <p class="hint">Estimación orientativa basada en resultados registrados y ventaja local. No es una probabilidad calibrada ni una garantía.</p>
 <h3>Comparación general</h3>
 <div class="barrow"><span>${esc(home)} · victorias</span><div class="bar"><i style="width:${A.win}%"></i></div><b>${A.win}%</b></div>
 <div class="barrow"><span>${esc(away)} · victorias</span><div class="bar"><i style="width:${B.win}%"></i></div><b>${B.win}%</b></div>
 <ul><li>Partidos registrados: ${a.n} para ${esc(home)} y ${b.n} para ${esc(away)}.</li><li>Perfil ${esc(home)}: ${classify(A.attack,A.defence)}.</li><li>Perfil ${esc(away)}: ${classify(B.attack,B.defence)}.</li><li>Goles por partido: ${avg(a.gf,a.n)} / ${avg(b.gf,b.n)}.</li><li>Goles recibidos por partido: ${avg(a.ga,a.n)} / ${avg(b.ga,b.n)}.</li></ul>
 <h3>Primera y segunda mitad</h3>
 <p><b>${esc(home)}:</b> marca más en la ${bestA} mitad; recibe más goles en la ${worstA} mitad.</p>
 <p><b>${esc(away)}:</b> marca más en la ${bestB} mitad; recibe más goles en la ${worstB} mitad.</p>
 <div class="two"><div><b>${esc(home)}</b><ul><li>Goles 1.ª: ${avg(a.gf1,a.n)}</li><li>Goles 2.ª: ${avg(a.gf2,a.n)}</li><li>Recibidos 1.ª/2.ª: ${avg(a.ga1,a.n)} / ${avg(a.ga2,a.n)}</li><li>Córneres 1.ª/2.ª: ${avg(a.cf1,a.n)} / ${avg(a.cf2,a.n)}</li></ul></div><div><b>${esc(away)}</b><ul><li>Goles 1.ª: ${avg(b.gf1,b.n)}</li><li>Goles 2.ª: ${avg(b.gf2,b.n)}</li><li>Recibidos 1.ª/2.ª: ${avg(b.ga1,b.n)} / ${avg(b.ga2,b.n)}</li><li>Córneres 1.ª/2.ª: ${avg(b.cf1,b.n)} / ${avg(b.cf2,b.n)}</li></ul></div></div>
 <h3>Ataque y eficacia</h3><ul><li>Ataques peligrosos por partido: ${avg(a.att,a.n)} / ${avg(b.att,b.n)}.</li><li>Remates a puerta por partido: ${avg(a.sot,a.n)} / ${avg(b.sot,b.n)}.</li><li>Goles por 100 ataques peligrosos: ${a.att?((a.gf/a.att)*100).toFixed(1):"—"} / ${b.att?((b.gf/b.att)*100).toFixed(1):"—"}.</li><li>Córneres por partido: ${avg(a.cf,a.n)} / ${avg(b.cf,b.n)}.</li></ul>
 <h3>Día de la semana: ${esc(day)}</h3><p>${esc(home)}: ${dayA?`${dayA.w} victorias, ${dayA.d} empates y ${dayA.l} derrotas en ${dayA.n} partidos`:"sin muestra registrada"}.</p><p>${esc(away)}: ${dayB?`${dayB.w} victorias, ${dayB.d} empates y ${dayB.l} derrotas en ${dayB.n} partidos`:"sin muestra registrada"}.</p>
 <h3>Descanso</h3><p>Días medios registrados: ${avg(a.rest,a.n)} para ${esc(home)} y ${avg(b.rest,b.n)} para ${esc(away)}. El efecto del descanso se podrá evaluar con mayor fiabilidad cuando haya más registros.</p>
 ${saved}</div>`;
 $("savePrediction").onclick=()=>{db.predictions.unshift(prediction);saveDB();alert("Pronóstico guardado.")};
}
function renderAll(){
 const names=[...new Set(db.matches.flatMap(m=>[m.home,m.away]))].sort();
 $("teamsList").innerHTML=names.map(n=>`<option value="${esc(n)}">`).join("");
 $("recordsList").innerHTML=db.matches.length?`<div class="card"><h3>Partidos guardados (${db.matches.length})</h3>${db.matches.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(m=>`<div class="record"><strong>${esc(m.home)} ${m.hg}–${m.ag} ${esc(m.away)}</strong><div class="hint">${esc(m.date)} · ${esc(m.competition||"Sin competición")}</div><div class="actions"><button class="small" data-delete-match="${m.id}">Eliminar</button></div></div>`).join("")}</div>`:"<div class='empty'>No hay partidos registrados.</div>";
 $("predictionsList").innerHTML=db.predictions.length?`<div class="card">${db.predictions.map(p=>`<div class="prediction"><strong>${esc(p.home)} vs ${esc(p.away)}</strong><div class="hint">${esc(p.date)} · 1: ${p.prob[0]}% / X: ${p.prob[1]}% / 2: ${p.prob[2]}% · ${p.status}</div><div class="actions"><button class="small" data-result="${p.id}">Registrar resultado</button><button class="small" data-delete-pred="${p.id}">Eliminar</button></div></div>`).join("")}</div>`:"<div class='empty'>Todavía no hay pronósticos guardados.</div>";
 document.querySelectorAll("[data-delete-match]").forEach(b=>b.onclick=()=>{db.matches=db.matches.filter(m=>m.id!==Number(b.dataset.deleteMatch));saveDB()});
 document.querySelectorAll("[data-delete-pred]").forEach(b=>b.onclick=()=>{db.predictions=db.predictions.filter(p=>p.id!==Number(b.dataset.deletePred));saveDB()});
 document.querySelectorAll("[data-result]").forEach(b=>b.onclick=()=>{const p=db.predictions.find(x=>x.id===Number(b.dataset.result));if(!p)return;const hg=prompt("Goles del equipo local:");if(hg===null)return;const ag=prompt("Goles del equipo visitante:");if(ag===null)return;p.actual=[num(hg),num(ag)];p.status="Resultado registrado";p.hit=(p.prob.indexOf(Math.max(...p.prob))=== (num(hg)>num(ag)?0:num(hg)===num(ag)?1:2));saveDB()});
}
$("matchForm").addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.target),v=Object.fromEntries(f.entries());
 const m={id:Date.now(),date:v.date,competition:v.competition,home:v.home.trim(),away:v.away.trim(),hg:num(v.hg),ag:num(v.ag),hc:num(v.hc),ac:num(v.ac),h1:num(v.h1),a1:num(v.a1),hc1:num(v.hc1),ac1:num(v.ac1),hat:num(v.hat),aat:num(v.aat),hsot:num(v.hsot),asot:num(v.asot),hr:num(v.hr),ar:num(v.ar)};
 if(m.home.toLowerCase()===m.away.toLowerCase()){alert("Selecciona dos equipos diferentes.");return}
 if(m.h1>m.hg||m.a1>m.ag||m.hc1>m.hc||m.ac1>m.ac){alert("Los datos de la primera parte no pueden superar el total del partido.");return}
 db.matches.push(m);e.target.reset();saveDB();alert("Partido guardado correctamente.");
});
$("analyzeBtn").addEventListener("click",()=>{
 const h=$("homeTeam").value.trim(),a=$("awayTeam").value.trim(),out=$("analysisOutput");
 if(!h||!a){out.className="empty";out.textContent="Escribe el nombre del equipo local y del equipo visitante antes de analizar.";out.scrollIntoView({behavior:"smooth",block:"start"});return;}
 if(h.toLowerCase()===a.toLowerCase()){out.className="empty";out.textContent="Selecciona dos equipos diferentes.";out.scrollIntoView({behavior:"smooth",block:"start"});return;}
 const countH=teamMatches(h).length,countA=teamMatches(a).length;
 if(countH===0&&countA===0){out.className="empty";out.innerHTML="No hay partidos registrados para ninguno de los dos equipos. Primero entra en <b>Partidos</b> y guarda resultados anteriores de ambos equipos; después vuelve a <b>Analizar</b>. Esta versión todavía no descarga estadísticas automáticamente.";out.scrollIntoView({behavior:"smooth",block:"start"});return;}
 try{renderAnalysis(h,a);out.scrollIntoView({behavior:"smooth",block:"start"});}
 catch(err){console.error("Error al analizar:",err);out.className="empty";out.textContent="No se pudo completar el análisis. Comprueba los datos guardados y vuelve a intentarlo.";}
});
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.panel").forEach(x=>x.classList.remove("active"));b.classList.add("active");$(b.dataset.tab).classList.add("active")});
$("exportBtn").onclick=()=>download("tintan-futbol-copia.json",JSON.stringify(db,null,2),"application/json");
$("csvBtn").onclick=()=>{const keys=["date","competition","home","away","hg","ag","hc","ac","h1","a1","hc1","ac1","hat","aat","hsot","asot","hr","ar"];const csv=[keys.join(";"),...db.matches.map(m=>keys.map(k=>String(m[k]??"").replaceAll("; ",", ")).join(";"))].join("\n");download("tintan-partidos.csv","\ufeff"+csv,"text/csv")};
$("importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const data=JSON.parse(await file.text());if(!Array.isArray(data.matches)||!Array.isArray(data.predictions))throw Error();if(!confirm("La importación sustituirá los datos actuales. ¿Continuar?"))return;db=data;saveDB();alert("Copia importada.")}catch{alert("Archivo no válido.")}e.target.value=""};
$("clearBtn").onclick=()=>{if(confirm("¿Borrar definitivamente todos los partidos y pronósticos de este dispositivo?")){db=structuredClone(emptyDB);saveDB();$("analysisOutput").textContent="Selecciona dos equipos para generar un informe."}};
function download(name,data,type){const a=document.createElement("a"),u=URL.createObjectURL(new Blob([data],{type}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
function connection(){const el=$("connection");el.textContent=navigator.onLine?"Con conexión · datos locales":"Sin conexión · modo offline";el.style.borderColor=navigator.onLine?"#83b99a":"#d4a65c"}
window.addEventListener("online",connection);window.addEventListener("offline",connection);
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
$("matchDate").value=new Date().toISOString().slice(0,10);connection();renderAll();
