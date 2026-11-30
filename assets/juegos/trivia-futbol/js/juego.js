/* ============ UTILIDADES Y ESTADO ============ */
const $=s=>document.querySelector(s),rnd=a=>a[Math.random()*a.length|0];
const cv=$("#cv"),c=cv.getContext("2d");
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x|0,y|0,w,h)};
const DIF=["Cultura general","Clubes y competiciones","Historia y campeonatos","Récords y fútbol internacional","Solo para verdaderos aficionados"];
let G,uid=0,tmr,tw,tleft,tot,busy,ls,paused=false,pausedAt=0,pausedDuration=0,raf=0;
const pendingTimeouts=new Set();
const S={mood:"n",talk:0,speech:null,anim:null,cheer:0};
const HALL_KEY="triviaFootballHallOfFame";
let hallStorageAvailable=true,hallOfFame=[],pendingRecord=null;
const newG=()=>({co:0,ok:0,er:0,go:0,lv:1,an:0,streak:0,multiplier:1,used:new Set(),jokers:{},cur:null,recordChecked:false});
function later(f,ms){const u=uid;let id;id=setTimeout(()=>{pendingTimeouts.delete(id);if(u==uid)f()},ms);pendingTimeouts.add(id);return id}
function clearTimers(){clearInterval(tmr);clearInterval(tw);clearInterval(mt);tmr=tw=mt=null;for(const id of pendingTimeouts)clearTimeout(id);pendingTimeouts.clear()}
function readHallOfFame(){try{const raw=window.localStorage.getItem(HALL_KEY);if(!raw)return[];try{const rows=JSON.parse(raw);if(!Array.isArray(rows))return[];return rows.filter(r=>r&&typeof r.initials==="string"&&/^[A-Z]{3}$/.test(r.initials)&&Number.isSafeInteger(r.coins)&&r.coins>=0&&Number.isSafeInteger(r.level)&&r.level>0&&Number.isSafeInteger(r.correct)&&r.correct>=0).sort(compareRecords).slice(0,5)}catch(e){console.warn("No se pudieron leer los récords guardados.",e);return[]}}catch(e){hallStorageAvailable=false;console.warn("El almacenamiento local no está disponible; los récords no se guardarán.",e);return[]}}
function writeHallOfFame(rows){try{window.localStorage.setItem(HALL_KEY,JSON.stringify(rows));hallStorageAvailable=true;return true}catch(e){hallStorageAvailable=false;console.warn("No se pudieron guardar los récords.",e);return false}}
function compareRecords(a,b){return b.coins-a.coins||b.level-a.level||b.correct-a.correct}
function qualifiesForHall(record){return hallOfFame.length<5||compareRecords(record,hallOfFame[4])<0}

/* ============ SONIDO (WebAudio, sin archivos externos) ============ */
let AC,mus=1,sfx=1,voice=false,song=null,si=0,mt;
function ac(){if(!AC){const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;try{AC=new AudioContextClass()}catch(e){console.warn("No se pudo iniciar WebAudio.",e);return}}if(AC.state=="suspended")try{const resume=AC.resume();if(resume&&typeof resume.catch==="function")resume.catch(e=>console.warn("No se pudo reanudar WebAudio.",e))}catch(e){console.warn("No se pudo reanudar WebAudio.",e)}}
function tn(f,d,ty,v,dl,f2){if(!AC||!f)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(dl||0);o.type=ty||"square";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.linearRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function nz(d,v,fq){if(!AC)return;const n=AC.sampleRate*d|0,bf=AC.createBuffer(1,n,AC.sampleRate),a=bf.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=bf;f.type="bandpass";f.frequency.value=fq;g.gain.setValueAtTime(v,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+d);s.connect(f);f.connect(g);g.connect(AC.destination);s.start()}
const seq=(n,ty,gap,v)=>n.forEach((f,i)=>tn(f,gap*1.6,ty,v||.07,i*gap));
const sf=f=>()=>{if(sfx&&AC)f()};
const SND={
 blip:sf(()=>tn(880,.03,"square",.02)),
 ask:sf(()=>seq([660,880,1100],"square",.07)),
 tick:sf(()=>tn(1300,.05,"square",.07)),
 ok:sf(()=>{seq([523,659,784,1047],"square",.08);nz(1.2,.05,900)}),
 bad:sf(()=>tn(220,.35,"sawtooth",.08,0,90)),
 goal:sf(()=>{tn(230,.7,"sawtooth",.07);tn(233,.7,"sawtooth",.05);nz(1.6,.07,700)}),
 whistle:sf(()=>{for(let i=0;i<3;i++)tn(2600,.28,"sine",.1,i*.32,2900)}),
 lvl:sf(()=>{seq([392,523,659,784,1047,1319],"square",.1);nz(1.4,.05,1000)}),
 win:sf(()=>seq([523,523,523,659,784,659,784,1047],"square",.14)),
 lose:sf(()=>seq([392,370,349,330,262,220],"triangle",.22,.09))
};
const SONGS={wel:[[523,659,784,659,523,659,784,1047,988,784,659,784,880,784,659,523],170],gm:[[196,0,196,247,0,247,262,0,196,0,196,247,0,330,294,0],140]};
function musicLoop(){if(!song)return;clearInterval(mt);mt=setInterval(()=>{const f=SONGS[song][0][si++%16];if(mus&&AC&&f)tn(f,.13,"triangle",.05)},SONGS[song][1])}
function music(n){clearInterval(mt);song=n;si=0;if(song)musicLoop()}
$("#bm").onclick=e=>{mus=!mus;e.target.textContent="MÚSICA: "+(mus?"SÍ":"NO")};
$("#bs").onclick=e=>{sfx=!sfx;e.target.textContent="EFECTOS: "+(sfx?"SÍ":"NO")};
$("#bv").onclick=e=>{voice=!voice;e.target.textContent="VOZ: "+(voice?"SÍ":"NO");e.target.setAttribute("aria-pressed",String(voice));if(!voice)cancelVoice()};
function cancelVoice(){try{if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){console.warn("No se pudo detener la voz del presentador.",e)}}
function speakText(t){if(!voice||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{const u=new window.SpeechSynthesisUtterance(t);u.lang="es-ES";window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}catch(e){console.warn("No se pudo reproducir la voz del presentador.",e)}}
function vibrate(pattern){try{if(typeof navigator!=="undefined"&&typeof navigator.vibrate==="function")navigator.vibrate(pattern)}catch(e){console.warn("La vibración no está disponible en este dispositivo.",e)}}

/* ============ PRESENTADOR: diálogos con efecto máquina de escribir ============ */
const L={
 welcome:["¡Bienvenidos al concurso más futbolero! Soy Don Golazo, ¡a defender la portería!","¡Qué alegría tenerte en la cancha! Don Golazo está listo, ¿y tú?","¡La afición ya está aquí! Prepárate para jugar con Don Golazo.","¡Arranca el desafío futbolero! Confío en tus conocimientos.","¡Hola, estrella! Hoy la cancha y las preguntas son tuyas."],
 kickoff:["¡Empieza el partido! ¡Atento a la primera pregunta!","¡Rueda el balón, vamos con todo!","¡Pitazo inicial! Que empiece el desafío.","¡La cancha es tuya, empieza a jugar!","¡Todos listos! Primera jugada en camino."],
 question:["Nivel {level}, pregunta {number}. ¡Atento!","¡Nueva jugada! Vas por la pregunta {number} del nivel {level}.","Pregunta {number}, nivel {level}: piensa rápido.","¡El marcador espera! Pregunta {number} del nivel {level}.","¡Aquí viene otra! Nivel {level}, pregunta {number}."],
 countdown:["¡Quedan cinco segundos, rápido!","¡Cinco segundos! Decide tu jugada.","¡El reloj aprieta, responde ya!","¡Última oportunidad antes del silbato!","¡Se acaba el tiempo, elige ahora!"],
 complete:["¡Banco completado! Has jugado un partido histórico.","¡No quedan preguntas! La afición te ovaciona.","¡Desafío terminado, qué gran recorrido!","¡Has recorrido todo el banco de preguntas!","¡Partido completo! Gracias por jugar hasta el final."],
 ok:["¡Golazo de conocimiento!","¡Esa respuesta fue de primera!","¡Viste el hueco y la clavaste!","¡Qué lectura del partido!","¡El balón y la respuesta, al fondo!","¡Eso es fútbol de salón!"],
 wrong:["¡Uy, no era!","¡Falló el pase!","¡No fue esa!","¡Mal despeje!","¡Qué despiste!"],
 goal:["¡Nos marcaron! ¡Hay que reaccionar!","¡El rival encontró el espacio!","¡Un gol en contra, pero seguimos en pie!","¡A cerrar filas en defensa!","¡Toca remontar este marcador!"],
 defeat:["¡Se termina el partido, pero jugaste hasta el final!","¡El rival se lleva el encuentro, vuelve a intentarlo!","¡Final del partido! La próxima será tu remontada.","¡La afición agradece tu esfuerzo, nos vemos en la cancha!","¡Pitazo final! Ya puedes preparar la revancha."],
 timeout:["¡Se agotó el reloj!","¡El tiempo nos ganó esta vez!","¡No alcanzó a salir la respuesta!","¡Se terminó la cuenta atrás!","¡El árbitro pitó el final del tiempo!"],
 level:["¡Nuevo nivel, nuevo desafío!","¡Subimos de categoría!","¡La grada celebra tu ascenso!","¡Cada vez juegas mejor!","¡Vamos por el siguiente nivel!"],
 speed:["¡Qué velocidad, bonus de rapidez!","¡Respuesta relámpago, aquí van tus monedas extra!","¡Le ganaste al cronómetro!","¡Qué reflejos, bonus conseguido!","¡Llegaste antes que el silbato!"],
 streak:["¡Nueva racha: golazo a favor!","¡La racha se convierte en gol!","¡Tu equipo encuentra la red otra vez!","¡Qué combinación, termina en gol!","¡La afición celebra tu racha!"],
 jokerFifty:["¡Dos opciones fuera, elige con cabeza!","¡El 50/50 despejó el camino!","¡Menos opciones, más cerca del gol!","¡Comodín usado, decide tu jugada!","¡La defensa rival pierde dos opciones!"],
 jokerTime:["¡Un respiro extra para pensar!","¡El reloj te concede diez segundos!","¡Más tiempo para preparar la jugada!","¡Pausa táctica: diez segundos extra!","¡El cronómetro te da una oportunidad más!"],
 jokerSkip:["¡Saltamos la jugada y seguimos!","¡Cambio de pregunta, sin penalización!","¡Dejamos atrás esta jugada!","¡Siguiente balón, seguimos en partido!","¡Pase adelante: va otra pregunta!"]
};
function continueSpeech(){if(paused||!S.speech)return;clearInterval(tw);tw=setInterval(()=>{if(!S.speech){clearInterval(tw);tw=null;return}const s=S.speech;$("#bub").textContent=s.text.slice(0,++s.index);if(s.index%3==0)SND.blip();if(s.index>=s.text.length){clearInterval(tw);tw=null;S.speech=null;S.talk=0}},28)}
function say(t,mood){S.mood=mood||"n";clearInterval(tw);tw=null;$("#bub").textContent="";S.speech=null;S.talk=0;if(!t){cancelVoice();return}S.speech={text:t,index:0};S.talk=1;continueSpeech();speakText(t)}

/* ============ PANTALLAS ============ */
function ov(h,cls){const o=$("#ov");o.className=cls||"";o.innerHTML=h}
const hide=()=>{$("#ov").className="h"};
function hallMarkup(){const rows=hallOfFame.map((r,i)=>"<tr><td>"+(i+1)+"</td><td>"+r.initials+"</td><td>"+r.coins+"</td><td>"+r.level+"</td><td>"+r.correct+"</td></tr>").join("");const body=rows?'<table><thead><tr><th>#</th><th>INICIALES</th><th>MONEDAS</th><th>NIVEL</th><th>ACIERTOS</th></tr></thead><tbody>'+rows+'</tbody></table>':"<p>Aún no hay récords.</p>";return'<section class="hall"><h2>SALÓN DE LA FAMA</h2>'+body+(!hallStorageAvailable?'<p class="storage-warning">El almacenamiento no está disponible; no se guardarán récords.</p>':"")+"</section>"}
function title(){ov('<h1>TRIVIA<br>FOOTBALL<br>ARCADE</h1><p>El concurso donde cada error es un gol en contra.</p>'+hallMarkup()+'<p class="keys">Responde con A-D o 1-4 · P para pausar</p><button onclick="begin()">▶ COMENZAR</button>')}
function begin(){ac();music("wel");ov('<p>DON GOLAZO · tu presentador</p><button onclick="rules()">SIGUIENTE ▶</button>',"intro");say(rnd(L.welcome),"h")}
function rules(){say("");ov('<h2>REGLAS DEL PARTIDO</h2><ul><li>Cada acierto suma 100 monedas; 3 seguidos dan x2 y 5 dan x3.</li><li>Si respondes con más de la mitad del tiempo, ganas 50 monedas extra.</li><li>Comodines (una vez cada uno por pregunta): 50/50 (150), +10 s (100) y Saltar (250).</li><li>Cada 10 aciertos subes de nivel. Un error suma un gol; al tercero termina la partida.</li><li>Responde con A-D o 1-4. Pulsa P para pausar.</li></ul><button onclick="start()">¡A JUGAR!</button>')}
function pauseGame(){if(paused||busy||!G.cur)return;paused=true;pausedAt=performance.now();clearInterval(tmr);tmr=null;clearInterval(tw);tw=null;clearInterval(mt);mt=null;try{if(window.speechSynthesis)window.speechSynthesis.pause()}catch(e){console.warn("No se pudo pausar la voz del presentador.",e)}if(raf)cancelAnimationFrame(raf);raf=0;$("#app").classList.add("paused");updatePowerups();ov('<h1>PAUSA</h1><p>El tiempo está detenido.</p><button onclick="resumeGame()">CONTINUAR</button><button onclick="exitPause()">SALIR</button>',"pause")}
function gameTime(){return performance.now()-pausedDuration}
function resumeGame(){if(!paused)return;pausedDuration+=performance.now()-pausedAt;pausedAt=0;paused=false;$("#app").classList.remove("paused");hide();updatePowerups();tmr=setInterval(tick,100,.1);musicLoop();try{if(window.speechSynthesis)window.speechSynthesis.resume()}catch(e){console.warn("No se pudo reanudar la voz del presentador.",e)}continueSpeech();raf=requestAnimationFrame(draw)}
function exitPause(){if(!paused)return;paused=false;pausedAt=0;pausedDuration=0;uid++;clearTimers();cancelVoice();$("#app").classList.remove("paused");G=newG();busy=0;S.speech=null;S.talk=0;S.anim=null;S.cheer=0;$("#bub").textContent="";$("#timer").classList.remove("warn");$("#opts").innerHTML="";$("#powerups").hidden=true;$("#bonus-float").classList.remove("show");music("wel");hud();title();raf=requestAnimationFrame(draw)}
function hud(){$("#co").textContent=G.co;$("#mult").textContent="x"+G.multiplier;$("#lv").textContent=G.lv;$("#pr").textContent=(G.ok%10)+"/10";$("#go").textContent="●".repeat(G.go)+"○".repeat(3-G.go);updatePowerups()}
function updatePowerups(){const cost={fifty:150,time:100,skip:250};document.querySelectorAll("#powerups button").forEach(b=>{const k=b.dataset.joker;b.disabled=paused||busy||!G.cur||G.jokers[k]||G.co<cost[k]||(k==="time"&&tleft>=tot)});$("#bp").disabled=paused||busy||!G.cur}
function flashMultiplier(){const el=$("#mult");el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash")}
function showBonus(){const el=$("#bonus-float");el.textContent="+50 BONUS DE RAPIDEZ";el.classList.remove("show");void el.offsetWidth;el.classList.add("show")}
$("#powerups").addEventListener("click",e=>{const b=e.target.closest("button[data-joker]");if(b)useJoker(b.dataset.joker)});
$("#bp").onclick=()=>pauseGame();
document.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||["INPUT","TEXTAREA"].includes(document.activeElement?.tagName))return;const key=e.key.toLowerCase();if(key==="p"){if(paused)resumeGame();else if(G.cur&&!busy)pauseGame();e.preventDefault();return}if(paused||busy||!G.cur)return;const buttons=[...$("#opts").querySelectorAll("button")];let button;if("1234".includes(key))button=buttons[Number(key)-1];else if("abcd".includes(key))button=buttons.find(b=>b.textContent[0]===key.toUpperCase());else return;if(button&&!button.disabled){e.preventDefault();button.click()}});

/* ============ LÓGICA DE JUEGO ============ */
function start(){uid++;clearTimers();paused=false;pausedAt=0;pausedDuration=0;busy=0;$("#app").classList.remove("paused");G=newG();hide();hud();S.anim=null;S.cheer=0;$("#opts").innerHTML="";$("#powerups").hidden=true;$("#bonus-float").classList.remove("show");$("#q").textContent="¡Saltan los equipos al campo!";music("gm");say(rnd(L.kickoff),"h");later(next,2200)}
function next(){busy=0;S.anim=null;S.cheer=0;
 const d=Math.min(G.lv,5)-1;let p=BANK[d].filter(x=>!G.used.has(x));
 for(let k=1;k<5&&!p.length;k++)for(const e of [d-k,d+k])if(BANK[e]&&!p.length)p=BANK[e].filter(x=>!G.used.has(x));
 if(!p.length){clearInterval(tmr);tmr=null;busy=1;$("#opts").innerHTML="";$("#powerups").hidden=true;$("#q").textContent="¡Banco de preguntas completado!";say(rnd(L.complete),"h");later(results,1500);return}
 const q=rnd(p);G.used.add(q);G.cur=q;
 $("#q").textContent=q.q;const box=$("#opts");box.innerHTML="";
 G.jokers={};[...q.o].sort(()=>Math.random()-.5).forEach((t,i)=>{const b=document.createElement("button");b.dataset.answer=t;b.textContent="ABCD"[i]+") "+t;b.onclick=()=>answer(t,b);box.appendChild(b)});
 $("#powerups").hidden=false;updatePowerups();say(rnd(L.question).replace("{level}",G.lv).replace("{number}",G.an+1),"n");SND.ask();
 tot=tleft=Math.max(10,22-2*G.lv);ls=99;tick(0);clearInterval(tmr);tmr=setInterval(tick,100,.1)}
function tick(dt){if(paused)return;tleft=Math.max(0,tleft-dt);$("#fill").style.width=tleft/tot*100+"%";$("#tm").textContent=Math.ceil(tleft)+"s";
 const w=tleft<=5;$("#timer").classList.toggle("warn",w);updatePowerups();
 if(w&&dt){const s=Math.ceil(tleft-.001);if(s!=ls&&s>0){ls=s;SND.tick();if(s==5)say(rnd(L.countdown),"w")}}
 if(dt&&tleft<=0)answer(null)}
function useJoker(kind){const cost={fifty:150,time:100,skip:250}[kind];if(!cost||paused||busy||!G.cur||G.jokers[kind]||G.co<cost||(kind==="time"&&tleft>=tot))return;
 G.co-=cost;G.jokers[kind]=true;hud();
 if(kind==="fifty"){const wrong=[...$("#opts").querySelectorAll("button")].filter(b=>b.dataset.answer!==G.cur.a);for(let i=0;i<2;i++)wrong.splice(Math.random()*wrong.length|0,1)[0].remove();say(rnd(L.jokerFifty),"k")}
 else if(kind==="time"){tleft=Math.min(tot,tleft+10);tick(0);say(rnd(L.jokerTime),"u")}
 else{busy=1;clearInterval(tmr);$("#timer").classList.remove("warn");document.querySelectorAll("#opts button").forEach(b=>b.disabled=true);updatePowerups();say(rnd(L.jokerSkip),"h");later(next,450)}}
function answer(t,b){if(paused||busy)return;busy=1;clearInterval(tmr);$("#timer").classList.remove("warn");updatePowerups();G.an++;
 document.querySelectorAll("#opts button").forEach(x=>{x.disabled=true;if(x.textContent.slice(3)===G.cur.a)x.classList.add("ok")});
 if(t===G.cur.a){const old=G.multiplier;G.ok++;G.streak++;G.multiplier=G.streak>=5?3:G.streak>=3?2:1;const earned=100*G.multiplier,fast=tleft>tot/2,bonus=fast?50:0,streakGoal=G.streak%3===0;G.co+=earned+bonus;SND.ok();vibrate(35);S.anim={t:gameTime(),k:streakGoal?"for":"save"};S.cheer=1;hud();if(G.multiplier>old)flashMultiplier();let msg=rnd(streakGoal?L.streak:L.ok)+" +"+earned+" monedas.";if(G.multiplier>old)msg+=" ¡Racha x"+G.multiplier+"!";if(fast)msg+=" "+rnd(L.speed)+" Bonus: +50 monedas extra.";say(msg,streakGoal?"a":fast?"k":"h");if(fast)showBonus();
  later(G.ok%10==0?levelUp:next,2000)}
 else{if(b)b.classList.add("no");G.streak=0;G.multiplier=1;G.er++;G.go++;SND.bad();hud();say(rnd(t===null?L.timeout:L.wrong),t===null?"w":"u");later(goal,900)}}
function goal(){G.streak=0;G.multiplier=1;hud();const n=G.go;S.anim={t:gameTime(),k:"goal"};S.cheer=0;SND.goal();vibrate([120,50,180]);say(rnd(L.goal),"u");
 if(n>=3){later(()=>{SND.whistle();S.mood="x"},1900);later(defeat,3800)}else later(next,3000)}
function levelUp(){G.lv++;SND.lvl();hud();say(rnd(L.level),"a");
 ov("<h1>NIVEL "+G.lv+"</h1><p>"+DIF[Math.min(G.lv,5)-1]+"</p><p>Monedas: "+G.co+"</p>","intro");later(()=>{hide();next()},3000)}
function defeat(){music(null);SND.lose();const line=rnd(L.defeat);say(line,"x");ov('<h1>¡DERROTA POR GOLEADA!</h1><p>Rival 3 - 0 Tú</p><p>'+line+'</p><button onclick="results()">VER RESULTADOS ▶</button>')}
function requestInitials(record){pendingRecord=record;ov('<h1>¡NUEVO RÉCORD!</h1><p>Ingresa tus iniciales de 3 letras</p><form id="record-form"><input id="initials" type="text" maxlength="3" pattern="[A-Z]{3}" autocomplete="off" autocapitalize="characters" aria-label="Tres iniciales" required><button type="submit">GUARDAR</button></form>',"record");const form=$("#record-form"),input=$("#initials");form.addEventListener("submit",e=>{e.preventDefault();saveHighScore()});input.addEventListener("input",()=>{input.value=input.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,3)});input.focus()}
function saveHighScore(){if(!pendingRecord)return;const initials=$("#initials").value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,3);if(initials.length!==3){$("#initials").focus();return}const row={...pendingRecord,initials},updated=[...hallOfFame,row].sort(compareRecords).slice(0,5);if(writeHallOfFame(updated))hallOfFame=updated;pendingRecord=null;renderResults()}
function renderResults(){const r=G.ok<5?"Novato de la banca":G.ok<15?"Jugador de rotación":G.ok<30?"Titular indiscutible":"Leyenda del fútbol";
 if(G.ok>=20)SND.win();
 ov('<h1>RESULTADOS</h1><p>'+r+'</p><div class="st"><span>Monedas</span><b>'+G.co+'</b><span>Nivel alcanzado</span><b>'+G.lv+'</b><span>Preguntas contestadas</span><b>'+G.an+'</b><span>Aciertos</span><b>'+G.ok+'</b><span>Errores</span><b>'+G.er+'</b><span>Goles recibidos</span><b>'+G.go+'</b><span>Precisión</span><b>'+(G.an?Math.round(G.ok/G.an*100):0)+'%</b></div>'+hallMarkup()+'<button onclick="start()">↻ VOLVER A JUGAR</button>')}
function results(){if(!G.recordChecked){G.recordChecked=true;const record={coins:G.co,level:G.lv,correct:G.ok};if(hallStorageAvailable&&qualifiesForHall(record)){requestInitials(record);return}}renderResults()}

/* ============ GRÁFICOS PIXEL ART (canvas 320x180) ============ */
const COL=["#e0202e","#ffd23f","#2a3cc0","#ffffff","#38d66b","#ff8a3d"];
const CR=Array.from({length:7},()=>Array.from({length:64},()=>rnd(COL)));
function presenter(x,y,now){const m=S.mood,tk=S.talk&&((now/130|0)%2),hp=m=="h"||m=="a",clap=m=="a"&&((now/140|0)%2),bob=hp?((now/160|0)%2)*2:0;y-=bob;
 R(x-9,y+22,18,20,"#2a3cc0");R(x-2,y+22,4,18,"#fff");R(x-4,y+24,8,3,"#e0202e");
 if(hp){R(x-14,y+8-((now/160|0)%2)*3,4,16,"#2a3cc0");R(x+10,y+8+((now/160|0)%2)*3,4,16,"#2a3cc0");R(x-14,y+5,4,4,"#f2b37a");R(x+10+(clap?2:0),y+5,4,4,"#f2b37a");if(m=="a")R(x-12,y+2,18,2,"#ffd23f")}
 else{R(x-13,y+24,4,12,"#2a3cc0");R(x+9,y+24,4,12,"#2a3cc0");R(x+11,y+34,6,2,"#444")}
 R(x-7,y+7,14,14,"#f2b37a");R(x-8,y+3,16,6,"#3b2210");R(x-8,y+8,2,5,"#3b2210");R(x+6,y+8,2,5,"#3b2210");
 if(m=="k"){R(x-5,y+13,3,1,"#000");R(x+3,y+12,2,3,"#000")}
 else if(m=="u"){R(x-5,y+11,3,4,"#fff");R(x+2,y+11,3,4,"#fff");R(x-4,y+12,2,2,"#000");R(x+3,y+12,2,2,"#000")}
 else if(m=="s"||m=="x"){R(x-5,y+13,3,1,"#000");R(x+2,y+13,3,1,"#000");R(x-6,y+10,4,1,"#3b2210");R(x+2,y+10,4,1,"#3b2210")}
 else if(m=="w"){R(x-5,y+11,3,4,"#fff");R(x+2,y+11,3,4,"#fff");R(x-4,y+12,2,2,"#000");R(x+3,y+12,2,2,"#000");R(x+8,y+10,2,3,"#4fc3f7")}
 else{R(x-5,y+12,2,3,"#000");R(x+3,y+12,2,3,"#000")}
 if(tk)R(x-3,y+16,6,4,"#7a1010");
 else if(hp){R(x-4,y+16,8,1,"#7a1010");R(x-3,y+17,6,2,"#fff")}
 else if(m=="u"){R(x-2,y+16,4,4,"#7a1010")}
 else if(m=="s"||m=="x"||m=="w"){R(x-3,y+18,6,1,"#7a1010");R(x-4,y+19,1,1,"#7a1010");R(x+3,y+19,1,1,"#7a1010")}
 else R(x-3,y+18,6,1,"#7a1010");
 R(x+13,y+26,2,8,"#222");R(x+12,y+23,4,4,"#bbb")}
function draw(now){
 raf=0;if(paused)return;now-=pausedDuration;
 const weather=(G.lv-1)%4,sky=["#6db9ed","#e78456","#101a4d","#24334a"];
 R(0,0,320,180,"#1a1040");R(0,6,320,68,sky[weather]);
 if(weather==0)R(274,17,18,18,"#ffd23f");
 else if(weather==1){R(272,32,22,22,"#ffd23f");R(272,32,22,5,"#ffb347")}
 else if(weather==2){R(275,16,16,16,"#e7e9ef");R(278,13,10,3,"#e7e9ef");for(let i=0;i<8;i++)R((i*41+12)%320,8+(i*19)%58,2,2,"#fff")}
 else{R(265,16,34,10,"#8793a8");R(273,12,22,7,"#8793a8");R(280,27,22,8,"#64748b")}
 const ch=S.cheer||(S.anim&&S.anim.k=="goal");
 for(let r=0;r<7;r++)for(let k=0;k<64;k++){const b=ch?((now/150+k*.7+r)%2<1?-3:0):((now/700+k+r)%2<1?0:-1);R(k*5+1,10+r*9+b,3,3,"#f2b37a");R(k*5+1,13+r*9+b,3,5,CR[r][k])}
 R(108,0,104,19,"#000");R(110,2,100,15,"#111a55");c.textAlign="center";c.font="bold 8px monospace";c.fillStyle="#ffd23f";c.fillText("RIVAL "+G.go+" - 0 TÚ",160,12);
 for(let i=0;i<8;i++)R(0,74+i*14,320,14,i%2?"#2f9e44":"#37b24d");
 R(0,74,320,1,"#fff");c.strokeStyle="#fff";c.lineWidth=1;c.strokeRect(244.5,92.5,80,54);R(160,75,1,105,"#ffffff66");
 const a=S.anim,p=a?(now-a.t)/1800:0,goalAnim=a&&(a.k=="goal"||a.k=="for");let bx=226,by=134,kx=307,ky=114,txt="",gl=false;
 if(goalAnim){gl=true;if(p<.35){const u=p/.35;bx=226+u*78;by=134-u*18-Math.sin(u*Math.PI)*10;ky=114+u*10;kx=307-u*5}else{bx=308;by=118;kx=302;ky=124;txt=(now/160|0)%2?"¡GOOOL!":""}}
 else if(a){if(p<.3){const u=p/.3;bx=226+u*66;by=134-u*18;kx=307-u*12;ky=114+u*4}else{const u=Math.min(p-.3,.5);bx=292-u*60;by=118+u*30;kx=295;ky=118;txt="¡PARADÓN!"}}
 R(296,98,24,2,gl&&(now/120|0)%2?"#ffd23f":"#fff");R(296,98,2,38,"#fff");R(299,100,21,36,"#1c1c3a");
 c.fillStyle="#ffffff55";for(let i=0;i<6;i++){c.fillRect(300+i*4,100,1,36);c.fillRect(299,100+i*6,21,1)}
 R(kx-4,ky,8,10,"#e8a020");R(kx-3,ky-5,6,5,"#f2b37a");R(kx-8,ky+(a&&!gl?-3:1),3,3,"#fff");R(kx+5,ky+(a&&!gl?-3:1),3,3,"#fff");R(kx-4,ky+10,3,5,"#222");R(kx+1,ky+10,3,5,"#222");
 if(weather==3)for(let i=0;i<36;i++){const x=(i*73)%320,y=(now/18+i*31)%176;R(x,y,1,5,"#b8d7ff99")}
 const up=gl?0:1,sy=112;R(213,sy,6,10,"#e0202e");R(214,sy-5,5,5,"#f2b37a");R(212,sy+10,3,6,"#222");R(217,sy+10,3,6,"#222");if(gl)R(210,sy-8,2,10,"#f2b37a");
 R(bx-2,by-2,5,5,"#fff");R(bx-1,by-1,2,2,"#000");
 presenter(36,92,now);R(6,128,60,26,"#7a4a21");R(6,128,60,3,"#ffd23f");c.fillStyle="#ffd23f";c.font="bold 8px monospace";c.fillText("QUIZ TV",36,144);
 if(txt){c.font="bold 16px monospace";c.fillStyle="#000";c.fillText(txt,162,102);c.fillStyle="#ffd23f";c.fillText(txt,160,100)}
 raf=requestAnimationFrame(draw)}

/* ============ ARRANQUE ============ */
hallOfFame=readHallOfFame();G=newG();hud();title();raf=requestAnimationFrame(draw);
