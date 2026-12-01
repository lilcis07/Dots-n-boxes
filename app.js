(() => {
"use strict";
const $ = id => document.getElementById(id);
const SIZE = {quick:5, medium:7, long:9};
const SIZE_LABEL = {quick:"Rápida", medium:"Média", long:"Longa"};
let selectedSize = "quick";
let game = null;
let toastTimer = null;

function toast(message){
  const el=$("toast"); el.textContent=message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.classList.remove("show"),2400);
}
function showScreen(id){
  ["home-screen","game-screen"].forEach(x=>$(x).classList.toggle("hidden",x!==id));
}
function playerName(i){
  return $("player-name-"+i).value.trim().slice(0,16) || `Jogador ${i+1}`;
}
function initialState(n){
  return {n,edges:{},boxes:{},turn:0,status:"playing"};
}
function countScores(){
  const scores=[0,0];
  Object.values(game.boxes).forEach(v=>{if(v===0||v===1)scores[v]++;});
  return scores;
}
function startGame(){
  game = {
    size:selectedSize,
    players:[
      {name:playerName(0),initial:playerName(0).charAt(0).toUpperCase()},
      {name:playerName(1),initial:playerName(1).charAt(0).toUpperCase()}
    ],
    ...initialState(SIZE[selectedSize])
  };
  showScreen("game-screen");
  renderGame();
}
function renderGame(){
  if(!game)return;
  const scores=countScores();
  for(let i=0;i<2;i++){
    $("player-name-"+i).textContent=game.players[i].name;
    $("player-score-"+i).textContent=`${scores[i]} ${scores[i]===1?"quadrado":"quadrados"}`;
    $("player-turn-"+i).textContent=game.status==="playing"&&game.turn===i?"SUA VEZ":"";
    $("player-card-"+i).classList.toggle("active",game.status==="playing"&&game.turn===i);
  }
  $("turn-banner").textContent=game.status==="finished"?"Partida encerrada":`Vez de ${game.players[game.turn].name}`;
  $("board-size-label").textContent=`${SIZE_LABEL[game.size]} · ${game.n} × ${game.n} pontos`;
  drawBoard();
  if(game.status==="finished"){
    $("result-title").textContent=scores[0]===scores[1]?"Empate!":`${game.players[scores[0]>scores[1]?0:1].name} venceu!`;
    $("result-text").textContent=`${game.players[0].name}: ${scores[0]} · ${game.players[1].name}: ${scores[1]} quadrados.`;
    $("game-result").classList.remove("hidden");
  }else $("game-result").classList.add("hidden");
}
function drawBoard(){
  const n=game.n,board=$("board");board.innerHTML="";
  board.style.setProperty("--cols",n*2-1);board.style.setProperty("--rows",n*2-1);
  const boxes=game.boxes,edges=game.edges;
  for(let r=0;r<n*2-1;r++){
    for(let c=0;c<n*2-1;c++){
      const cell=document.createElement("div");cell.className="board-cell";
      const evenR=r%2===0,evenC=c%2===0;
      if(evenR&&evenC){const dot=document.createElement("span");dot.className="dot";cell.append(dot);}
      else if(evenR&&!evenC){
        const rr=r/2,cc=(c-1)/2,key=`h-${rr}-${cc}`,edge=document.createElement("button");
        edge.className="edge h"+(edges[key]!==undefined?` taken p${edges[key]}`:"");
        edge.setAttribute("aria-label","Traço horizontal");
        if(edges[key]===undefined){edge.disabled=game.status!=="playing";edge.onclick=()=>makeMove(key);}
        cell.append(edge);
      }else if(!evenR&&evenC){
        const rr=(r-1)/2,cc=c/2,key=`v-${rr}-${cc}`,edge=document.createElement("button");
        edge.className="edge v"+(edges[key]!==undefined?` taken p${edges[key]}`:"");
        edge.setAttribute("aria-label","Traço vertical");
        if(edges[key]===undefined){edge.disabled=game.status!=="playing";edge.onclick=()=>makeMove(key);}
        cell.append(edge);
      }else{
        const key=`${(r-1)/2}-${(c-1)/2}`,owner=boxes[key];
        cell.className="board-cell box-cell"+(owner!==undefined?` p${owner}`:"");
        if(owner!==undefined)cell.textContent=game.players[owner].initial;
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
function makeMove(key){
  if(!game||game.status!=="playing"||game.edges[key]!==undefined)return;
  const edges={...game.edges,[key]:game.turn},boxes={...game.boxes};
  let scored=false;
  adjacentBoxes(key,game.n).forEach(([r,c])=>{
    const bkey=`${r}-${c}`;
    if(boxes[bkey]===undefined&&boxEdges(r,c).every(k=>edges[k]!==undefined)){
      boxes[bkey]=game.turn;scored=true;
    }
  });
  const total=(game.n-1)*(game.n-1);
  const finished=Object.keys(boxes).length===total;
  game.edges=edges;game.boxes=boxes;
  if(finished)game.status="finished";
  else if(!scored)game.turn=1-game.turn;
  renderGame();
  if(scored&&!finished)toast(`${game.players[game.turn].name} fechou um quadrado e joga novamente!`);
}
function initRules(){
  if(!localStorage.getItem("pq-rules-read"))$("rules-modal").classList.remove("hidden");
}
function openRules(){$("rules-modal").classList.remove("hidden");}
function closeModal(id){$(id).classList.add("hidden");}
document.addEventListener("DOMContentLoaded",()=>{
  document.querySelectorAll(".size-option").forEach(b=>b.addEventListener("click",()=>{
    selectedSize=b.dataset.size;
    document.querySelectorAll(".size-option").forEach(x=>x.classList.toggle("selected",x===b));
  }));
  $("start-game").onclick=startGame;
  $("rules-open").onclick=openRules;
  $("rules-understood").onclick=()=>{
    if($("rules-remember").checked)localStorage.setItem("pq-rules-read","1");
    closeModal("rules-modal");
  };
  document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeModal(b.dataset.close));
  $("leave-game").onclick=()=>{if(confirm("Desejam encerrar esta partida?")){game=null;showScreen("home-screen");}};
  $("back-home").onclick=()=>{game=null;showScreen("home-screen");};
  $("new-game").onclick=startGame;
  if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
  initRules();
});
})();