/* ============ UTILIDADES Y ESTADO ============ */
const $=s=>document.querySelector(s),rnd=a=>a[Math.random()*a.length|0];
const cv=$("#cv"),c=cv.getContext("2d");
const R=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x|0,y|0,w,h)};
const DIF=["Cultura general","Clubes y competiciones","Historia y campeonatos","Récords y fútbol internacional","Solo para verdaderos aficionados"];
const DIFFICULTIES={easy:{label:"Fácil",seconds:5},normal:{label:"Normal",seconds:0},legend:{label:"Leyenda",seconds:-3}};
const TOPICS={general:"General",mexico:"México",europa:"Europa",sudamerica:"Sudamérica"};
const WORLD_ROUNDS=[
 {stage:"Fase de grupos",rival:"México",short:"MEX",shirt:"#168a49",trim:"#ffffff"},
 {stage:"Octavos",rival:"Brasil",short:"BRA",shirt:"#f4d830",trim:"#168a49"},
 {stage:"Cuartos",rival:"España",short:"ESP",shirt:"#d71920",trim:"#ffd23f"},
 {stage:"Semifinal",rival:"Argentina",short:"ARG",shirt:"#8dd8f5",trim:"#ffffff"},
 {stage:"Final",rival:"Francia",short:"FRA",shirt:"#183c9e",trim:"#ffffff"}
];
const SETTINGS_KEY="triviaFootballSettings";
const ALBUM_KEY="triviaFootballAlbum";
const ACHIEVEMENTS_KEY="triviaFootballAchievements";
const DAILY_KEY="triviaFootballDaily";
const SAVE_KEY="triviaFootballSave";
let selectedDifficulty="normal",selectedTopic="general",selectedMode="classic";
let musicVolume=100,effectsVolume=100,textSize="normal",colorBlindMode=false,reduceMotion=false;
const ALBUM_CARDS=[
 {id:"char-01",name:"Tito Cometa",type:"Personaje",kind:"character",colors:["#f28a2e","#1769aa"]},
 {id:"char-02",name:"Lola Chispa",type:"Personaje",kind:"character",colors:["#d95f8d","#f0c84b"]},
 {id:"char-03",name:"Bram el Guardián",type:"Personaje",kind:"character",colors:["#79a7cf","#392b68"]},
 {id:"char-04",name:"Nico Nopal",type:"Personaje",kind:"character",colors:["#68ae58","#e87932"]},
 {id:"char-05",name:"Solana Veloz",type:"Personaje",kind:"character",colors:["#f0c84b","#ae2432"]},
 {id:"char-06",name:"Rulo Centella",type:"Personaje",kind:"character",colors:["#b69ae8","#168a8a"]},
 {id:"stadium-01",name:"Cancha Bruma",type:"Estadio",kind:"stadium",colors:["#8dd8f5","#378c53"]},
 {id:"stadium-02",name:"Estadio Luciérnaga",type:"Estadio",kind:"stadium",colors:["#ec6b19","#275b98"]},
 {id:"stadium-03",name:"Campo del Viento",type:"Estadio",kind:"stadium",colors:["#a8c9ef","#46734e"]},
 {id:"stadium-04",name:"Arena Cascabel",type:"Estadio",kind:"stadium",colors:["#ec8e9b","#377b9c"]},
 {id:"stadium-05",name:"Parque Sol Poniente",type:"Estadio",kind:"stadium",colors:["#e9a563","#397354"]},
 {id:"stadium-06",name:"Estadio Nube Azul",type:"Estadio",kind:"stadium",colors:["#a7c7dc","#49638d"]}
];
const ACHIEVEMENTS=[
 {id:"first-goal",name:"Primer gol a favor",description:"Logra tres aciertos consecutivos."},
 {id:"streak-10",name:"Racha de 10",description:"Consigue diez aciertos seguidos."},
 {id:"clean-level",name:"Sin goles en un nivel completo",description:"Completa un nivel sin recibir goles."},
 {id:"level-5",name:"Nivel 5",description:"Alcanza el nivel 5."},
 {id:"legend",name:"Leyenda",description:"Consigue 30 aciertos en una partida."}
];
let unlockedCards=new Set(),unlockedAchievements=new Set(),dailyRecord=null,savedGame=null,storageAvailable=true,achievementQueue=[],achievementToastActive=false;
const VAR_DISTRACTORS=[...new Set(BANK.flatMap(level=>level.flatMap(q=>q.o.filter(option=>option!==q.a))))];
const WHO_QUESTIONS=[
 {q:"¿QUIÉN SOY?",clues:["Jugué en Barcelona y en Inter Miami.","Gané el Mundial de 2022 con Argentina.","Me apodan La Pulga."],a:"Lionel Messi",o:["Lionel Messi","Ángel Di María","Sergio Agüero","Javier Mascherano"],tema:"sudamerica",nivel:1},
 {q:"¿QUIÉN SOY?",clues:["Nací en Madeira, Portugal.","Gané la Eurocopa de 2016.","Mi dorsal más famoso es el 7."],a:"Cristiano Ronaldo",o:["Cristiano Ronaldo","Luís Figo","Eusébio","Nani"],tema:"europa",nivel:1},
 {q:"¿QUIÉN SOY?",clues:["Soy brasileña y juego como delantera.","Fui elegida varias veces mejor jugadora del mundo.","Mi nombre es Marta."],a:"Marta",o:["Marta","Formiga","Cristiane","Sissi"],tema:"sudamerica",nivel:2},
 {q:"¿QUIÉN SOY?",clues:["Fui capitán de Argentina en México 1986.","Marqué dos goles históricos contra Inglaterra en ese partido.","Mi apellido es Maradona."],a:"Diego Maradona",o:["Diego Maradona","Mario Kempes","Gabriel Batistuta","Juan Román Riquelme"],tema:"sudamerica",nivel:2},
 {q:"¿QUIÉN SOY?",clues:["Soy brasileño y gané tres Mundiales como jugador.","Me llamaron O Rei.","Mi nombre es Pelé."],a:"Pelé",o:["Pelé","Romário","Ronaldo Nazário","Zico"],tema:"general",nivel:3}
].map((q,i)=>({...q,id:"who-"+i,tipo:"quien"}));
const TRUE_FALSE_ROUNDS=[
 {nivel:1,items:[["Un partido reglamentario tiene dos tiempos de 45 minutos.","VERDADERO"],["Un jugador puede marcar gol directamente desde un saque de banda.","FALSO"],["El saque de esquina se ejecuta desde una esquina del campo.","VERDADERO"],["Una tarjeta roja expulsa al jugador del partido.","VERDADERO"],["El fuera de juego se sanciona en un saque de banda.","FALSO"]]},
 {nivel:2,items:[["En una tanda de penales, cada equipo empieza con cinco tiros.","VERDADERO"],["El portero puede tomar con las manos un pase deliberado con el pie de un compañero.","FALSO"],["Un gol puede marcarse directamente desde un saque de esquina.","VERDADERO"],["La línea de medio campo divide el terreno en dos mitades.","VERDADERO"],["El árbitro asistente puede señalar un fuera de juego.","VERDADERO"]]},
 {nivel:3,items:[["En el fútbol, un gol vale dos puntos en el marcador.","FALSO"],["El equipo que recibe un gol siempre obtiene el siguiente saque inicial.","VERDADERO"],["Una falta dentro del área propia puede dar lugar a un penal.","VERDADERO"],["El balón debe cruzar completamente la línea para que sea gol.","VERDADERO"],["El capitán puede anular una decisión del árbitro.","FALSO"]]}
].map((round,i)=>({id:"vf-round-"+i,q:"Ronda relámpago de verdadero o falso",tema:"general",nivel:round.nivel,tipo:"ronda-vf",items:round.items.map((item,n)=>({id:"vf-"+i+"-"+n,q:item[0],a:item[1],tema:"general",tipo:"vf",nivel:round.nivel}))}));
const KIT_NAMES=["Cometas de Bahía","Unión Naranja","Lobos del Valle","Atlético Boreal","Faro Carmesí"];
const KITS=[
 {a:"Cometas de Bahía",colors:["#1769aa","#f5f5f5"],pattern:"vertical",tema:"general"},
 {a:"Unión Naranja",colors:["#ec6b19","#173d2b"],pattern:"horizontal",tema:"general"},
 {a:"Lobos del Valle",colors:["#392b68","#f0c84b"],pattern:"diagonal",tema:"general"},
 {a:"Atlético Boreal",colors:["#80d5ed","#142b46"],pattern:"split",tema:"general"},
 {a:"Faro Carmesí",colors:["#ae2432","#f2d6a2"],pattern:"checks",tema:"general"}
].map((kit,i)=>({id:"kit-"+i,q:"¿De qué club ficticio es esta camiseta?",a:kit.a,o:[kit.a,...KIT_NAMES.filter(name=>name!==kit.a).slice(0,3)],tema:kit.tema,nivel:i+1,tipo:"camiseta",kit}));
const SOUND_QUESTIONS=[
 {q:"Escucha el sonido sintetizado: ¿qué escuchaste?",a:"Un silbato",audioCue:"whistle"},
 {q:"Identifica el sonido de la tribuna.",a:"Un cántico de celebración",audioCue:"cheer"},
 {q:"¿Qué reacción sintetizada se escucha?",a:"Un abucheo",audioCue:"boo"}
].map((q,i)=>({...q,id:"sound-"+i,o:["Un silbato","Un cántico de celebración","Un abucheo"],tema:"general",nivel:i+1,tipo:"sonido"}));
const SPECIAL_QUESTIONS=[...WHO_QUESTIONS,...TRUE_FALSE_ROUNDS,...KITS,...SOUND_QUESTIONS];
let externalQuestions=[];
async function loadExternalQuestions(){if(typeof fetch!=="function")return[];try{const response=await fetch("preguntas.json");if(!response.ok)return[];const data=await response.json();if(!Array.isArray(data))return[];return data.filter(q=>q&&typeof q.q==="string"&&typeof q.a==="string"&&Array.isArray(q.o)&&q.o.includes(q.a)).map(q=>{const options=[...new Set(q.o.filter(x=>typeof x==="string"))];return{q:q.q,a:q.a,o:[q.a,...options.filter(x=>x!==q.a).slice(0,3)],tema:Object.prototype.hasOwnProperty.call(TOPICS,q.tema)?q.tema:"general",nivel:Number.isInteger(q.nivel)&&q.nivel>=1&&q.nivel<=5?q.nivel:1,tipo:"opcion"}}).filter(q=>q.o.length===4)}catch{return[]}}
const externalQuestionsReady=loadExternalQuestions().then(questions=>{externalQuestions=questions});
let G,uid=0,tmr,tw,tleft,tot,busy,ls,lastAutosaveSecond=-1,paused=false,pausedAt=0,pausedDuration=0,raf=0;
const pendingTimeouts=new Set();
const S={mood:"n",talk:0,speech:null,anim:null,cheer:0,replay:false,mascot:null};
const HALL_KEY="triviaFootballHallOfFame";
let hallStorageAvailable=true,hallOfFame=[],pendingRecord=null;
const newG=()=>({co:0,ok:0,progress:0,er:0,go:0,lv:1,round:0,an:0,streak:0,multiplier:1,used:new Set(),jokers:{},cur:null,cluesShown:0,tfRound:{active:false,items:[],index:0},championPending:false,recordChecked:false,varUsed:false,marketOpen:false,marketPending:false,purchases:{extraTime:false,shield:false,double:false},extraTime:0,shield:false,doubleRemaining:0,worldCup:false,champion:false,difficulty:selectedDifficulty,topic:selectedTopic,penaltyRound:{active:false,shots:[],hits:0,attempts:0},closingComments:null,daily:false,dailyDate:null,dailyIndex:0,dailyQuestions:[],levelGoalsStart:0,unlockedThisGame:[],finished:false});
function schedulePendingTimeout(timer,delay){timer.due=performance.now()+delay;timer.id=setTimeout(()=>{pendingTimeouts.delete(timer);timer.id=null;if(timer.uid===uid)timer.callback()},delay)}
function later(f,ms){const timer={uid,callback:f,remaining:ms,id:null,due:0};pendingTimeouts.add(timer);schedulePendingTimeout(timer,ms);return timer.id}
function pausePendingTimeouts(){const now=performance.now();for(const timer of pendingTimeouts){clearTimeout(timer.id);timer.remaining=Math.max(0,timer.due-now);timer.id=null}}
function resumePendingTimeouts(){for(const timer of pendingTimeouts)if(timer.id===null)schedulePendingTimeout(timer,timer.remaining)}
function clearTimers(){clearInterval(tmr);clearInterval(tw);clearInterval(mt);tmr=tw=mt=null;for(const timer of pendingTimeouts)clearTimeout(timer.id);pendingTimeouts.clear()}
function readHallOfFame(){try{const raw=window.localStorage.getItem(HALL_KEY);if(!raw)return[];try{const rows=JSON.parse(raw);if(!Array.isArray(rows))return[];return rows.filter(r=>r&&typeof r.initials==="string"&&/^[A-Z]{3}$/.test(r.initials)&&Number.isSafeInteger(r.coins)&&r.coins>=0&&Number.isSafeInteger(r.level)&&r.level>0&&Number.isSafeInteger(r.correct)&&r.correct>=0).sort(compareRecords).slice(0,5)}catch(e){console.warn("No se pudieron leer los récords guardados.",e);return[]}}catch(e){hallStorageAvailable=false;console.warn("El almacenamiento local no está disponible; los récords no se guardarán.",e);return[]}}
function writeHallOfFame(rows){try{window.localStorage.setItem(HALL_KEY,JSON.stringify(rows));hallStorageAvailable=true;return true}catch(e){hallStorageAvailable=false;console.warn("No se pudieron guardar los récords.",e);return false}}
function loadDifficulty(){try{const settings=JSON.parse(window.localStorage.getItem(SETTINGS_KEY)||"{}");if(settings&&typeof settings==="object"){if(DIFFICULTIES[settings.difficulty])selectedDifficulty=settings.difficulty;if(Number.isFinite(settings.musicVolume))musicVolume=Math.max(0,Math.min(100,settings.musicVolume));if(Number.isFinite(settings.effectsVolume))effectsVolume=Math.max(0,Math.min(100,settings.effectsVolume));if(["normal","large","very-large"].includes(settings.textSize))textSize=settings.textSize;if(typeof settings.colorBlindMode==="boolean")colorBlindMode=settings.colorBlindMode;if(typeof settings.reduceMotion==="boolean")reduceMotion=settings.reduceMotion;if(typeof settings.voice==="boolean")voice=settings.voice;if(typeof settings.mus==="boolean")mus=settings.mus;if(typeof settings.sfx==="boolean")sfx=settings.sfx}}catch(e){console.warn("No se pudieron leer los ajustes guardados.",e)}applyAccessibilitySettings();syncAudioButtons()}
function saveDifficulty(){try{window.localStorage.setItem(SETTINGS_KEY,JSON.stringify({difficulty:selectedDifficulty,musicVolume,effectsVolume,textSize,colorBlindMode,reduceMotion,voice,mus,sfx}))}catch(e){console.warn("No se pudieron guardar los ajustes.",e)}}
function applyAccessibilitySettings(){const root=document.documentElement;root.dataset.fontSize=textSize;root.classList.toggle("colorblind",colorBlindMode);root.classList.toggle("reduce-motion",reduceMotion)}
function updateSetting(input){
 if(input.id==="music-volume")musicVolume=Number(input.value);
 else if(input.id==="effects-volume")effectsVolume=Number(input.value);
 else if(input.id==="text-size")textSize=input.value;
 else if(input.id==="colorblind-mode")colorBlindMode=input.checked;
 else if(input.id==="reduce-motion")reduceMotion=input.checked;
 else if(input.id==="presenter-voice"){voice=input.checked;if(!voice)cancelVoice()}
 else return;
 if(input.id==="music-volume")$("#music-volume-value").textContent=musicVolume+"%";
 if(input.id==="effects-volume")$("#effects-volume-value").textContent=effectsVolume+"%";
 applyAccessibilitySettings();syncAudioButtons();saveDifficulty()
}
function compareRecords(a,b){return b.coins-a.coins||b.level-a.level||b.correct-a.correct}
function qualifiesForHall(record){return hallOfFame.length<5||compareRecords(record,hallOfFame[4])<0}
function storageError(action,error){storageAvailable=false;hallStorageAvailable=false;console.warn("No se pudo "+action+" en localStorage; la partida seguirá sin persistencia.",error)}
function readStoredJson(key,fallback){try{const raw=window.localStorage.getItem(key);return raw===null?fallback:JSON.parse(raw)}catch(e){storageError("leer datos",e);return fallback}}
function writeStoredJson(key,value){try{window.localStorage.setItem(key,JSON.stringify(value));storageAvailable=true;return true}catch(e){storageError("guardar datos",e);return false}}
function removeStoredValue(key){try{window.localStorage.removeItem(key);storageAvailable=true;return true}catch(e){storageError("borrar datos",e);return false}}
function localDateKey(date=new Date()){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0")}
function dailyQuestionsFor(date){
 const unique=new Map();for(const q of BANK.flat()){const question={...q,tipo:"opcion"},key=questionKey(question);if(!unique.has(key))unique.set(key,question)}const pool=[...unique.values()];let seed=2166136261;
 for(const char of date)seed=Math.imul(seed^char.charCodeAt(0),16777619)>>>0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 return pool.slice(0,10)
}
function validSavedQuestion(q){
 if(!q||typeof q.q!=="string"||typeof q.a!=="string")return false;
 const type=q.tipo||"opcion";
 if(!["opcion","quien","vf","camiseta","sonido"].includes(type))return false;
 if(type==="vf")return["VERDADERO","FALSO"].includes(q.a);
 if(!Array.isArray(q.o)||q.o.length!==(type==="sonido"?3:4)||!q.o.includes(q.a))return false;
 if(type==="quien"&&(!Array.isArray(q.clues)||q.clues.length!==3||q.clues.some(clue=>typeof clue!=="string")))return false;
 if(type==="camiseta"&&(!q.kit||!Array.isArray(q.kit.colors)||q.kit.colors.length!==2||q.kit.colors.some(color=>typeof color!=="string"||!/^#[0-9a-f]{6}$/i.test(color))||!["vertical","horizontal","diagonal","split","checks"].includes(q.kit.pattern)))return false;
 if(type==="sonido"&&!["whistle","cheer","boo"].includes(q.audioCue))return false;
 return true
}
function validSavedGame(value){
 if(!value||value.version!==1||!value.state||!["next","levelUp","concedeGoal","defeat","champion","startPenaltyRound","nextPenaltyQuestion","finishPenaltyRound","completeDaily","market","resumeCurrent"].includes(value.action))return false;
 const g=value.state;
 if(!Number.isSafeInteger(g.co)||g.co<0||!Number.isSafeInteger(g.ok)||g.ok<0||!Number.isSafeInteger(g.progress)||g.progress<0||!Number.isSafeInteger(g.er)||g.er<0||!Number.isSafeInteger(g.go)||g.go<0||g.go>3||!Number.isSafeInteger(g.lv)||g.lv<1||!Number.isSafeInteger(g.an)||g.an<0)return false;
 if(!Array.isArray(g.used)||g.used.some(key=>typeof key!=="string"||key.length>500)||g.used.length>2000||!DIFFICULTIES[g.difficulty]||!Object.prototype.hasOwnProperty.call(TOPICS,g.topic))return false;
 if(!Array.isArray(g.tfRound?.items)||g.tfRound.items.length>5||g.tfRound.items.some(q=>!validSavedQuestion(q)||q.tipo!=="vf")||!Number.isSafeInteger(g.tfRound.index)||g.tfRound.index<0||g.tfRound.index>5)return false;
 if(!g.penaltyRound||typeof g.penaltyRound.active!=="boolean"||!Array.isArray(g.penaltyRound.shots)||g.penaltyRound.shots.length>5||g.penaltyRound.shots.some(hit=>typeof hit!=="boolean")||!Number.isSafeInteger(g.penaltyRound.hits)||g.penaltyRound.hits<0||g.penaltyRound.hits>5||!Number.isSafeInteger(g.penaltyRound.attempts)||g.penaltyRound.attempts<0||g.penaltyRound.attempts>5)return false;
 if(typeof g.daily!=="boolean"||!Number.isSafeInteger(g.dailyIndex)||g.dailyIndex<0||g.dailyIndex>10||(g.daily&&(!/^\d{4}-\d{2}-\d{2}$/.test(g.dailyDate)||g.dailyQuestions?.length!==0))||!Number.isSafeInteger(g.levelGoalsStart)||g.levelGoalsStart<0||!Number.isSafeInteger(g.cluesShown)||g.cluesShown<0||g.cluesShown>3||typeof g.worldCup!=="boolean"||typeof g.marketOpen!=="boolean"||typeof g.marketPending!=="boolean")return false;
 if(!g.jokers||typeof g.jokers!=="object"||Object.values(g.jokers).some(value=>typeof value!=="boolean"))return false;
 if(value.currentQuestion!==null&&!validSavedQuestion(value.currentQuestion))return false;
 if(value.options!==null&&(!Array.isArray(value.options)||value.options.length<2||value.options.length>4||value.options.some(option=>typeof option!=="string"||option.length>500)||!value.options.includes(value.currentQuestion?.a)))return false;
 if(value.action==="resumeCurrent"&&(!value.currentQuestion||!Number.isFinite(value.remaining)||value.remaining<=0||value.remaining>60||!Number.isFinite(value.total)||value.total<=0||value.total>60||value.remaining>value.total))return false;
 return true
}
function loadProgress(){
 const album=readStoredJson(ALBUM_KEY,[]),achievements=readStoredJson(ACHIEVEMENTS_KEY,[]),daily=readStoredJson(DAILY_KEY,null),save=readStoredJson(SAVE_KEY,null);
 unlockedCards=new Set(Array.isArray(album)?album.filter(id=>ALBUM_CARDS.some(card=>card.id===id)):[]);
 unlockedAchievements=new Set(Array.isArray(achievements)?achievements.filter(id=>ACHIEVEMENTS.some(item=>item.id===id)):[]);
 const validResult=daily?.result&&Number.isSafeInteger(daily.result.correct)&&daily.result.correct>=0&&Number.isSafeInteger(daily.result.coins)&&daily.result.coins>=0&&Number.isSafeInteger(daily.result.goals)&&daily.result.goals>=0&&daily.result.goals<=3?{correct:daily.result.correct,coins:daily.result.coins,goals:daily.result.goals}:null;
 dailyRecord=daily&&typeof daily.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(daily.date)&&["in-progress","complete"].includes(daily.status)?{date:daily.date,status:daily.status,result:validResult}:null;
 if(save&&!validSavedGame(save)){console.warn("La partida guardada no tiene un formato válido; se ignorará.");savedGame=null}else savedGame=save;
}
function saveGameState(action="next",resumeCurrent=false){
 if(!G||G.finished)return false;
 const state={...G,used:[...G.used],dailyQuestions:[],cur:null,tfRound:{...G.tfRound,items:G.tfRound.items.map(q=>({...q}))}};
 const snapshot={version:1,action,state,currentQuestion:resumeCurrent&&G.cur?JSON.parse(JSON.stringify(G.cur)):null,options:resumeCurrent&&G.cur?[...$("#opts").querySelectorAll("button")].map(button=>button.dataset.answer):null,remaining:resumeCurrent&&G.cur?Math.max(.1,tleft):null,total:resumeCurrent&&G.cur?tot:null};
 if(!writeStoredJson(SAVE_KEY,snapshot))return false;savedGame=snapshot;return true
}
function deleteSavedGame(){savedGame=null;removeStoredValue(SAVE_KEY)}
function isDailyPlayedToday(){return dailyRecord?.date===localDateKey()&&(dailyRecord.status==="complete"||Boolean(savedGame)||Boolean(G?.daily&&!G.finished))}

/* ============ SONIDO (WebAudio, sin archivos externos) ============ */
let AC,mus=true,sfx=true,voice=false,song=null,si=0,mt;
function ac(){if(!AC){const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(!AudioContextClass)return;try{AC=new AudioContextClass()}catch(e){console.warn("No se pudo iniciar WebAudio.",e);return}}if(AC.state=="suspended")try{const resume=AC.resume();if(resume&&typeof resume.catch==="function")resume.catch(e=>console.warn("No se pudo reanudar WebAudio.",e))}catch(e){console.warn("No se pudo reanudar WebAudio.",e)}}
function tn(f,d,ty,v,dl,f2,channel="effects"){const volume=channel==="music"?musicVolume:effectsVolume;if(!AC||!f||volume<=0)return;const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+(dl||0);o.type=ty||"square";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.linearRampToValueAtTime(f2,t+d);g.gain.setValueAtTime((v??.06)*volume/100,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function nz(d,v,fq){if(!AC||effectsVolume<=0)return;const n=AC.sampleRate*d|0,bf=AC.createBuffer(1,n,AC.sampleRate),a=bf.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=bf;f.type="bandpass";f.frequency.value=fq;g.gain.setValueAtTime(v*effectsVolume/100,AC.currentTime);g.gain.linearRampToValueAtTime(0,AC.currentTime+d);s.connect(f);f.connect(g);g.connect(AC.destination);s.start()}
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
 cheer:sf(()=>{seq([392,494,587,784,587,784],"square",.09,.035);nz(.45,.025,850)}),
 boo:sf(()=>{tn(185,.45,"sawtooth",.06,0,120);nz(.4,.025,300)}),
 lvl:sf(()=>{seq([392,523,659,784,1047,1319],"square",.1);nz(1.4,.05,1000)}),
 win:sf(()=>seq([523,523,523,659,784,659,784,1047],"square",.14)),
 lose:sf(()=>seq([392,370,349,330,262,220],"triangle",.22,.09))
};
const SONGS={wel:[[523,659,784,659,523,659,784,1047,988,784,659,784,880,784,659,523],170],gm:[[196,0,196,247,0,247,262,0,196,0,196,247,0,330,294,0],140],pk:[[330,0,392,0,440,0,392,0,330,0,294,0,330,0,392,0],150],champ:[[523,659,784,1047,784,1047,1319,1568,1319,1047,784,1047,1319,1568,1760,2093],115]};
function musicLoop(){if(!song)return;clearInterval(mt);mt=setInterval(()=>{const f=SONGS[song][0][si++%16];if(mus&&AC&&f)tn(f,.13,"triangle",.05,0,undefined,"music")},SONGS[song][1])}
function music(n){clearInterval(mt);song=n;si=0;if(song)musicLoop()}
function syncAudioButtons(){$("#bm").textContent="MÚSICA: "+(mus?"SÍ":"NO");$("#bm").setAttribute("aria-pressed",String(mus));$("#bs").textContent="EFECTOS: "+(sfx?"SÍ":"NO");$("#bs").setAttribute("aria-pressed",String(sfx));$("#bv").textContent="VOZ: "+(voice?"SÍ":"NO");$("#bv").setAttribute("aria-pressed",String(voice))}
$("#bm").onclick=()=>{mus=!mus;syncAudioButtons();saveDifficulty()};
$("#bs").onclick=()=>{sfx=!sfx;syncAudioButtons();saveDifficulty()};
$("#bv").onclick=()=>{voice=!voice;syncAudioButtons();saveDifficulty();if(!voice)cancelVoice()};
function cancelVoice(){try{if(window.speechSynthesis)window.speechSynthesis.cancel()}catch(e){console.warn("No se pudo detener la voz del presentador.",e)}}
function speakText(t){if(!voice||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{const u=new window.SpeechSynthesisUtterance(t);u.lang="es-MX";window.speechSynthesis.cancel();window.speechSynthesis.speak(u)}catch(e){console.warn("No se pudo reproducir la voz del presentador.",e)}}
function vibrate(pattern){try{if(typeof navigator!=="undefined"&&typeof navigator.vibrate==="function")navigator.vibrate(pattern)}catch(e){console.warn("La vibración no está disponible en este dispositivo.",e)}}

/* ============ PRESENTADOR: diálogos con efecto máquina de escribir ============ */
const L={
 inicio:["¡Muy buenas noches, mi gente! ¡Arranca el partidazo, que ruede ese balón!","¡Se abre el telón, señoras y señores! ¡Hoy se escribe historia en la cancha!","¡Todo listo en el estadio! ¡Que hable el conocimiento y que vibre la tribuna!","¡Aficionados, acomódense! ¡Esto se va a poner bueno, bueno!","¡Pónganse de pie, que ya comenzó la fiesta del fútbol!"],
 pregunta:["¡Atención, atención! Viene la pregunta número {n}; ¡ojo con esa jugada!","¡Pregunta {n} y el estadio contiene la respiración!","¡Ahí viene, ahí viene la número {n}! ¡Concentración, campeón!","¡La pregunta {n} entra al área! ¡A ver quién remata!","¡Número {n}, señoras y señores! ¡Que no se duerma la defensa!"],
 ok:["¡Gooooool! ¡Gooooool de conocimiento! ¡Qué barbaridad, amigo!","¡Ay, ay, ay! ¡Qué respuesta, qué manera de jugar!","¡Se la sabía, se la sabía! ¡Esto es de campeonato!","¡Pégale, pégale... y adentro! ¡La mandó guardar!","¡No inventes, qué clase de aficionado tenemos! ¡Respuesta de lujo!"],
 mal:["¡Nooo, no, no! ¡Esa no era, amigo!","¡Ay, Dios mío! ¡Se va, se va... y se fue!","¡Qué lástima, qué lástima! ¡La tenía frente al arco!","¡Se le fue por un ladito! Ya dice el dicho: gol fallado, gol en contra.","¡Quiso salir jugando y perdió la pelota! ¡A levantar la cabeza!"],
 tiempo:["¡Se acabó el tiempo! ¡El reloj no perdona, señoras y señores!","¡Tic, tac, tic, tac... y nada! ¡Se durmió en los laureles!","¡Pitó el cronómetro! ¡Se nos fue el tiempo, amigos!","¡Se terminó la cuenta! ¡Esta jugada ya no alcanzó!","¡El reloj cerró el partido de esta pregunta! ¡Qué cosa!"],
 alerta:["¡Quedan cinco segundos, amigo! ¡El estadio entero te está mirando!","¡Se acaba, se acaba el tiempo! ¡Decídete, por favor!","¡Cinco segundos en el reloj! ¡Hay que resolver ya!","¡Ojo, campeón! ¡Cinco segundos y la pelota sigue en juego!","¡La cuenta regresiva aprieta! ¡Cinco, cuatro... cuidado!"],
 g:["¡Uy, uy, uy! ¡Primer gol en contra! ¡A reaccionar, que esto no se acaba!","¡Ay, ay, ay! ¡Segundo gol! ¡Otro más y nos vamos por goleada!","¡Se acabó, se acabó! ¡Tercer gol y derrota por goleada! ¡Silbatazo final!"],
 nivel:["¡Nivel {n}, señoras y señores! ¡Esto ya es de grandes ligas!","¡Pasamos al nivel {n}! ¡Agárrense, que ahora sí se pone bueno!","¡Increíble, increíble! ¡Nivel {n} y la afición está de pie!","¡Nivel {n}! ¡Aquí el que pestañea se queda en la banca!","¡Llegamos al nivel {n}! ¡Qué manera de jugar, amigos!"],
 racha:["¡{n} seguidas! ¡Este muchacho trae la pólvora cargada de sabiduría!","¡{n} al hilo, señoras y señores! ¡Esto es un recital!","¡Otra respuesta a la red! ¡Qué manera de encadenar aciertos!","¡La tribuna cuenta cada acierto y ya perdió la cuenta!","¡Sigue la racha, campeón! ¡La afición está de pie!"],
 fin:["¡Fin del partido, amigos! ¡Gracias por acompañarnos, hasta la próxima!","¡Y hasta aquí llegamos! ¡Qué partidazo, qué ambientazo! ¡Nos vemos pronto!","¡Señoras y señores, termina el encuentro! ¡Gracias por jugar!","¡Pitazo final! ¡Nos despedimos desde esta cancha, amigos!","¡Hasta aquí la transmisión! ¡Vuelvan pronto, aficionados!"],
 rapidez:["¡Qué velocidad! ¡Le ganó la carrera al cronómetro!","¡Respuesta relámpago! ¡Bonus de rapidez para la tribuna!","¡Voló, voló! ¡Llegó antes que el silbatazo!","¡Qué reflejos, amigo! ¡Cayó el premio por velocidad!","¡Ni el reloj lo alcanzó! ¡Bonus de rapidez!"],
 rachaCinco:["¡Cinco seguidas, señoras y señores! ¡Esto es un recital!","¡Cinco al hilo! ¡Qué exhibición de conocimiento!","¡La quinta consecutiva y el estadio se viene abajo!","¡Cinco respuestas de campeonato, amigo!","¡Esto ya es una racha histórica: cinco seguidas!"],
 tandaInicio:["¡Tanda de penales! Cinco tiros para definir quién manda en esta cancha.","¡Llegó la hora de los penales! ¡Portero listo, balón al manchón!","¡Se define desde los once pasos! ¡Que tiemble ese arquero!","¡Cinco disparos, cinco oportunidades de hacer historia!","¡Arranca la tanda! ¡A cobrar con sangre fría, campeón!"],
 tandaGana:["¡Cuatro o más a la red! ¡Tanda ganada y premio de 300 monedas!","¡Qué temple desde los once pasos! ¡La tanda es nuestra!","¡El portero rival no pudo con esta puntería! ¡300 monedas!","¡Se acabó la tanda y salimos victoriosos!","¡La tribuna celebra! ¡Ganamos los penales y cobramos el premio!"],
 atajada:["¡Atajada! ¡El escudo se interpuso y nos salvó del gol!","¡Qué reflejos! ¡El escudo detuvo el disparo!","¡Atajadón de último minuto! ¡No cuenta ese gol!","¡El portero se estiró y la sacó! ¡Seguimos con el mismo marcador!","¡Salvada monumental! ¡El escudo hizo su trabajo!"],
 var:["¡El VAR pide revisar la jugada! ¡Nueva opción para responder!","¡Revisión en la cabina! Mismo enunciado, nuevas respuestas.","¡Señoras y señores, entra el VAR! ¡Aprovecha la repetición!","¡La tecnología cambia las opciones, pero no la pregunta!","¡Atención! El VAR te da otra lectura de esta jugada!"],
 mercado:["¡Se abre el mercado de fichajes! ¡Refuerza tu equipo antes del próximo desafío!","¡Hora de pasar por la tienda del estadio! ¡Elige bien tu refuerzo!","¡Hay monedas en la bolsa! ¿Qué fichaje necesita este equipo?","¡Pausa en el torneo! ¡Es momento de reforzar la plantilla!","¡Directiva y afición esperan tu decisión en el mercado!"],
 comodin50:["¡Dos opciones fuera! ¡Ahora sí, a tirar con ventaja!","¡El 50/50 despejó el área! ¡Elige con cabeza!","¡Menos opciones, más cerca del gol!","¡Comodín utilizado! ¡Que venga esa respuesta!","¡La defensa rival perdió dos opciones!"],
 comodinTiempo:["¡Un respiro extra para pensar! ¡Aprovecha la jugada!","¡Diez segundos más en el reloj, amigos!","¡Más tiempo para preparar el remate!","¡Pausa táctica! El cronómetro te da diez segundos.","¡El reloj te concede otra oportunidad!"],
 comodinSaltar:["¡Saltamos esta jugada y seguimos en el partido!","¡Cambio de pregunta, sin falta y sin penalización!","¡Dejamos atrás esta pelota! ¡Viene otra!","¡Pase adelante, amigos! ¡Siguiente pregunta!","¡Esa jugada queda atrás; que ruede la siguiente!"],
 entrevistaPocos:["Partido bravo, amigo: faltó afinar la puntería, pero la cancha siempre da revancha.","Hoy costó encontrar el arco; toca entrenar y volver con más fuerza.","No fue la tarde soñada, pero cada error enseña una jugada nueva.","La tribuna reconoce el esfuerzo: a veces la pelota no quiere entrar.","Hay que pasar la página y preparar el siguiente partido."],
 entrevistaMedios:["Buen partido, con momentos de calidad y otros para ajustar en los entrenamientos.","Se vio carácter en la cancha; con un poquito más de precisión, cambia la historia.","La afición disfrutó el encuentro: hubo buenas jugadas y aprendizaje.","Fue una actuación pareja, de esas que dejan ganas de ir por más.","El equipo compitió con corazón; ahora toca pulir los detalles."],
 entrevistaMuchos:["¡Qué exhibición, señoras y señores! Hoy la pelota obedeció cada jugada.","¡Partidazo de alto calibre! La afición se va con una sonrisa de oreja a oreja.","¡Qué barbaridad de conocimiento! Hoy se jugó con cabeza, corazón y goles.","¡La tribuna está de pie! Una actuación para contarla en la sobremesa.","¡Noche redonda, amigos! Se ganó con clase y con sabor a campeonato."]
};
const ultimaFrase={};
function frase(tipo,n){
 const opciones=L[tipo];
 if(!opciones)throw new Error("No existen frases para el evento: "+tipo);
 let indice;
 if(tipo==="g")indice=Math.max(0,Math.min(opciones.length-1,(Number(n)||1)-1));
 else{
  const anterior=ultimaFrase[tipo];
  if(opciones.length>1&&Number.isInteger(anterior)){indice=Math.floor(Math.random()*(opciones.length-1));if(indice>=anterior)indice++}
  else indice=Math.floor(Math.random()*opciones.length);
 }
 ultimaFrase[tipo]=indice;
 return opciones[indice].replace(/\{n\}/g,String(n??""));
}
function continueSpeech(){if(paused||!S.speech)return;clearInterval(tw);tw=setInterval(()=>{if(!S.speech){clearInterval(tw);tw=null;return}const s=S.speech;$("#bub").textContent=s.text.slice(0,++s.index);if(s.index%3==0)SND.blip();if(s.index>=s.text.length){clearInterval(tw);tw=null;S.speech=null;S.talk=0}},28)}
function say(t,mood){S.mood=mood||"n";clearInterval(tw);tw=null;$("#bub").textContent="";S.speech=null;S.talk=0;if(!t){cancelVoice();return}S.speech={text:t,index:0};S.talk=1;continueSpeech();speakText(t)}

/* ============ PANTALLAS ============ */
function ov(h,cls){const o=$("#ov");o.className=cls||"";o.innerHTML=h;o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");o.setAttribute("aria-label","Pantalla del juego");for(const child of $("#app").children)if(child!==o)child.inert=true;const first=o.querySelector('button:not([disabled]),input:not([disabled]),select:not([disabled])');(first||o).focus()}
const hide=()=>{const o=$("#ov");o.className="h";o.removeAttribute("role");o.removeAttribute("aria-modal");for(const child of $("#app").children)if(child!==o)child.inert=false};
function clearPresentationEffects(){S.replay=false;S.mascot=null;$("#cv").classList.remove("goal-zoom");$("#app").classList.remove("third-goal")}
function closingInterview(){
 if(!G.closingComments){const type=G.ok<5?"entrevistaPocos":G.ok<15?"entrevistaMedios":"entrevistaMuchos",count=G.ok<15?2:3;G.closingComments=shuffled(L[type]).slice(0,count);say(G.closingComments.join(" "),"h")}
 return'<section class="interview"><h2>ENTREVISTA DE CIERRE</h2>'+G.closingComments.map(comment=>"<p>"+comment+"</p>").join("")+"</section>"
}
function hallMarkup(){const rows=hallOfFame.map((r,i)=>"<tr><td>"+(i+1)+"</td><td>"+r.initials+"</td><td>"+r.coins+"</td><td>"+r.level+"</td><td>"+r.correct+"</td></tr>").join("");const body=rows?'<table><thead><tr><th>#</th><th>INICIALES</th><th>MONEDAS</th><th>NIVEL</th><th>ACIERTOS</th></tr></thead><tbody>'+rows+'</tbody></table>':"<p>Aún no hay récords.</p>";return'<section class="hall"><h2>SALÓN DE LA FAMA</h2>'+body+(!hallStorageAvailable?'<p class="storage-warning">El almacenamiento no está disponible; no se guardarán récords.</p>':"")+"</section>"}
function roundBracket(current,champion=false){return'<ol class="bracket">'+WORLD_ROUNDS.map((r,i)=>'<li class="'+(champion||i<current?"done":i===current?"current":"")+'"><span>'+r.stage+'</span><b>'+r.rival+'</b></li>').join("")+"</ol>"}
function albumScreen(){
 const cards=ALBUM_CARDS.map((card,index)=>{const unlocked=unlockedCards.has(card.id);return'<article class="album-card"><canvas class="album-art" data-card="'+card.id+'" width="64" height="64" aria-label="'+(unlocked?card.name:"Cromo bloqueado")+'"></canvas><b>'+(unlocked?card.name:"SILUETA "+String(index+1).padStart(2,"0"))+'</b><span>'+(unlocked?card.type:"BLOQUEADO")+"</span></article>"}).join("");
 ov('<h1>ÁLBUM</h1><p>'+unlockedCards.size+" / "+ALBUM_CARDS.length+' cromos desbloqueados</p><div class="album-grid">'+cards+'</div><button onclick="title()">VOLVER ▶</button>',"album");drawAlbumArt()
}
function achievementsScreen(){
 const rows=ACHIEVEMENTS.map(item=>'<li class="'+(unlockedAchievements.has(item.id)?"unlocked":"locked")+'"><b>'+(unlockedAchievements.has(item.id)?"✓ ":"▧ ")+item.name+'</b><span>'+item.description+"</span></li>").join("");
 ov('<h1>LOGROS</h1><p>'+unlockedAchievements.size+" / "+ACHIEVEMENTS.length+' desbloqueados</p><ul class="achievement-list">'+rows+'</ul><button onclick="title()">VOLVER ▶</button>',"album")
}
function clearAchievementToast(){achievementQueue=[];achievementToastActive=false;const toast=$("#achievement-toast");if(toast){toast.classList.remove("show");toast.textContent=""}}
function showNextAchievementToast(){
 if(!achievementQueue.length){achievementToastActive=false;return}
 achievementToastActive=true;let toast=$("#achievement-toast");
 if(!toast){toast=document.createElement("div");toast.id="achievement-toast";toast.setAttribute("role","status");$("#app").appendChild(toast)}
 toast.textContent="LOGRO DESBLOQUEADO · "+achievementQueue.shift();toast.classList.add("show");
 later(()=>{toast.classList.remove("show");showNextAchievementToast()},2600)
}
function unlockAchievement(id){
 const achievement=ACHIEVEMENTS.find(item=>item.id===id);if(!achievement||unlockedAchievements.has(id))return;
 unlockedAchievements.add(id);writeStoredJson(ACHIEVEMENTS_KEY,[...unlockedAchievements]);achievementQueue.push(achievement.name);if(!achievementToastActive)showNextAchievementToast()
}
function checkAchievements(positiveGoal=false){
 if(positiveGoal)unlockAchievement("first-goal");
 if(G.streak>=10)unlockAchievement("streak-10");
 if(G.ok>=30)unlockAchievement("legend");
 if(G.lv>=5)unlockAchievement("level-5")
}
function saveDailyResult(){
 if(!G.daily)return;
 dailyRecord={date:G.dailyDate,status:"complete",result:{correct:G.ok,coins:G.co,goals:G.go,level:G.lv,answered:G.an}};
 writeStoredJson(DAILY_KEY,dailyRecord)
}
function finishGame(){
 if(G.finished)return;G.finished=true;G.unlockedThisGame=[];
 const count=Math.floor(G.ok/10),newCards=ALBUM_CARDS.filter(card=>!unlockedCards.has(card.id)).slice(0,count);
 for(const card of newCards){unlockedCards.add(card.id);G.unlockedThisGame.push(card.id)}
 if(newCards.length)writeStoredJson(ALBUM_KEY,[...unlockedCards]);
 deleteSavedGame();saveDailyResult()
}
function unlockLevelAchievements(){
 if(G.go===G.levelGoalsStart)unlockAchievement("clean-level");
 G.levelGoalsStart=G.go;
 if(G.lv>=5)unlockAchievement("level-5");
 if(G.ok>=30)unlockAchievement("legend")
}
function title(){
 clearPresentationEffects();$("#world-cup").hidden=true;$("#clues").hidden=true;
 const today=isDailyPlayedToday(),dailyResult=today&&dailyRecord.status==="complete"&&dailyRecord.result?'<p class="daily-result">Reto diario · '+dailyRecord.result.correct+' aciertos · '+dailyRecord.result.coins+' monedas</p>':today?'<p class="daily-result">Reto diario de hoy ya iniciado.</p>':"";
 const dailyButton='<button onclick="startDaily()" '+(today?"disabled":"")+'>⚽ RETO DIARIO</button>';
 const continueButton=savedGame?'<button onclick="continueGame()">▶ CONTINUAR PARTIDA</button>':"";
 ov('<h1>TRIVIA<br>FOOTBALL<br>ARCADE</h1><p>El concurso donde cada error es un gol en contra.</p><div class="selectors"><label>DIFICULTAD<select id="difficulty"><option value="easy">Fácil · +5 s</option><option value="normal">Normal</option><option value="legend">Leyenda · −3 s · sin comodines</option></select></label><label>TEMA<select id="topic"><option value="general">General</option><option value="mexico">México</option><option value="europa">Europa</option><option value="sudamerica">Sudamérica</option></select></label><label>MODO<select id="mode"><option value="classic">Partido clásico</option><option value="worldcup">Modo Mundial</option></select></label></div>'+continueButton+dailyButton+'<button onclick="albumScreen()">ÁLBUM · '+unlockedCards.size+'/'+ALBUM_CARDS.length+'</button><button onclick="achievementsScreen()">LOGROS · '+unlockedAchievements.size+'/'+ACHIEVEMENTS.length+'</button><button type="button" aria-label="Abrir menú de configuración" onclick="settingsScreen()">⚙ CONFIGURACIÓN</button>'+dailyResult+hallMarkup()+'<p class="keys">Responde con A-D o 1-4 · P para pausar</p><button onclick="begin()">▶ COMENZAR</button>');
 $("#difficulty").value=selectedDifficulty;$("#topic").value=selectedTopic;$("#mode").value=selectedMode
}
function settingsScreen(){
 ov('<h1>CONFIGURACIÓN</h1><div class="settings-list"><label for="music-volume">Volumen de música <span id="music-volume-value">'+musicVolume+'%</span></label><input id="music-volume" type="range" min="0" max="100" step="1" value="'+musicVolume+'" aria-label="Volumen de música">'+
 '<label for="effects-volume">Volumen de efectos <span id="effects-volume-value">'+effectsVolume+'%</span></label><input id="effects-volume" type="range" min="0" max="100" step="1" value="'+effectsVolume+'" aria-label="Volumen de efectos">'+
 '<label for="text-size">Tamaño de letra</label><select id="text-size" aria-label="Tamaño de letra"><option value="normal">Normal</option><option value="large">Grande</option><option value="very-large">Muy grande</option></select>'+
 '<label class="setting-check" for="colorblind-mode"><input id="colorblind-mode" type="checkbox"> Modo daltónico: azul/naranja y símbolos</label>'+
 '<label class="setting-check" for="reduce-motion"><input id="reduce-motion" type="checkbox"> Reducir movimiento y parpadeos</label>'+
 '<label class="setting-check" for="presenter-voice"><input id="presenter-voice" type="checkbox"> Voz del presentador (es-MX)</label></div>'+
 '<button type="button" onclick="title()">VOLVER AL MENÚ</button>',"settings");
 $("#text-size").value=textSize;$("#colorblind-mode").checked=colorBlindMode;$("#reduce-motion").checked=reduceMotion;$("#presenter-voice").checked=voice
}
function begin(){selectedDifficulty=$("#difficulty").value;selectedTopic=$("#topic").value;selectedMode=$("#mode").value;saveDifficulty();ac();music("wel");ov('<p>DON GOLAZO · tu presentador</p><button onclick="rules()">SIGUIENTE ▶</button>',"intro");say(frase("inicio"),"h")}
function rules(){say("");const mode=selectedMode==="worldcup"?"Mundial: cinco rondas, diez aciertos por ronda y rival distinto.":"Partido clásico.";ov('<h2>REGLAS DEL PARTIDO</h2><p>'+DIFFICULTIES[selectedDifficulty].label+" · "+TOPICS[selectedTopic]+" · "+mode+'</p><ul><li>Cada acierto suma 100 monedas; 3 seguidos dan x2 y 5 dan x3.</li><li>Quién soy: 300 monedas con 1 pista, 200 con 2 y 100 con 3 (base más bonus).</li><li>Si respondes con más de la mitad del tiempo, ganas 50 monedas.</li><li>Comodines disponibles salvo en Leyenda.</li><li>También hay rondas relámpago, camisetas ficticias y sonidos sintetizados.</li><li>Cada 10 aciertos subes de nivel. Un error suma un gol; al tercero termina la partida.</li><li>Responde con A-D o 1-4. Pulsa P para pausar.</li></ul><button onclick="start()">¡A JUGAR!</button>')}
function pauseGame(){if(paused||busy||!G.cur)return;paused=true;pausedAt=performance.now();clearInterval(tmr);tmr=null;clearInterval(tw);tw=null;clearInterval(mt);mt=null;pausePendingTimeouts();try{if(window.speechSynthesis)window.speechSynthesis.pause()}catch(e){console.warn("No se pudo pausar la voz del presentador.",e)}if(raf)cancelAnimationFrame(raf);raf=0;$("#app").classList.add("paused");$("#bp").setAttribute("aria-pressed","true");updatePowerups();ov('<h1>PAUSA</h1><p>El tiempo está detenido.</p><button onclick="resumeGame()">CONTINUAR</button><button onclick="exitPause()">SALIR</button>',"pause")}
function gameTime(){return performance.now()-pausedDuration}
function resumeGame(){if(!paused)return;pausedDuration+=performance.now()-pausedAt;pausedAt=0;paused=false;$("#app").classList.remove("paused");$("#bp").setAttribute("aria-pressed","false");hide();updatePowerups();tmr=setInterval(tick,100,.1);musicLoop();resumePendingTimeouts();try{if(window.speechSynthesis)window.speechSynthesis.resume()}catch(e){console.warn("No se pudo reanudar la voz del presentador.",e)}continueSpeech();raf=requestAnimationFrame(draw)}
function exitPause(){if(!paused)return;paused=false;pausedAt=0;pausedDuration=0;uid++;clearTimers();clearAchievementToast();cancelVoice();$("#app").classList.remove("paused");$("#bp").setAttribute("aria-pressed","false");G=newG();busy=0;S.speech=null;S.talk=0;S.anim=null;S.cheer=0;clearPresentationEffects();$("#bub").textContent="";$("#timer").classList.remove("warn");$("#opts").innerHTML="";$("#powerups").hidden=true;$("#penalty-score").hidden=true;$("#bonus-float").classList.remove("show");music("wel");hud();title();raf=requestAnimationFrame(draw)}
function hud(){$("#co").textContent=G.co;$("#mult").textContent="x"+G.multiplier;$("#lv").textContent=G.lv;$("#pr").textContent=(G.progress%10)+"/10";$("#go").textContent="●".repeat(G.go)+"○".repeat(3-G.go);const boost=$("#boost"),active=[];if(G.extraTime)active.push("+3s");if(G.shield)active.push("ESCUDO");if(G.doubleRemaining)active.push("×2 · "+G.doubleRemaining);boost.hidden=!active.length;boost.textContent=active.join(" ");updatePowerups()}
function updatePowerups(){const disabled=G.difficulty==="legend"||!G.cur||G.penaltyRound.active||G.marketOpen||G.cur.tipo==="vf";$("#powerups").hidden=disabled;const cost={fifty:150,time:100,skip:250};document.querySelectorAll("#powerups [data-joker]").forEach(b=>{const k=b.dataset.joker;b.disabled=paused||busy||disabled||G.jokers[k]||G.co<cost[k]||(k==="time"&&tleft>=tot)});$("#bvar").disabled=paused||busy||disabled||G.cur?.tipo==="sonido"||G.varUsed||G.co<200;$("#bp").disabled=paused||busy||!G.cur}
function flashMultiplier(){const el=$("#mult");el.classList.remove("flash");void el.offsetWidth;el.classList.add("flash")}
function showBonuses(items){const el=$("#bonus-float");el.textContent=items.map(({amount,label})=>"+"+amount+" "+label).join(" · ");el.classList.remove("show");void el.offsetWidth;el.classList.add("show")}
$("#powerups").addEventListener("click",e=>{const b=e.target.closest("button[data-joker]");if(b)useJoker(b.dataset.joker)});
$("#bvar").onclick=()=>useVAR();
$("#bp").onclick=()=>pauseGame();
$("#ov").addEventListener("input",e=>{if(e.target.id==="music-volume"||e.target.id==="effects-volume")updateSetting(e.target)});
$("#ov").addEventListener("change",e=>{if(e.target.id==="difficulty"){selectedDifficulty=e.target.value;saveDifficulty()}else if(e.target.id==="topic")selectedTopic=e.target.value;else if(e.target.id==="mode")selectedMode=e.target.value;else if(["text-size","colorblind-mode","reduce-motion","presenter-voice"].includes(e.target.id))updateSetting(e.target)});
$("#ov").addEventListener("keydown",e=>{if(e.key!=="Tab"||$("#ov").classList.contains("h"))return;const focusable=[...$("#ov").querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')];if(!focusable.length){e.preventDefault();$("#ov").focus();return}const first=focusable[0],last=focusable[focusable.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}});
$("#ov").addEventListener("click",e=>{const b=e.target.closest("[data-market]");if(!b)return;if(b.dataset.market==="continue")leaveMarket();else buyTransfer(b.dataset.market)});
document.addEventListener("keydown",e=>{if(e.altKey||e.ctrlKey||e.metaKey||["INPUT","TEXTAREA"].includes(document.activeElement?.tagName))return;const key=e.key.toLowerCase();if(key==="p"){if(paused)resumeGame();else if(G.cur&&!busy)pauseGame();e.preventDefault();return}if(paused||busy||!G.cur)return;const buttons=[...$("#opts").querySelectorAll("button")];let button;if("1234".includes(key))button=buttons[Number(key)-1];else if("abcd".includes(key))button=buttons.find(b=>b.textContent[0]===key.toUpperCase());else return;if(button&&!button.disabled){e.preventDefault();button.click()}});

/* ============ LÓGICA DE JUEGO ============ */
function updateWorldCup(){const el=$("#world-cup");if(!G.worldCup){el.hidden=true;el.textContent="";return}const r=WORLD_ROUNDS[G.round];el.hidden=false;el.innerHTML='<span class="kit" style="--kit:'+r.shirt+';--trim:'+r.trim+'"></span>MUNDIAL · RONDA '+(G.round+1)+"/5 · "+r.stage+" · RIVAL: "+r.rival}
function eligibleQuestion(q){return q.tema==="general"||q.tema===G.topic}
function questionsForLevel(level,includeSpecial=true){const items=[...(BANK[level]||[]),...externalQuestions.filter(q=>q.nivel===level+1)];if(includeSpecial)items.push(...SPECIAL_QUESTIONS.filter(q=>q.nivel===level));return items}
async function start(dailyDate=null){uid++;const run=uid;clearTimers();clearAchievementToast();paused=false;pausedAt=0;pausedDuration=0;busy=0;$("#app").classList.remove("paused");clearPresentationEffects();G=newG();G.worldCup=selectedMode==="worldcup";G.difficulty=selectedDifficulty;G.topic=selectedTopic;G.round=0;G.daily=typeof dailyDate==="string";G.dailyDate=G.daily?dailyDate:null;G.dailyQuestions=G.daily?dailyQuestionsFor(dailyDate):[];G.levelGoalsStart=G.go;hide();hud();updateWorldCup();S.anim=null;S.cheer=0;$("#opts").innerHTML="";$("#clues").hidden=true;$("#powerups").hidden=true;$("#penalty-score").hidden=true;$("#bonus-float").classList.remove("show");$("#q").textContent="¡Saltan los equipos al campo!";music("gm");say(frase("inicio"),"h");saveGameState("next");await externalQuestionsReady;if(run===uid)later(next,2200)}
function startDaily(){
 const date=localDateKey();if(dailyRecord?.date===date)return;
 dailyRecord={date,status:"in-progress",result:null};writeStoredJson(DAILY_KEY,dailyRecord);selectedMode="classic";start(date)
}
function runSavedAction(action){
 const actions={next,levelUp,concedeGoal,defeat,champion,startPenaltyRound,nextPenaltyQuestion,finishPenaltyRound,completeDaily,market:showMarket};
 (actions[action]||next)()
}
async function continueGame(){
 const checkpoint=savedGame;if(!checkpoint)return;await externalQuestionsReady;if(savedGame!==checkpoint)return;
 uid++;const run=uid;clearTimers();clearAchievementToast();paused=false;pausedAt=0;pausedDuration=0;busy=0;
 G={...checkpoint.state,used:new Set(checkpoint.state.used),cur:null,dailyQuestions:checkpoint.state.daily?dailyQuestionsFor(checkpoint.state.dailyDate):[]};
 selectedDifficulty=G.difficulty;selectedTopic=G.topic;selectedMode=G.worldCup?"worldcup":"classic";G.penaltyRound={...G.penaltyRound};
 $("#app").classList.remove("paused");clearPresentationEffects();hide();hud();updateWorldCup();$("#opts").innerHTML="";$("#clues").hidden=true;$("#powerups").hidden=true;$("#penalty-score").hidden=true;ac();music(G.penaltyRound.active?"pk":"gm");
 if(G.penaltyRound.active)updatePenaltyScore();
 if(checkpoint.currentQuestion){if(run===uid)showQuestion(checkpoint.currentQuestion,checkpoint.remaining,true,checkpoint.total,checkpoint.options)}
 else if(run===uid)runSavedAction(checkpoint.action)
}
function takeUnusedQuestion(includeSpecial=true){const d=Math.min(G.lv,5)-1;const eligible=level=>questionsForLevel(level,includeSpecial).filter(q=>eligibleQuestion(q)&&(includeSpecial||q.tipo==="opcion")&&!G.used.has(questionKey(q)));let available=eligible(d);for(let k=1;k<5&&!available.length;k++)for(const e of [d-k,d+k])if(e>=0&&e<5&&!available.length)available=eligible(e);if(!available.length)return null;const q=rnd(available);G.used.add(questionKey(q));return q}
function renderOptions(q,options=q.o){const box=$("#opts");box.innerHTML="";shuffled(options).forEach((text,i)=>{const b=document.createElement("button");b.type="button";b.dataset.answer=text;b.textContent="ABCD"[i]+") "+text;b.setAttribute("aria-label","Opción "+"ABCD"[i]+": "+text);b.onclick=()=>answer(text,b);box.appendChild(b)})}
function shuffled(items){const copy=[...items];for(let i=copy.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[copy[i],copy[j]]=[copy[j],copy[i]]}return copy}
function questionKey(q){const detail=q.tipo==="quien"?q.clues.join("|"):q.tipo==="camiseta"?q.kit.pattern+"|"+q.kit.colors.join("|")+"|"+q.a:q.tipo==="sonido"?q.audioCue:q.tipo==="ronda-vf"?q.items.map(item=>item.q).join("|"):"";return(q.q+"|"+detail).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[¿?¡!,.:;]/g,"").replace(/\s+/g," ").trim().toLowerCase()}
function renderWhoClues(q){const box=$("#clues");box.textContent="";q.clues.slice(0,G.cluesShown).forEach((clue,i)=>{const line=document.createElement("div");line.textContent="PISTA "+(i+1)+" · "+clue;box.appendChild(line)})}
function renderQuestion(q,resuming=false,savedOptions=null){const clues=$("#clues");clues.hidden=q.tipo!=="quien"&&q.tipo!=="sonido";clues.textContent="";if(q.tipo==="quien"){if(!resuming)G.cluesShown=1;renderWhoClues(q);renderOptions(q,savedOptions||q.o)}else if(q.tipo==="vf")renderOptions(q,savedOptions||["VERDADERO","FALSO"]);else if(q.tipo==="sonido"){clues.textContent="ESCUCHA EL SONIDO GENERADO Y ELIGE UNA OPCIÓN.";renderOptions(q,savedOptions||q.o)}else renderOptions(q,savedOptions||q.o)}
function revealWhoClues(){if(G.cur?.tipo!=="quien")return;const count=Math.min(3,1+Math.floor((tot-tleft)/5));if(count>G.cluesShown){G.cluesShown=count;renderWhoClues(G.cur)}}
function advanceTrueFalseRound(){if(!G.tfRound.active)return;G.tfRound.index++;if(G.tfRound.index>=G.tfRound.items.length)G.tfRound={active:false,items:[],index:0}}
function showQuestion(q,duration,resuming=false,totalDuration=null,savedOptions=null){
 G.cur=q;busy=0;if(!resuming)G.jokers={};
 $("#q").textContent=G.daily?"RETO DIARIO · "+G.dailyIndex+"/10 · "+q.q:q.tipo==="vf"?"RELÁMPAGO V/F · "+(G.tfRound.index+1)+"/5 · "+q.q:q.q;
 renderQuestion(q,resuming,savedOptions);
 if(resuming){tot=totalDuration;tleft=Math.min(duration,totalDuration)}else{tot=tleft=duration??Math.max(10,22-2*G.lv)+G.extraTime+DIFFICULTIES[G.difficulty].seconds;if(q.tipo==="quien")tot=tleft=Math.max(12,tot)}
 $("#bar").setAttribute("aria-valuemax",String(Math.ceil(tot)));lastAutosaveSecond=Math.ceil(tleft);ls=99;updateWorldCup();say(frase("pregunta",G.an+1),"n");SND.ask();if(q.tipo==="sonido")SND[q.audioCue]();if(q.tipo==="vf")updatePowerups();tick(0);clearInterval(tmr);tmr=setInterval(tick,100,.1);saveGameState("resumeCurrent",true)
}
function showTrueFalseStatement(){const round=G.tfRound;if(!round.active)return;showQuestion(round.items[round.index],5);if(round.index===0&&G.tfRound.items.length===5){SND.whistle();SND.cheer()}}
function next(){busy=0;S.anim=null;S.cheer=0;S.replay=false;S.mascot=null;$("#cv").classList.remove("goal-zoom");$("#app").classList.remove("third-goal");if(G.marketPending){showMarket();return}if(G.championPending&&!G.tfRound.active){champion();return}
 if(G.daily){if(G.dailyIndex>=10){completeDaily();return}const dailyQuestion=G.dailyQuestions[G.dailyIndex++];if(!dailyQuestion)throw new Error("No se pudo reconstruir el reto diario guardado.");G.used.add(questionKey(dailyQuestion));showQuestion(dailyQuestion);return}
 if(G.tfRound.active){showTrueFalseStatement();return}
 $("#penalty-score").hidden=true;const q=takeUnusedQuestion();
 if(!q){clearInterval(tmr);tmr=null;busy=1;$("#opts").innerHTML="";$("#clues").hidden=true;$("#powerups").hidden=true;$("#q").textContent="¡Banco de preguntas completado!";say(frase("fin"),"h");later(results,1500);return}
 if(q.tipo==="ronda-vf"){G.tfRound={active:true,items:q.items,index:0};G.tfRound.items.forEach(item=>G.used.add(questionKey(item)));showTrueFalseStatement();return}
 showQuestion(q)}
function tick(dt){if(paused)return;tleft=Math.max(0,tleft-dt);revealWhoClues();$("#fill").style.width=tleft/tot*100+"%";$("#tm").textContent=Math.ceil(tleft)+"s";$("#tm").setAttribute("aria-label",Math.ceil(tleft)+" segundos restantes");$("#bar").setAttribute("aria-valuenow",String(Math.ceil(tleft)));$("#bar").setAttribute("aria-valuetext",Math.ceil(tleft)+" segundos restantes");
 const w=tleft<=5;$("#timer").classList.toggle("warn",w);updatePowerups();
 const currentSecond=Math.ceil(tleft);if(dt&&G.cur&&!busy&&currentSecond!==lastAutosaveSecond){lastAutosaveSecond=currentSecond;saveGameState("resumeCurrent",true)}
 if(w&&dt){const s=Math.ceil(tleft-.001);if(s!=ls&&s>0){ls=s;SND.tick();if(s==5)say(frase("alerta"),"w")}}
 if(dt&&tleft<=0)answer(null)}
function useJoker(kind){const cost={fifty:150,time:100,skip:250}[kind];if(!cost||G.difficulty==="legend"||paused||busy||!G.cur||G.cur.tipo==="vf"||G.jokers[kind]||G.co<cost||(kind==="time"&&tleft>=tot))return;
 G.co-=cost;G.jokers[kind]=true;hud();
 if(kind==="fifty"){const wrong=[...$("#opts").querySelectorAll("button")].filter(b=>b.dataset.answer!==G.cur.a);for(let i=0;i<2;i++)wrong.splice(Math.random()*wrong.length|0,1)[0].remove();say(frase("comodin50"),"k");saveGameState("resumeCurrent",true)}
 else if(kind==="time"){tleft=Math.min(tot,tleft+10);tick(0);say(frase("comodinTiempo"),"u");saveGameState("resumeCurrent",true)}
 else{busy=1;clearInterval(tmr);$("#timer").classList.remove("warn");document.querySelectorAll("#opts button").forEach(b=>b.disabled=true);if(G.tfRound.active)advanceTrueFalseRound();updatePowerups();say(frase("comodinSaltar"),"h");saveGameState("next");later(next,450)}}
function useVAR(){if(G.difficulty==="legend"||paused||busy||G.marketOpen||!G.cur||G.cur.tipo==="vf"||G.cur.tipo==="sonido"||G.penaltyRound.active||G.varUsed||G.co<200)return;
 const current=[...$("#opts").querySelectorAll("button")].map(b=>b.dataset.answer);
 const wrong=shuffled(VAR_DISTRACTORS.filter(option=>option!==G.cur.a&&!current.includes(option)));
 if(wrong.length<3){console.error("No hay suficientes respuestas alternativas para el VAR.");return}
 G.co-=200;G.varUsed=true;hud();renderOptions(G.cur,[G.cur.a,...wrong.slice(0,3)]);tleft=tot;ls=99;tick(0);clearInterval(tmr);tmr=setInterval(tick,100,.1);say(frase("var"),"k");saveGameState("resumeCurrent",true)}
function showMarket(){G.marketPending=false;G.marketOpen=true;G.cur=null;busy=1;$("#powerups").hidden=true;$("#penalty-score").hidden=true;updatePowerups();const offers=[["extraTime","MÁS TIEMPO","+3 s en cada pregunta · 300",300],["shield","ESCUDO","Anula el siguiente gol · 500",500],["double","BONUS DOBLE","Duplica las monedas de las próximas 5 respuestas · 250",250]];
 const buttons=offers.map(([key,name,detail,cost])=>'<button type="button" class="market-offer" data-market="'+key+'" '+(G.purchases[key]||G.co<cost?"disabled":"")+'><b>'+name+"</b><span>"+(G.purchases[key]?"FICHADO":detail)+"</span></button>").join("");
 ov('<h1>MERCADO DE FICHAJES</h1><p>Monedas disponibles: '+G.co+"</p>"+buttons+'<button type="button" data-market="continue">CONTINUAR AL SIGUIENTE NIVEL ▶</button>',"market");say(frase("mercado"),"a");saveGameState("market")}
function buyTransfer(key){if(!G.marketOpen)return;const offers={extraTime:{cost:300,apply:()=>{G.extraTime=3}},shield:{cost:500,apply:()=>{G.shield=true}},double:{cost:250,apply:()=>{G.doubleRemaining=5}}},offer=offers[key];if(!offer||G.purchases[key]||G.co<offer.cost)return;G.co-=offer.cost;G.purchases[key]=true;offer.apply();hud();showMarket()}
function leaveMarket(){if(!G.marketOpen)return;G.marketOpen=false;hide();next()}
function penaltyMarks(){const shots=G.penaltyRound.shots;return shots.map(hit=>hit?"●":"○").join("")+"○".repeat(5-shots.length)}
function updatePenaltyScore(){const round=G.penaltyRound;$("#penalty-score").textContent="PENALES · "+penaltyMarks()+" · "+round.attempts+"/5";$("#penalty-score").hidden=!round.active}
function startPenaltyRound(){G.penaltyRound={active:true,shots:[],hits:0,attempts:0};G.cur=null;busy=0;S.anim=null;S.cheer=0;$("#q").textContent="¡TANDA DE PENALES! ¡Prepárate para tirar!";$("#opts").innerHTML="";$("#clues").hidden=true;$("#powerups").hidden=true;$("#penalty-score").hidden=false;music("pk");say(frase("tandaInicio"),"u");updatePenaltyScore();saveGameState("nextPenaltyQuestion");later(nextPenaltyQuestion,900)}
function nextPenaltyQuestion(){const round=G.penaltyRound;if(!round.active)return;if(round.attempts>=5){finishPenaltyRound();return}const q=takeUnusedQuestion(false);if(!q)throw new Error("Se agotaron las preguntas antes de completar la tanda de penales.");G.cur=q;busy=0;$("#q").textContent=q.q;renderQuestion(q);tot=tleft=8;$("#bar").setAttribute("aria-valuemax","8");lastAutosaveSecond=8;ls=99;updatePenaltyScore();updatePowerups();say(frase("pregunta",G.an+1),"n");SND.ask();tick(0);clearInterval(tmr);tmr=setInterval(tick,100,.1);saveGameState("resumeCurrent",true)}
function penaltyAnswer(answer){const round=G.penaltyRound;if(!round.active)return;busy=1;clearInterval(tmr);tmr=null;const double=G.doubleRemaining>0;if(double)G.doubleRemaining--;G.an++;round.attempts++;const hit=answer===G.cur.a;round.shots.push(hit);if(hit){const old=G.multiplier;round.hits++;G.ok++;G.streak++;G.multiplier=G.streak>=5?3:G.streak>=3?2:1;const factor=double?2:1,earned=100*G.multiplier*factor,fast=tleft>tot/2,bonus=fast?50*factor:0,streakGoal=G.streak%3===0;G.co+=earned+bonus;checkAchievements(streakGoal);SND.ok();vibrate(35);S.anim={t:gameTime(),k:streakGoal?"for":"save"};S.cheer=1;hud();if(G.multiplier>old)flashMultiplier();let msg=frase("ok")+" +"+earned+" monedas.";if(double)msg+=" ¡Bonus doble aplicado!";if(streakGoal)msg+=" "+frase("racha",G.streak);if(fast)msg+=" "+frase("rapidez")+" Bonus: +"+bonus+" monedas extra.";say(msg,streakGoal?"a":fast?"k":"h");if(fast)showBonuses([{amount:bonus,label:"BONUS DE RAPIDEZ"}])}else{G.er++;G.streak=0;G.multiplier=1;SND.bad();S.anim={t:gameTime(),k:"save"};S.cheer=0;hud();say(frase("mal"),"u")}updatePenaltyScore();updatePowerups();const action=round.attempts===5?"finishPenaltyRound":"nextPenaltyQuestion";saveGameState(action);later(round.attempts===5?finishPenaltyRound:nextPenaltyQuestion,900)}
function finishPenaltyRound(){const round=G.penaltyRound;if(!round.active)return;round.active=false;G.cur=null;clearInterval(tmr);tmr=null;$("#penalty-score").hidden=true;$("#opts").innerHTML="";music("gm");if(round.hits>=4){G.co+=300;hud();S.anim={t:gameTime(),k:"for"};S.cheer=1;say(frase("tandaGana"),"a");saveGameState("next");later(next,2200)}else{saveGameState("concedeGoal");later(concedeGoal,700)}}
function concedeGoal(){G.streak=0;G.multiplier=1;if(G.shield){G.shield=false;hud();S.anim={t:gameTime(),k:"shield"};S.cheer=0;say(frase("atajada"),"u");saveGameState("next");later(next,1800);return}G.go++;goal()}
function answer(t,b){if(paused||busy)return;if(G.penaltyRound.active){penaltyAnswer(t);return}busy=1;clearInterval(tmr);$("#timer").classList.remove("warn");updatePowerups();const double=G.doubleRemaining>0;if(double)G.doubleRemaining--;G.an++;
 document.querySelectorAll("#opts button").forEach(x=>{x.disabled=true;const correct=x.textContent.slice(3)===G.cur.a;if(correct){x.classList.add("ok");x.setAttribute("aria-label","Respuesta correcta: "+G.cur.a)}else if(x===b){x.setAttribute("aria-label","Respuesta incorrecta: "+x.dataset.answer)}});
 if(t===G.cur.a){const old=G.multiplier;G.ok++;G.progress++;G.streak++;G.multiplier=G.streak>=5?3:G.streak>=3?2:1;const factor=double?2:1,earned=100*G.multiplier*factor,who=G.cur.tipo==="quien",fast=tleft>tot/2,bonus=fast?50*factor:0,clueBonus=who?Math.max(0,3-G.cluesShown)*100*factor:0,streakGoal=G.streak%3===0;G.co+=earned+bonus+clueBonus;checkAchievements(streakGoal);SND.ok();vibrate(35);S.anim={t:gameTime(),k:streakGoal?"for":"save"};S.cheer=1;hud();if(G.multiplier>old)flashMultiplier();let msg=frase("ok")+" +"+earned+" monedas.";if(clueBonus)msg+=" Bonus por pistas: +"+clueBonus+".";if(double)msg+=" ¡Bonus doble aplicado!";if(streakGoal)msg+=" "+frase("racha",G.streak);if(G.multiplier>old)msg+=" ¡Racha x"+G.multiplier+"!";if(G.streak===5)msg+=" "+frase("rachaCinco");if(fast)msg+=" "+frase("rapidez")+" Bonus: +"+bonus+" monedas extra.";say(msg,streakGoal?"a":fast?"k":"h");const bonuses=[];if(fast)bonuses.push({amount:bonus,label:"BONUS DE RAPIDEZ"});if(clueBonus)bonuses.push({amount:clueBonus,label:"BONUS POR PISTAS"});if(bonuses.length)showBonuses(bonuses);if(G.cur.tipo==="vf")advanceTrueFalseRound();
  const dailyEnded=G.daily&&G.dailyIndex>=10,nextStep=dailyEnded?(G.progress%10===0?levelUp:completeDaily):G.championPending&&!G.tfRound.active?champion:G.progress%10===0?levelUp:next;
  saveGameState(nextStep===levelUp?"levelUp":nextStep===champion?"champion":nextStep===completeDaily?"completeDaily":"next");later(nextStep,2000)}
 else{if(b)b.classList.add("no");G.streak=0;G.multiplier=1;G.er++;if(G.cur.tipo==="vf")SND.boo();else SND.bad();hud();say(frase(t===null?"tiempo":"mal"),t===null?"w":"u");if(G.cur.tipo==="vf")advanceTrueFalseRound();saveGameState("concedeGoal");later(concedeGoal,900)}}
function restartCssAnimation(element,className){if(!element)return;element.classList.remove(className);void element.offsetWidth;element.classList.add(className)}
function playGoalCamera(third){const reduce=reduceMotion||window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;if(reduce)return;restartCssAnimation($("#cv"),"goal-zoom");if(third)restartCssAnimation($("#app"),"third-goal")}
function replayGoal(){S.replay=true;S.anim={t:gameTime(),k:"goal",duration:1800};later(()=>{S.replay=false;S.anim=null},1800)}
function goal(){G.streak=0;G.multiplier=1;hud();const n=G.go;S.anim={t:gameTime(),k:"goal",duration:900};S.mascot={t:gameTime(),mood:"eyes"};S.cheer=0;SND.goal();vibrate([120,50,180]);say(frase("g",n),"u");playGoalCamera(n>=3);saveGameState(n>=3?"defeat":"next");later(replayGoal,900);
 if(n>=3){later(()=>{SND.whistle();S.mood="x"},1900);later(defeat,3800)}else later(next,3000)}
function levelUp(){
 unlockLevelAchievements();
 if(G.daily&&G.dailyIndex>=10){G.lv++;checkAchievements();SND.lvl();hud();say(frase("nivel",G.lv),"a");ov("<h1>NIVEL "+G.lv+"</h1><p>Reto diario completado</p>","intro");saveGameState("completeDaily");later(completeDaily,1800);return}
 if(G.worldCup){if(G.round===WORLD_ROUNDS.length-1){if(G.tfRound.active){G.championPending=true;saveGameState("next");later(next,300);return}champion();return}G.round++;G.lv=G.round+1;checkAchievements();G.marketPending=true;SND.lvl();hud();updateWorldCup();say(frase("nivel",G.lv),"a");const r=WORLD_ROUNDS[G.round];ov("<h1>"+r.stage.toUpperCase()+"</h1>"+mascotMarkup()+"<p>Rival: "+r.rival+"</p>"+roundBracket(G.round)+'<p>Monedas: '+G.co+"</p>","intro");drawLevelMascot();saveGameState("startPenaltyRound");later(startPenaltyRound,3000);return}
 G.lv++;checkAchievements();G.marketPending=true;SND.lvl();hud();say(frase("nivel",G.lv),"a");
 ov("<h1>NIVEL "+G.lv+"</h1><p>"+DIF[Math.min(G.lv,5)-1]+"</p>"+mascotMarkup()+"<p>Monedas: "+G.co+"</p>","intro");drawLevelMascot();saveGameState("startPenaltyRound");later(startPenaltyRound,3000)}
function champion(){G.championPending=false;G.champion=true;G.cur=null;busy=1;clearInterval(tmr);tmr=null;$("#clues").hidden=true;updateWorldCup();music("champ");SND.win();finishGame();const interview=closingInterview();ov('<div class="confetti" aria-hidden="true"></div><h1>¡CAMPEONES!</h1><p>¡Ganaste la final del Mundial!</p>'+roundBracket(WORLD_ROUNDS.length,true)+interview+'<button onclick="results()">VER RESULTADOS ▶</button>',"champion")}
function defeat(){$("#clues").hidden=true;music(null);SND.lose();finishGame();const interview=closingInterview();ov('<h1>¡DERROTA POR GOLEADA!</h1><p>Rival 3 - 0 Tú</p>'+interview+'<button onclick="results()">VER RESULTADOS ▶</button>')}
function completeDaily(){if(!G.daily||G.finished)return;G.cur=null;busy=1;clearInterval(tmr);tmr=null;$("#clues").hidden=true;finishGame();results()}
function requestInitials(record){pendingRecord=record;ov('<h1>¡NUEVO RÉCORD!</h1><p>Ingresa tus iniciales de 3 letras</p><form id="record-form"><input id="initials" type="text" maxlength="3" pattern="[A-Z]{3}" autocomplete="off" autocapitalize="characters" aria-label="Tres iniciales" required><button type="submit">GUARDAR</button></form>',"record");const form=$("#record-form"),input=$("#initials");form.addEventListener("submit",e=>{e.preventDefault();saveHighScore()});input.addEventListener("input",()=>{input.value=input.value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,3)});input.focus()}
function saveHighScore(){if(!pendingRecord)return;const initials=$("#initials").value.toUpperCase().replace(/[^A-Z]/g,"").slice(0,3);if(initials.length!==3){$("#initials").focus();return}const row={...pendingRecord,initials},updated=[...hallOfFame,row].sort(compareRecords).slice(0,5);if(writeHallOfFame(updated))hallOfFame=updated;pendingRecord=null;renderResults()}
function renderResults(){const interview=closingInterview(),r=G.ok<5?"Novato de la banca":G.ok<15?"Jugador de rotación":G.ok<30?"Titular indiscutible":"Leyenda del fútbol";
 if(G.ok>=20)SND.win();
 const mode=G.daily?"Reto diario":G.worldCup?"Mundial":"Partido clásico",earned=G.unlockedThisGame.map(id=>ALBUM_CARDS.find(card=>card.id===id)?.name).filter(Boolean);
 const albumNotice=earned.length?'<p class="daily-result">Cromos desbloqueados: '+earned.join(", ")+"</p>":"";
 const dailyNotice=G.daily?'<p class="daily-result">Reto del '+G.dailyDate+' · '+G.dailyIndex+'/10 preguntas</p>':"";
 ov('<h1>RESULTADOS</h1><p>'+r+'</p>'+interview+albumNotice+dailyNotice+'<div class="st"><span>Dificultad</span><b>'+DIFFICULTIES[G.difficulty].label+'</b><span>Tema</span><b>'+TOPICS[G.topic]+'</b><span>Modo</span><b>'+mode+'</b><span>Monedas</span><b>'+G.co+'</b><span>Nivel alcanzado</span><b>'+G.lv+'</b><span>Preguntas contestadas</span><b>'+G.an+'</b><span>Aciertos</span><b>'+G.ok+'</b><span>Errores</span><b>'+G.er+'</b><span>Goles recibidos</span><b>'+G.go+'</b><span>Precisión</span><b>'+(G.an?Math.round(G.ok/G.an*100):0)+'%</b></div>'+hallMarkup()+'<button onclick="title()">↻ VOLVER AL MENÚ</button>')}
function results(){finishGame();if(!G.recordChecked){G.recordChecked=true;const record={coins:G.co,level:G.lv,correct:G.ok};if(hallStorageAvailable&&qualifiesForHall(record)){requestInitials(record);return}}renderResults()}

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
function drawPixelMascot(rect,x,y,cover=false){
 rect(x+3,y+21,7,5,"#d95f24");rect(x+1,y+20,4,4,"#ffe072");
 rect(x+8,y+5,6,9,"#f28a2e");rect(x+19,y+5,6,9,"#f28a2e");rect(x+10,y+7,3,4,"#8d3b28");rect(x+20,y+7,3,4,"#8d3b28");
 rect(x+8,y+9,17,13,"#f28a2e");rect(x+10,y+17,5,4,"#fff0c2");rect(x+18,y+17,5,4,"#fff0c2");rect(x+15,y+18,3,2,"#392b28");
 if(cover){rect(x+9,y+13,15,4,"#f28a2e");rect(x+10,y+11,4,5,"#ffb347");rect(x+19,y+11,4,5,"#ffb347")}
 else{rect(x+11,y+13,3,3,"#17152a");rect(x+20,y+13,3,3,"#17152a")}
 rect(x+10,y+22,14,7,"#168a8a");rect(x+14,y+23,6,2,"#ffd23f");rect(x+7,y+22,4,6,"#f28a2e");rect(x+23,y+22,4,6,"#f28a2e");
 rect(x+12,y+28,4,4,"#392b28");rect(x+20,y+28,4,4,"#392b28")
}
function mascotMarkup(){return'<canvas id="level-mascot" width="32" height="32" role="img" aria-label="Mascota pixel art saltando"></canvas>'}
function drawLevelMascot(){const element=$("#level-mascot");if(!element)return;const ctx=element.getContext("2d");ctx.clearRect(0,0,32,32);drawPixelMascot((x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)},0,0)}
function drawAlbumCard(canvas,card,locked){
 const context=canvas.getContext("2d"),rect=(x,y,w,h,color)=>{context.fillStyle=color;context.fillRect(x,y,w,h)},colors=locked?["#20243b","#5b6076","#9297a8"]:card.colors;
 context.clearRect(0,0,64,64);rect(0,0,64,64,locked?"#111426":"#10133f");
 if(card.kind==="character"){
  rect(4,4,56,56,locked?"#282c43":"#1c3150");rect(8,42,12,8,colors[0]);rect(5,39,6,6,colors[2]||colors[0]);
  rect(20,33,24,20,colors[0]);rect(15,35,8,15,colors[0]);rect(41,35,8,15,colors[0]);rect(24,18,18,18,colors[1]);rect(22,13,22,10,colors[0]);rect(20,20,5,11,colors[0]);rect(41,20,5,11,colors[0]);
  if(!locked){rect(27,25,3,3,"#17152a");rect(37,25,3,3,"#17152a");rect(31,31,7,3,"#fff0c2");rect(27,40,10,4,"#ffd23f")}
  rect(24,52,7,6,"#2b2638");rect(36,52,7,6,"#2b2638")
 }else{
  rect(5,8,54,30,locked?"#484d62":colors[0]);rect(8,14,48,7,locked?"#777c8d":colors[1]);rect(10,21,4,17,locked?"#777c8d":colors[1]);rect(24,21,4,17,locked?"#777c8d":colors[1]);rect(38,21,4,17,locked?"#777c8d":colors[1]);rect(52,21,4,17,locked?"#777c8d":colors[1]);
  rect(0,38,64,26,locked?"#33384d":"#378c53");rect(8,42,48,1,"#e8f4e9");rect(31,42,1,22,"#e8f4e9");rect(23,47,18,12,"#e8f4e9");rect(8,5,3,15,locked?"#74798b":"#ffd23f");rect(53,5,3,15,locked?"#74798b":"#ffd23f");rect(5,3,9,3,locked?"#74798b":"#fff2a1");rect(50,3,9,3,locked?"#74798b":"#fff2a1")
 }
 rect(0,0,64,2,"#ffd23f");rect(0,62,64,2,"#ffd23f");rect(0,0,2,64,"#ffd23f");rect(62,0,2,64,"#ffd23f")
}
function drawAlbumArt(){document.querySelectorAll(".album-art").forEach(canvas=>{const card=ALBUM_CARDS.find(item=>item.id===canvas.dataset.card);if(card)drawAlbumCard(canvas,card,!unlockedCards.has(card.id))})}
function drawKit(kit){const x=138,y=22,main=kit.colors[0],trim=kit.colors[1];R(x+13,y,18,4,trim);R(x+7,y+4,30,5,main);R(x,y+8,12,16,main);R(x+32,y+8,12,16,main);R(x+6,y+9,32,31,main);for(let row=0;row<7;row++)for(let col=0;col<8;col++){let color=null;if(kit.pattern==="vertical"&&col%3===1)color=trim;else if(kit.pattern==="horizontal"&&row%2===0)color=trim;else if(kit.pattern==="diagonal"&&(row+col)%4===0)color=trim;else if(kit.pattern==="split"&&col<4)color=trim;else if(kit.pattern==="checks"&&(row+col)%2===0)color=trim;if(color)R(x+6+col*4,y+10+row*4,4,4,color)}R(x+17,y+40,10,3,"#000")}
function draw(now){
 if(reduceMotion)now=0;
 raf=0;if(paused)return;now-=pausedDuration;
 const weather=(G.lv-1)%4,sky=["#6db9ed","#e78456","#101a4d","#24334a"],shootout=G.penaltyRound.active;
 R(0,0,320,180,shootout?"#180f2d":"#1a1040");R(0,6,320,68,shootout?"#3b1b50":sky[weather]);
 if(!shootout){if(weather==0)R(274,17,18,18,"#ffd23f");
 else if(weather==1){R(272,32,22,22,"#ffd23f");R(272,32,22,5,"#ffb347")}
 else if(weather==2){R(275,16,16,16,"#e7e9ef");R(278,13,10,3,"#e7e9ef");for(let i=0;i<8;i++)R((i*41+12)%320,8+(i*19)%58,2,2,"#fff")}
 else{R(265,16,34,10,"#8793a8");R(273,12,22,7,"#8793a8");R(280,27,22,8,"#64748b")}}
 const ch=S.cheer||(S.anim&&S.anim.k=="goal"),wave=G.streak>=3;
 for(let r=0;r<7;r++)for(let k=0;k<64;k++){const lift=wave&&(((Math.floor(k/8)-Math.floor(now/240)+r*2)%8+8)%8<2),b=lift?-3:ch?((now/150+k*.7+r)%2<1?-3:0):((now/700+k+r)%2<1?0:-1);R(k*5+1,10+r*9+b,3,3,"#f2b37a");R(k*5+1,13+r*9+b,3,5,CR[r][k]);if(lift&&k%3===0)R(k*5+1,8+r*9+b,2,4,"#ffd23f")}
 if(wave)for(let i=0;i<6;i++){const x=10+i*58,y=25+(i%2)*17,flicker=(Math.floor(now/90)+i)%2;R(x+2,y+4,5,7,"#e0202e");R(x+3,y+2,3,8,"#ff8a3d");R(x+4,y+flicker,2,5,"#ffd23f");R(x+1,y+7,2,3,"#ff8a3d")}
 R(108,0,104,19,"#000");R(110,2,100,15,shootout?"#541b34":"#111a55");c.textAlign="center";c.font="bold 8px monospace";c.fillStyle="#ffd23f";const rival=G.worldCup?WORLD_ROUNDS[G.round]:null;c.fillText(shootout?"PENALES "+penaltyMarks():rival?rival.short+" "+G.go+" - 0 TÚ":"RIVAL "+G.go+" - 0 TÚ",160,12);
 if(S.mascot&&S.mascot.mood==="eyes"&&now-S.mascot.t<3000)drawPixelMascot(R,76,38,true);
 if(S.replay){R(132,22,56,14,"#000");c.textAlign="center";c.font="bold 10px monospace";c.fillStyle="#ffd23f";c.fillText("REPLAY",160,32)}
 if(G.cur?.tipo==="camiseta")drawKit(G.cur.kit);
 for(let i=0;i<8;i++)R(0,74+i*14,320,14,shootout?(i%2?"#22553c":"#194b35"):(i%2?"#2f9e44":"#37b24d"));
 R(0,74,320,1,"#fff");c.strokeStyle="#fff";c.lineWidth=1;c.strokeRect(244.5,92.5,80,54);R(160,75,1,105,"#ffffff66");
 if(shootout){R(226,95,1,48,"#ffffff88");R(226,122,3,2,"#ffd23f")}
 const a=reduceMotion?null:S.anim,p=a?(now-a.t)/(a.duration||1800):0,goalAnim=a&&(a.k=="goal"||a.k=="for");let bx=226,by=134,kx=307,ky=114,txt="",gl=false;
 if(goalAnim){gl=true;if(p<.35){const u=p/.35;bx=226+u*78;by=134-u*18-Math.sin(u*Math.PI)*10;ky=114+u*10;kx=307-u*5}else{bx=308;by=118;kx=302;ky=124;txt=(now/160|0)%2?"¡GOOOL!":""}}
 else if(a){if(p<.3){const u=p/.3;bx=226+u*66;by=134-u*18;kx=307-u*12;ky=114+u*4}else{const u=Math.min(p-.3,.5);bx=292-u*60;by=118+u*30;kx=295;ky=118;txt=a.k==="shield"?"¡ATAJADA!":"¡PARADÓN!"}}
 R(296,98,24,2,gl&&(now/120|0)%2?"#ffd23f":"#fff");R(296,98,2,38,"#fff");R(299,100,21,36,"#1c1c3a");
 c.fillStyle="#ffffff55";for(let i=0;i<6;i++){c.fillRect(300+i*4,100,1,36);c.fillRect(299,100+i*6,21,1)}
 R(kx-4,ky,8,10,rival?rival.shirt:shootout?"#e0202e":"#e8a020");R(kx-3,ky-5,6,5,"#f2b37a");R(kx-8,ky+(a&&!gl?-3:1),3,3,"#fff");R(kx+5,ky+(a&&!gl?-3:1),3,3,"#fff");R(kx-4,ky+10,3,5,"#222");R(kx+1,ky+10,3,5,"#222");if(rival)R(kx-2,ky+1,3,8,rival.trim);if(shootout){R(kx-7,ky+2,3,3,"#ffd23f");R(kx+4,ky+2,3,3,"#ffd23f");R(kx-3,ky+3,6,2,"#fff")}
 if(weather==3)for(let i=0;i<36;i++){const x=(i*73)%320,y=(now/18+i*31)%176;R(x,y,1,5,"#b8d7ff99")}
 const up=gl?0:1,sy=112;R(213,sy,6,10,"#e0202e");R(214,sy-5,5,5,"#f2b37a");R(212,sy+10,3,6,"#222");R(217,sy+10,3,6,"#222");if(gl)R(210,sy-8,2,10,"#f2b37a");
 R(bx-2,by-2,5,5,"#fff");R(bx-1,by-1,2,2,"#000");
 presenter(36,92,now);R(6,128,60,26,"#7a4a21");R(6,128,60,3,"#ffd23f");c.fillStyle="#ffd23f";c.font="bold 8px monospace";c.fillText("QUIZ TV",36,144);
 if(G.champion){const colors=["#ffd23f","#e0202e","#38d66b","#8dd8f5","#fff"];for(let i=0;i<42;i++){const x=(i*47+Math.floor(now/35)*(i%5+1))%320,y=(i*31+Math.floor(now/28)*(i%4+1))%180;R(x,y,3,3,colors[i%colors.length])}}
 if(txt){c.font="bold 16px monospace";c.fillStyle="#000";c.fillText(txt,162,102);c.fillStyle="#ffd23f";c.fillText(txt,160,100)}
 raf=requestAnimationFrame(draw)}

/* ============ ARRANQUE ============ */
hallOfFame=readHallOfFame();loadDifficulty();loadProgress();G=newG();hud();title();raf=requestAnimationFrame(draw);
