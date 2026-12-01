(() => {
"use strict";
const $ = id => document.getElementById(id);
const SIZE = {quick:5, medium:7, long:9};
const SIZE_LABEL = {quick:"Rápida", medium:"Média", long:"Longa"};
let db=null, auth=null, uid=null, selectedSize="quick", currentRoom=null, unsubscribe=null, roomData=null, toastTimer=null;
const colors=["blue","coral"];

function toast(message){
  const el=$("toast"); el.textContent=message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2800);
}
function showScreen(id){
  ["home-screen","waiting-screen","game-screen"].forEach(x=>$(x).classList.toggle("hidden",x!==id));
}
function nameValue(){return $("player-name").value.trim().slice(0,16)||"Jogador";}
function randomCode(){return Math.random().toString(36).slice(2,8).toUpperCase();}
function roomRef(id){return db.collection("rooms").doc(id);}
function initialState(n){
  return {n,edges:{},boxes:{},turn:0,status:"waiting",players:[]};
}
function roomCode(room){return room.code||room.id.slice(0,6).toUpperCase();}
function countScores(room){
  const scores=[0,0];
  Object.values(room.game.boxes||{}).forEach(v=>{if(v===0||v===1)scores[v]++;});
  return scores;
}
function subscribeRoom(id){
  if(unsubscribe)unsubscribe();
  unsubscribe=roomRef(id).onSnapshot(snap=>{
    if(!snap.exists){toast("Esta sala não existe mais.");goHome();return;}
    currentRoom=id; roomData=snap.data(); renderRoom();
  },err=>toast("Erro de conexão com a sala: "+err.message));
}
function goHome(){
  if(unsubscribe){unsubscribe();unsubscribe=null;}
  currentRoom=null;roomData=null;showScreen("home-screen");loadPublicRooms();
}
async function createRoom(isPublic){
  if(!db||!uid){toast("Configure o Firebase antes de criar partidas.");return;}
  const n=SIZE[selectedSize], id=randomCode(), ref=roomRef(id);
  const player={uid,name:nameValue(),initial:nameValue().charAt(0).toUpperCase()};
  const data={code:id,hostUid:uid,visibility:isPublic?"public":"private",size:selectedSize,createdAt:firebase.firestore.FieldValue.serverTimestamp(),status:"waiting",players:[player],game:initialState(n)};
  try{
    await ref.set(data); currentRoom=id; $("waiting-code").textContent=id;
    $("waiting-meta").textContent=`Partida ${SIZE_LABEL[selectedSize].toLowerCase()} · ${n} × ${n} pontos`;
    showScreen("waiting-screen");subscribeRoom(id);
  }catch(e){toast("Não foi possível criar a sala. Verifique a configuração do Firebase.");console.error(e);}
}
async function joinRoom(id){
  if(!db||!uid){toast("Configure o Firebase antes de entrar.");return;}
  id=id.trim().toUpperCase(); if(!id){toast("Digite o código da sala.");return;}
  try{
    const ref=roomRef(id);
    await db.runTransaction(async tx=>{
      const snap=await tx.get(ref);
      if(!snap.exists)throw new Error("Sala não encontrada.");
      const data=snap.data();
      if(data.status!=="waiting")throw new Error("Esta partida já começou ou terminou.");
      if(data.players.some(p=>p.uid===uid))return;
      if(data.players.length>=2)throw new Error("Esta sala já está cheia.");
      const players=[...data.players,{uid,name:nameValue(),initial:nameValue().charAt(0).toUpperCase()}];
      tx.update(ref,{players,status:"playing","game.status":"playing"});
    });
    currentRoom=id;subscribeRoom(id);showScreen("game-screen");
  }catch(e){toast(e.message||"Não foi possível entrar na sala.");}
}
async function quickMatch(){
  if(!db||!uid){toast("Configure o Firebase antes de procurar partidas.");return;}
  try{
    const snap=await db.collection("rooms").where("visibility","==","public").where("status","==","waiting").where("size","==",selectedSize).limit(15).get();
    for(const doc of snap.docs){
      if(doc.data().players?.some(p=>p.uid===uid))continue;
      try{await joinRoom(doc.id);return;}catch(e){/* tenta outra sala */}
    }
    await createRoom(true);toast("Nenhuma sala disponível. Criamos uma para você!");
  }catch(e){toast("Não foi possível procurar partidas.");console.error(e);}
}
async function loadPublicRooms(){
  if(!db){$("public-rooms").innerHTML='<p class="muted">Configure o Firebase para ver salas online.</p>';return;}
  try{
    const snap=await db.collection("rooms").where("visibility","==","public").where("status","==","waiting").limit(20).get();
    const rooms=snap.docs.filter(d=>d.data().players?.length===1);
    $("public-rooms").innerHTML="";
    if(!rooms.length){$("public-rooms").innerHTML='<p class="muted">Nenhuma sala pública aguardando. Que tal criar uma?</p>';return;}
    rooms.forEach(doc=>{
      const d=doc.data(), row=document.createElement("div");row.className="room-item";
      const info=document.createElement("div");
      const strong=document.createElement("strong");strong.textContent=`${d.players[0].name} · ${SIZE_LABEL[d.size]||d.size}`;
      const small=document.createElement("small");small.textContent=`${SIZE[d.size]} × ${SIZE[d.size]} pontos`;
      info.append(strong,small);
      const btn=document.createElement("button");btn.textContent="Entrar";btn.onclick=()=>joinRoom(doc.id);
      row.append(info,btn);$("public-rooms").append(row);
    });
  }catch(e){$("public-rooms").innerHTML='<p class="muted">Não foi possível carregar as salas.</p>';}
}
function renderRoom(){
  if(!roomData)return;
  const players=roomData.players||[];
  if(roomData.status==="waiting"){
    $("waiting-code").textContent=roomCode(roomData);
    $("waiting-meta").textContent=`Partida ${SIZE_LABEL[roomData.size].toLowerCase()} · ${SIZE[roomData.size]} × ${SIZE[roomData.size]} pontos`;
    showScreen("waiting-screen");return;
  }
  showScreen("game-screen");
  $("game-room-code").textContent="SALA "+roomCode(roomData);
  for(let i=0;i<2;i++){
    const p=players[i];$("player-name-"+i).textContent=p?.name||"Aguardando…";
    $("player-score-"+i).textContent=(countScores(roomData)[i])+" quadrados";
    $("player-turn-"+i).textContent=roomData.game.turn===i&&roomData.status==="playing"?"SUA VEZ":"";
    $("player-card-"+i).classList.toggle("active",roomData.game.turn===i&&roomData.status==="playing");
  }
  const isMyTurn=players[roomData.game.turn]?.uid===uid;
  const currentName=players[roomData.game.turn]?.name||"adversário";
  $("turn-banner").textContent=roomData.status==="finished"?"Partida encerrada":(isMyTurn?"É sua vez! Escolha uma linha.":`Vez de ${currentName}. Aguarde…`);
  $("board-size-label").textContent=`${SIZE_LABEL[roomData.size]} · ${roomData.game.n} × ${roomData.game.n} pontos`;
  drawBoard();
  if(roomData.status==="finished"){
    const scores=countScores(roomData), mine=players.findIndex(p=>p.uid===uid);
    $("result-title").textContent=scores[0]===scores[1]?"Empate!":(scores[mine]>scores[1-mine]?"Você venceu!":"Fim de jogo!");
    $("result-text").textContent=`${players[0]?.name||"Jogador 1"}: ${scores[0]} · ${players[1]?.name||"Jogador 2"}: ${scores[1]} quadrados.`;
    $("game-result").classList.remove("hidden");
  }else $("game-result").classList.add("hidden");
}
function drawBoard(){
  const g=roomData.game,n=g.n,board=$("board");board.innerHTML="";
  board.style.setProperty("--cols",n*2-1);board.style.setProperty("--rows",n*2-1);
  const boxes=g.boxes||{},edges=g.edges||{},players=roomData.players||[];
  for(let r=0;r<n*2-1;r++){
    for(let c=0;c<n*2-1;c++){
      const cell=document.createElement("div");cell.className="board-cell";
      const evenR=r%2===0,evenC=c%2===0;
      if(evenR&&evenC){const dot=document.createElement("span");dot.className="dot";cell.append(dot);}
      else if(evenR&&!evenC){
        const rr=r/2,cc=(c-1)/2,key=`h-${rr}-${cc}`,edge=document.createElement("button");
        edge.className="edge h"+(edges[key]!==undefined?` taken p${edges[key]}`:"");edge.setAttribute("aria-label","Traço horizontal");
        if(edges[key]===undefined){edge.disabled=roomData.status!=="playing"||players[roomData.game.turn]?.uid!==uid;edge.onclick=()=>makeMove(key);}
        cell.append(edge);
      }else if(!evenR&&evenC){
        const rr=(r-1)/2,cc=c/2,key=`v-${rr}-${cc}`,edge=document.createElement("button");
        edge.className="edge v"+(edges[key]!==undefined?` taken p${edges[key]}`:"");edge.setAttribute("aria-label","Traço vertical");
        if(edges[key]===undefined){edge.disabled=roomData.status!=="playing"||players[roomData.game.turn]?.uid!==uid;edge.onclick=()=>makeMove(key);}
        cell.append(edge);
      }else{
        const key=`${(r-1)/2}-${(c-1)/2}`,owner=boxes[key];
        cell.className="board-cell box-cell"+(owner!==undefined?` p${owner}`:"");
        if(owner!==undefined)cell.textContent=players[owner]?.initial||"?";
      }
      board.append(cell);
    }
  }
}
function adjacentBoxes(key,n){
  const [type,rs,cs]=key.split("-"),r=+rs,c=+cs;
  return type==="h"?[[r-1,c],[r,c]].filter(([y,x])=>y>=0&&y<n-1&&x>=0&&x<n-1):[[r,c-1],[r,c]].filter(([y,x])=>y>=0&&y<n-1&&x>=0&&x<n-1);
}
function boxEdges(r,c){return [`h-${r}-${c}`,`h-${r+1}-${c}`,`v-${r}-${c}`,`v-${r}-${c+1}`];}
async function makeMove(key){
  if(!currentRoom||!roomData)return;
  const ref=roomRef(currentRoom);
  try{
    await db.runTransaction(async tx=>{
      const snap=await tx.get(ref);if(!snap.exists)throw new Error("Sala encerrada.");
      const d=snap.data(),g=d.game,players=d.players||[];
      if(d.status!=="playing"||players[g.turn]?.uid!==uid)throw new Error("Não é sua vez.");
      if(g.edges[key]!==undefined)throw new Error("Esse traço já foi feito.");
      const edges={...g.edges,[key]:g.turn},boxes={...g.boxes};let scored=false;
      adjacentBoxes(key,g.n).forEach(([r,c])=>{
        const bkey=`${r}-${c}`;
        if(boxes[bkey]===undefined&&boxEdges(r,c).every(k=>edges[k]!==undefined)){boxes[bkey]=g.turn;scored=true;}
      });
      const total=(g.n-1)*(g.n-1),finished=Object.keys(boxes).length===total;
      const nextTurn=scored?g.turn:1-g.turn;
      tx.update(ref,{game:{...g,edges,boxes,turn:nextTurn,status:finished?"finished":"playing"},status:finished?"finished":"playing"});
    });
  }catch(e){toast(e.message||"Não foi possível registrar a jogada.");}
}
function initRules(){
  if(!localStorage.getItem("pq-rules-read"))$("rules-modal").classList.remove("hidden");
}
function openRules(){$("rules-modal").classList.remove("hidden");}
function closeModal(id){$(id).classList.add("hidden");}
async function init(){
  document.querySelectorAll(".size-option").forEach(b=>b.addEventListener("click",()=>{
    selectedSize=b.dataset.size;document.querySelectorAll(".size-option").forEach(x=>x.classList.toggle("selected",x===b));
  }));
  $("create-public").onclick=()=>createRoom(true);
  $("quick-match").onclick=quickMatch;
  $("show-private-create").onclick=()=>$("private-modal").classList.remove("hidden");
  $("create-private").onclick=()=>{closeModal("private-modal");createRoom(false);};
  $("join-private").onclick=()=>joinRoom($("room-code").value);
  $("room-code").addEventListener("keydown",e=>{if(e.key==="Enter")joinRoom($("room-code").value);});
  $("refresh-rooms").onclick=loadPublicRooms;
  $("rules-open").onclick=openRules;
  $("rules-understood").onclick=()=>{if($("rules-remember").checked)localStorage.setItem("pq-rules-read","1");closeModal("rules-modal");};
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
  $("copy-code").onclick=async()=>{try{await navigator.clipboard.writeText($("waiting-code").textContent);toast("Código copiado!");}catch(e){toast("Código: "+$("waiting-code").textContent);}};
  $("leave-waiting").onclick=async()=>{if(currentRoom&&roomData?.hostUid===uid){try{await roomRef(currentRoom).delete();}catch(e){}}goHome();};
  $("leave-game").onclick=()=>{if(confirm("Deseja sair da partida? O adversário poderá continuar vendo a sala."))goHome();};
  $("back-home").onclick=goHome;
  if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
  initRules();
  if(!window.FIREBASE_CONFIG||String(window.FIREBASE_CONFIG.apiKey).includes("COLOQUE")){
    $("public-rooms").innerHTML='<p class="muted">Finalize a configuração do Firebase para habilitar partidas online.</p>';
    return;
  }
  try{
    firebase.initializeApp(window.FIREBASE_CONFIG);auth=firebase.auth();db=firebase.firestore();
    await auth.signInAnonymously();uid=auth.currentUser.uid;loadPublicRooms();
  }catch(e){console.error(e);toast("Falha ao conectar ao Firebase. Confira a configuração e o login anônimo.");}
}
document.addEventListener("DOMContentLoaded",init);
})();