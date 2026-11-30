/* ============ UTILIDADES Y ESTADO ============ */
const $=s=>document.querySelector(s),rnd=a=>a[Math.random()*a.length|0];
const cv=$("#cv"),c=cv.getContext("2d");
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x|0,y|0,w,h)};
const DIF=["Cultura general","Clubes y competiciones","Historia y campeonatos","Récords y fútbol internacional","Solo para verdaderos aficionados"];
let G,uid=0,tmr,tw,tleft,tot,busy,ls;
const S={mood:"n",talk:0,anim:null,cheer:0};
const newG=()=>({co:0,ok:0,er:0,go:0,lv:1,an:0,used:new Set(),cur:null});
/* Retrasos cancelables: si se reinicia la partida, los pendientes se descartan */
const later=(f,ms)=>{const u=uid;setTimeout(()=>{if(u==uid)f()},ms)};

/* ============ SONIDO (WebAudio, sin archivos externos) ============ */
let AC,mus=1,sfx=1,song=null,si=0,mt;
function ac(){if(!AC)try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}if(AC&&AC.state=="suspended")AC.resume()}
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
function music(n){clearInterval(mt);song=n;si=0;if(!n)return;mt=setInterval(()=>{const f=SONGS[song][0][si++%16];if(mus&&AC&&f)tn(f,.13,"triangle",.05)},SONGS[n][1])}
$("#bm").onclick=e=>{mus=!mus;e.target.textContent="MÚSICA: "+(mus?"SÍ":"NO")};
$("#bs").onclick=e=>{sfx=!sfx;e.target.textContent="EFECTOS: "+(sfx?"SÍ":"NO")};

/* ============ PRESENTADOR: diálogos con efecto máquina de escribir ============ */
const L={ok:["¡GOLAZO de conocimiento! +100 monedas","¡Eso es! ¡Sabes de fútbol!","¡Respuesta de campeón!","¡Qué crack! ¡Sigue así!"],
 g:["¡Uy! Nos acaban de marcar. ¡Hay que reaccionar!","¡Esto se está complicando! ¡No podemos permitir otro gol!","¡Se acabó! ¡Derrota por goleada!"]};
function say(t,mood){S.mood=mood||"n";const b=$("#bub");clearInterval(tw);b.textContent="";S.talk=0;if(!t)return;let i=0;S.talk=1;tw=setInterval(()=>{b.textContent=t.slice(0,++i);if(i%3==0)SND.blip();if(i>=t.length){clearInterval(tw);S.talk=0}},28)}

/* ============ PANTALLAS ============ */
function ov(h,cls){const o=$("#ov");o.className=cls||"";o.innerHTML=h}
const hide=()=>{$("#ov").className="h"};
function title(){ov('<h1>TRIVIA<br>FOOTBALL<br>ARCADE</h1><p>El concurso donde cada error es un gol en contra.</p><button onclick="begin()">▶ COMENZAR</button>')}
function begin(){ac();music("wel");ov('<p>DON GOLAZO · tu presentador</p><button onclick="rules()">SIGUIENTE ▶</button>',"intro");say("¡Bienvenidos al concurso más futbolero! Soy Don Golazo, ¡y hoy te toca defender la portería!","h")}
function rules(){say("");ov('<h2>REGLAS DEL PARTIDO</h2><ul><li>Cada acierto suma 100 monedas.</li><li>Cada 10 aciertos subes de nivel y las preguntas se complican.</li><li>Un error o quedarte sin tiempo es un gol en contra.</li><li>Al tercer gol pierdes por goleada, sin importar tu nivel.</li></ul><button onclick="start()">¡A JUGAR!</button>')}
function hud(){$("#co").textContent=G.co;$("#lv").textContent=G.lv;$("#pr").textContent=(G.ok%10)+"/10";$("#go").textContent="●".repeat(G.go)+"○".repeat(3-G.go)}

/* ============ LÓGICA DE JUEGO ============ */
function start(){uid++;clearInterval(tmr);G=newG();hide();hud();S.anim=null;S.cheer=0;$("#opts").innerHTML="";$("#q").textContent="¡Saltan los equipos al campo!";music("gm");say("¡Empieza el partido! ¡Atento a la primera pregunta!","h");later(next,2200)}
function next(){busy=0;S.anim=null;S.cheer=0;
 const d=Math.min(G.lv,5)-1;let p=BANK[d].filter(x=>!G.used.has(x));
 for(let k=1;k<5&&!p.length;k++)for(const e of [d-k,d+k])if(BANK[e]&&!p.length)p=BANK[e].filter(x=>!G.used.has(x));
 if(!p.length){G.used.clear();p=BANK[d]} /* solo se repite si ya se agotó todo el banco */
 const q=rnd(p);G.used.add(q);G.cur=q;
 $("#q").textContent=q.q;const box=$("#opts");box.innerHTML="";
 [...q.o].sort(()=>Math.random()-.5).forEach((t,i)=>{const b=document.createElement("button");b.textContent="ABCD"[i]+") "+t;b.onclick=()=>answer(t,b);box.appendChild(b)});
 say("Nivel "+G.lv+", pregunta "+(G.an+1)+". ¡Atento!","n");SND.ask();
 tot=tleft=Math.max(10,22-2*G.lv);ls=99;tick(0);clearInterval(tmr);tmr=setInterval(tick,100,.1)}
function tick(dt){tleft=Math.max(0,tleft-dt);$("#fill").style.width=tleft/tot*100+"%";$("#tm").textContent=Math.ceil(tleft)+"s";
 const w=tleft<=5;$("#timer").classList.toggle("warn",w);
 if(w&&dt){const s=Math.ceil(tleft-.001);if(s!=ls&&s>0){ls=s;SND.tick();if(s==5)say("¡Quedan 5 segundos! ¡Rápido!","w")}}
 if(dt&&tleft<=0)answer(null)}
function answer(t,b){if(busy)return;busy=1;clearInterval(tmr);$("#timer").classList.remove("warn");G.an++;
 document.querySelectorAll("#opts button").forEach(x=>{x.disabled=true;if(x.textContent.slice(3)===G.cur.a)x.classList.add("ok")});
 if(t===G.cur.a){G.ok++;G.co+=100;SND.ok();S.anim={t:performance.now(),k:"save"};S.cheer=1;say(rnd(L.ok),"h");hud();
  later(G.ok%10==0?levelUp:next,2000)}
 else{if(b)b.classList.add("no");G.er++;G.go++;SND.bad();hud();if(t===null)say("¡Se acabó el tiempo!","w");later(goal,900)}}
function goal(){const n=G.go;S.anim={t:performance.now(),k:"goal"};S.cheer=0;SND.goal();say(L.g[n-1],n==1?"s":"w");
 if(n>=3){later(()=>{SND.whistle();S.mood="x"},1900);later(defeat,3800)}else later(next,3000)}
function levelUp(){G.lv++;SND.lvl();hud();say("¡Nivel "+G.lv+"! Ahora vienen preguntas más difíciles.","h");
 ov("<h1>NIVEL "+G.lv+"</h1><p>"+DIF[Math.min(G.lv,5)-1]+"</p><p>Monedas: "+G.co+"</p>","intro");later(()=>{hide();next()},3000)}
function defeat(){music(null);SND.lose();say("");ov('<h1>¡DERROTA POR GOLEADA!</h1><p>Rival 3 - 0 Tú</p><button onclick="results()">VER RESULTADOS ▶</button>')}
function results(){const r=G.ok<5?"Novato de la banca":G.ok<15?"Jugador de rotación":G.ok<30?"Titular indiscutible":"Leyenda del fútbol";
 if(G.ok>=20)SND.win();
 ov('<h1>RESULTADOS</h1><p>'+r+'</p><div class="st"><span>Monedas</span><b>'+G.co+'</b><span>Nivel alcanzado</span><b>'+G.lv+'</b><span>Preguntas contestadas</span><b>'+G.an+'</b><span>Aciertos</span><b>'+G.ok+'</b><span>Errores</span><b>'+G.er+'</b><span>Goles recibidos</span><b>'+G.go+'</b><span>Precisión</span><b>'+(G.an?Math.round(G.ok/G.an*100):0)+'%</b></div><button onclick="start()">↻ VOLVER A JUGAR</button>')}

/* ============ GRÁFICOS PIXEL ART (canvas 320x180) ============ */
const COL=["#e0202e","#ffd23f","#2a3cc0","#ffffff","#38d66b","#ff8a3d"];
const CR=Array.from({length:7},()=>Array.from({length:64},()=>rnd(COL)));
function presenter(x,y,now){const m=S.mood,tk=S.talk&&((now/130|0)%2),hp=m=="h",bob=hp?((now/160|0)%2)*2:0;y-=bob;
 R(x-9,y+22,18,20,"#2a3cc0");R(x-2,y+22,4,18,"#fff");R(x-4,y+24,8,3,"#e0202e");
 if(hp){R(x-14,y+8-((now/160|0)%2)*3,4,16,"#2a3cc0");R(x+10,y+8+((now/160|0)%2)*3,4,16,"#2a3cc0");R(x-14,y+5,4,4,"#f2b37a");R(x+10,y+5,4,4,"#f2b37a")}
 else{R(x-13,y+24,4,12,"#2a3cc0");R(x+9,y+24,4,12,"#2a3cc0");R(x+11,y+34,6,2,"#444")}
 R(x-7,y+7,14,14,"#f2b37a");R(x-8,y+3,16,6,"#3b2210");R(x-8,y+8,2,5,"#3b2210");R(x+6,y+8,2,5,"#3b2210");
 if(m=="s"||m=="x"){R(x-5,y+13,3,1,"#000");R(x+2,y+13,3,1,"#000");R(x-6,y+10,4,1,"#3b2210");R(x+2,y+10,4,1,"#3b2210")}
 else if(m=="w"){R(x-5,y+11,3,4,"#fff");R(x+2,y+11,3,4,"#fff");R(x-4,y+12,2,2,"#000");R(x+3,y+12,2,2,"#000");R(x+8,y+10,2,3,"#4fc3f7")}
 else{R(x-5,y+12,2,3,"#000");R(x+3,y+12,2,3,"#000")}
 if(tk)R(x-3,y+16,6,4,"#7a1010");
 else if(hp){R(x-4,y+16,8,1,"#7a1010");R(x-3,y+17,6,2,"#fff")}
 else if(m=="s"||m=="x"||m=="w"){R(x-3,y+18,6,1,"#7a1010");R(x-4,y+19,1,1,"#7a1010");R(x+3,y+19,1,1,"#7a1010")}
 else R(x-3,y+18,6,1,"#7a1010");
 R(x+13,y+26,2,8,"#222");R(x+12,y+23,4,4,"#bbb")}
function draw(now){
 R(0,0,320,180,"#1a1040");R(0,6,320,68,"#2b2257");
 const ch=S.cheer||(S.anim&&S.anim.k=="goal");
 for(let r=0;r<7;r++)for(let k=0;k<64;k++){const b=ch?((now/150+k*.7+r)%2<1?-3:0):((now/700+k+r)%2<1?0:-1);R(k*5+1,10+r*9+b,3,3,"#f2b37a");R(k*5+1,13+r*9+b,3,5,CR[r][k])}
 R(108,0,104,19,"#000");R(110,2,100,15,"#111a55");c.textAlign="center";c.font="bold 8px monospace";c.fillStyle="#ffd23f";c.fillText("RIVAL "+G.go+" - 0 TÚ",160,12);
 for(let i=0;i<8;i++)R(0,74+i*14,320,14,i%2?"#2f9e44":"#37b24d");
 R(0,74,320,1,"#fff");c.strokeStyle="#fff";c.lineWidth=1;c.strokeRect(244.5,92.5,80,54);R(160,75,1,105,"#ffffff66");
 const a=S.anim,p=a?(now-a.t)/1800:0;let bx=226,by=134,kx=307,ky=114,txt="",gl=false;
 if(a&&a.k=="goal"){gl=true;if(p<.35){const u=p/.35;bx=226+u*78;by=134-u*18-Math.sin(u*Math.PI)*10;ky=114+u*10;kx=307-u*5}else{bx=308;by=118;kx=302;ky=124;txt=(now/160|0)%2?"¡GOOOL!":""}}
 else if(a){if(p<.3){const u=p/.3;bx=226+u*66;by=134-u*18;kx=307-u*12;ky=114+u*4}else{const u=Math.min(p-.3,.5);bx=292-u*60;by=118+u*30;kx=295;ky=118;txt="¡PARADÓN!"}}
 R(296,98,24,2,gl&&(now/120|0)%2?"#ffd23f":"#fff");R(296,98,2,38,"#fff");R(299,100,21,36,"#1c1c3a");
 c.fillStyle="#ffffff55";for(let i=0;i<6;i++){c.fillRect(300+i*4,100,1,36);c.fillRect(299,100+i*6,21,1)}
 R(kx-4,ky,8,10,"#e8a020");R(kx-3,ky-5,6,5,"#f2b37a");R(kx-8,ky+(a&&!gl?-3:1),3,3,"#fff");R(kx+5,ky+(a&&!gl?-3:1),3,3,"#fff");R(kx-4,ky+10,3,5,"#222");R(kx+1,ky+10,3,5,"#222");
 const up=gl?0:1,sy=112;R(213,sy,6,10,"#e0202e");R(214,sy-5,5,5,"#f2b37a");R(212,sy+10,3,6,"#222");R(217,sy+10,3,6,"#222");if(gl)R(210,sy-8,2,10,"#f2b37a");
 R(bx-2,by-2,5,5,"#fff");R(bx-1,by-1,2,2,"#000");
 presenter(36,92,now);R(6,128,60,26,"#7a4a21");R(6,128,60,3,"#ffd23f");c.fillStyle="#ffd23f";c.font="bold 8px monospace";c.fillText("QUIZ TV",36,144);
 if(txt){c.font="bold 16px monospace";c.fillStyle="#000";c.fillText(txt,162,102);c.fillStyle="#ffd23f";c.fillText(txt,160,100)}
 requestAnimationFrame(draw)}

/* ============ ARRANQUE ============ */
G=newG();hud();title();requestAnimationFrame(draw);
