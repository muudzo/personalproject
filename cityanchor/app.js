"use strict";
const KEY="cityanchor-v1";
const state={corners:{},pins:[],position:null,category:null,tip:"",neighborhood:"Exploring nearby",watch:null};
const $=id=>document.getElementById(id),canvas=$("map"),ctx=canvas.getContext("2d");
function save(){localStorage.setItem(KEY,JSON.stringify({corners:state.corners,pins:state.pins,position:state.position,neighborhood:state.neighborhood}))}
function load(){try{Object.assign(state,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);draw()}
function project(x,y){const r=canvas.getBoundingClientRect();return{x:x*r.width/100,y:y*r.height/100}}
function draw(){const r=canvas.getBoundingClientRect();
  ctx.clearRect(0,0,r.width,r.height);
  const sky=ctx.createLinearGradient(0,0,r.width,r.height);
  sky.addColorStop(0,"#dfe5d7"); sky.addColorStop(1,"#b9cab8"); ctx.fillStyle=sky; ctx.fillRect(0,0,r.width,r.height);
  ctx.strokeStyle="rgba(84,116,111,.32)"; ctx.lineWidth=18; ctx.lineCap="round";
  [[12,18,88,18],[18,18,18,88],[18,88,82,88],[82,88,82,28],[82,28,55,28],[55,28,55,66],[55,66,28,66],[28,66,28,82]].forEach(([x1,y1,x2,y2])=>{const a=project(x1,y1),b=project(x2,y2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()});
  ctx.strokeStyle="rgba(248,243,231,.58)"; ctx.lineWidth=3;
  [[12,18,88,18],[18,18,18,88],[18,88,82,88],[82,88,82,28],[82,28,55,28],[55,28,55,66],[55,66,28,66],[28,66,28,82]].forEach(([x1,y1,x2,y2])=>{const a=project(x1,y1),b=project(x2,y2);ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()});
  const landmarks=[{x:20,y:25,label:"MARKET",color:"#d59d67"},{x:72,y:42,label:"STUDY",color:"#74a09a"},{x:32,y:72,label:"GARDEN",color:"#91a56d"},{x:68,y:78,label:"SERVICE",color:"#7692a5"}];
  for(const place of landmarks){const p=project(place.x,place.y);ctx.beginPath();ctx.arc(p.x,p.y,15,0,Math.PI*2);ctx.fillStyle=place.color;ctx.fill();ctx.strokeStyle="rgba(248,243,231,.95)";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#263744";ctx.font="800 9px Arial";ctx.textAlign="center";ctx.fillText(place.label,p.x,p.y+3)}
  ctx.fillStyle="rgba(40,54,68,.84)";ctx.fillRect(0,0,r.width,r.height);
  ctx.globalCompositeOperation="destination-out";
  for(const k of Object.keys(state.corners)){const [gx,gy]=k.split(":").map(Number),x=(gx+.5)*8,y=(gy+.5)*8,p=project(x,y);ctx.beginPath();ctx.arc(p.x,p.y,22,0,Math.PI*2);ctx.fill()}
  ctx.globalCompositeOperation="source-over";
  for(const pin of state.pins){const p=project(pin.x,pin.y);ctx.beginPath();ctx.arc(p.x,p.y,15,0,Math.PI*2);ctx.fillStyle="#f1d6a2";ctx.fill();ctx.strokeStyle="#54746f";ctx.lineWidth=3;ctx.stroke();ctx.fillStyle="#263744";ctx.font="900 11px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(pin.category.startsWith("Budget")?"$":pin.category.startsWith("Quiet")?"◫":pin.category.startsWith("Essential")?"+":pin.category.startsWith("Cozy")?"⌂":"≈",p.x,p.y)}
  if(state.position){const p=project(state.position.x,state.position.y);ctx.beginPath();ctx.arc(p.x,p.y,9,0,Math.PI*2);ctx.fillStyle="#f8f3e7";ctx.fill();ctx.strokeStyle="#54746f";ctx.lineWidth=3;ctx.stroke()}
  $("corners").textContent=Object.keys(state.corners).length;$("neighborhood").textContent=state.neighborhood;
}
function clearAt(x,y){
  const gx=Math.floor(x/8),gy=Math.floor(y/8),key=`${gx}:${gy}`;
  const isNew=!state.corners[key];
  state.corners[key]=true;
  if(isNew){
    $("guideMessage").textContent=["That place feels a little familiar.","Your map is becoming yours.","One more corner anchored."][Object.keys(state.corners).length%3];
  }
  const dots=document.querySelectorAll(".month-dots i");
  const active=Math.min(dots.length,1+Math.floor(Object.keys(state.corners).length/12));
  dots.forEach((dot,i)=>dot.style.background=i<active?"#81a49b":"#d3d8cf");
  save();draw();
}
canvas.addEventListener("pointerdown",e=>{const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;state.position={x,y};clearAt(x,y);$("mapNote").textContent="A new corner feels familiar"});
$("locate").addEventListener("click",()=>{if(!navigator.geolocation){$("mapNote").textContent="Location unavailable — tap to explore";return}navigator.geolocation.watchPosition(fix=>{const x=50+(fix.coords.longitude%1)*500,y=50-(fix.coords.latitude%1)*500;state.position={x:Math.max(2,Math.min(98,x)),y:Math.max(2,Math.min(98,y))};clearAt(state.position.x,state.position.y);$("mapNote").textContent="Location added privately"},{enableHighAccuracy:true,maximunAge:3000,timeout:10000})});
document.querySelectorAll(".anchors button").forEach(b=>b.addEventListener("click",()=>{state.category=b.dataset.category;$("pinTitle").textContent=state.category;$("tip").value="";$("voiceStatus").textContent="";open($("sheet"))}));
function open(el){el.classList.add("open");el.setAttribute("aria-hidden","false")}function close(el){el.classList.remove("open");el.setAttribute("aria-hidden","true")}
$("close").addEventListener("click",()=>close($("sheet")));$("settings").addEventListener("click",()=>open($("settingsSheet")));$("closeSettings").addEventListener("click",()=>close($("settingsSheet")));
$("drop").addEventListener("click",()=>{if(!state.category)return;const p=state.position||{x:50,y:50};state.pins.push({id:Date.now(),category:state.category,x:p.x,y:p.y,time:new Date().toISOString(),tip:$("tip").value.trim()||null,voice:null});save();draw();close($("sheet"));$("mapNote").textContent="Survival anchor saved privately";$("guideMessage").textContent="Saved — one less thing to wonder about."});
$("voice").addEventListener("click",async()=>{if(!navigator.mediaDevices||!window.MediaRecorder){$("voiceStatus").textContent="Voice notes unavailable in this browser";return}try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),rec=new MediaRecorder(stream);const chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.onstop=()=>{const pin=state.pins[state.pins.length-1];if(pin)pin.voice=`voice-${Date.now()}.webm`;$("voiceStatus").textContent="Voice memo reference saved";save();stream.getTracks().forEach(t=>t.stop())};rec.start();$("voiceStatus").textContent="Recording… tap again to stop";$("voice").onclick=()=>{rec.stop();$("voice").onclick=null;};setTimeout(()=>{if(rec.state==="recording")rec.stop()},10000)}catch(e){$("voiceStatus").textContent="Microphone permission not granted"}});
function download(name,type,text){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),500)}
function rows(){const grouped={};for(const pin of state.pins)grouped[pin.category]=(grouped[pin.category]||0)+1;return{date:new Date().toISOString().slice(0,10),time_bucket:["morning","midday","evening"][Math.floor(new Date().getHours()/8)],new_cells_count:Object.keys(state.corners).length,repeat_cells_count:0,neighborhood_id:state.neighborhood,anchor_pins_added_by_category:grouped,card_exported:false}}
$("exportJson").addEventListener("click",()=>download(`cityanchor-${Date.now()}.json`,"application/json",JSON.stringify(rows(),null,2)));
$("exportCsv").addEventListener("click",()=>{const r=rows(),keys=["date","time_bucket","new_cells_count","repeat_cells_count","neighborhood_id","anchor_pins_added_by_category","card_exported"];download(`cityanchor-${Date.now()}.csv`,"text/csv",keys.map(k=>`${k},${typeof r[k]==="object"?JSON.stringify(r[k]):r[k]}`).join("\n"))});
$("reset").addEventListener("click",()=>{if(confirm("Reset all CityAnchor prototype data?")){localStorage.removeItem(KEY);state.corners={};state.pins=[];state.position=null;draw()}});
window.addEventListener("resize",resize);load();resize();
