const STORAGE_KEY = "sailfitdaily_v1";
let state = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"workouts":[],"runs":[]}');
const $ = (id) => document.getElementById(id);
function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); render(); }
function showTab(name){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===name));
  document.querySelectorAll(".tab").forEach(t=>t.classList.toggle("active",t.dataset.tab===name));
  if(name==="reports") renderReport();
}
document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>showTab(btn.dataset.tab)));
document.querySelectorAll(".feature-card").forEach(btn=>btn.addEventListener("click",()=>{
  const map={workout:"workouts",weekly:"workouts",running:"running",muscle:"workouts",sailing:"workouts",nutrition:"dashboard"};
  showTab(map[btn.dataset.page]||"dashboard");
  if(btn.dataset.page==="weekly") $("day").focus();
}));

$("workout-form").addEventListener("submit",e=>{
  e.preventDefault();
  state.workouts.push({id:Date.now(),name:$("exercise-name").value.trim(),sets:Number($("sets").value),reps:Number($("reps").value),category:$("category").value,day:$("day").value,done:false,date:new Date().toISOString()});
  e.target.reset(); $("sets").value=3; $("reps").value=12; save();
});
function render(){
  $("exercise-count").textContent=state.workouts.length;
  $("completed-count").textContent=state.workouts.filter(w=>w.done).length;
  $("list-count").textContent=`${state.workouts.length} workout${state.workouts.length===1?"":"s"}`;
  const list=$("workout-list");
  if(!state.workouts.length){list.innerHTML='<p class="empty">No workouts yet. Add your first exercise above.</p>';}
  else{
    list.innerHTML="";
    [...state.workouts].reverse().forEach(w=>{
      const row=document.createElement("div");row.className="workout-row";
      const info=document.createElement("div");
      const title=document.createElement("b");title.textContent=w.name;
      const sub=document.createElement("small");sub.textContent=`${w.day} · ${w.category} · ${w.sets} sets × ${w.reps} reps/seconds`;
      info.append(title,sub);
      const actions=document.createElement("div");actions.className="row-actions";
      const done=document.createElement("button");done.className="small-btn"+(w.done?" done":"");done.textContent=w.done?"✓ Done":"Mark done";done.onclick=()=>{w.done=!w.done;save();};
      const del=document.createElement("button");del.className="small-btn";del.textContent="Delete";del.onclick=()=>{state.workouts=state.workouts.filter(x=>x.id!==w.id);save();};
      actions.append(done,del);row.append(info,actions);list.append(row);
    });
  }
  const total=state.workouts.length,completed=state.workouts.filter(w=>w.done).length;
  const pct=total?Math.round(completed/total*100):0;
  $("progress-bar").style.width=pct+"%";
  $("progress-summary").textContent=total?`${completed} of ${total} saved workouts completed (${pct}%).`:"Add and complete workouts to see your progress here.";
  renderRuns();renderReport();
}
$("save-run").addEventListener("click",()=>{
  const distance=Number($("run-distance").value),minutes=Number($("run-time").value);
  if(!(distance>0&&minutes>0)){ $("run-message").textContent="Enter a distance and time greater than zero.";return; }
  state.runs.push({distance,minutes,date:new Date().toLocaleDateString()});
  $("run-distance").value="";$("run-time").value="";$("run-message").textContent="Running session saved on this device.";save();
});
function renderRuns(){
  const el=$("run-list");
  if(!state.runs.length){el.textContent="No running sessions saved yet.";return;}
  el.innerHTML="";
  state.runs.slice().reverse().forEach(r=>{const p=document.createElement("p");p.textContent=`${r.date}: ${r.distance.toFixed(2)} km in ${r.minutes} min · ${(r.minutes/r.distance).toFixed(2)} min/km`;el.append(p);});
}
function reportText(){
  const done=state.workouts.filter(w=>w.done),total=state.workouts.length;
  const runKm=state.runs.reduce((s,r)=>s+r.distance,0);
  const runMins=state.runs.reduce((s,r)=>s+r.minutes,0);
  return `SAILFIT DAILY — WEEKLY FITNESS REPORT\nGenerated: ${new Date().toLocaleDateString()}\n\nWORKOUT SUMMARY\nSaved exercises: ${total}\nCompleted exercises: ${done.length}\nCompletion: ${total?Math.round(done.length/total*100):0}%\n\nRUNNING SUMMARY\nSessions: ${state.runs.length}\nTotal distance: ${runKm.toFixed(2)} km\nTotal time: ${runMins} minutes\n\nIMPROVEMENTS\nThe app needs records from multiple weeks to compare progress. Review your training records with your coach before changing your plan.\n\nThis report contains only information entered into this personal app.`;
}
function renderReport(){if($("report-content"))$("report-content").textContent=reportText();}
$("download-report").addEventListener("click",()=>{
  const blob=new Blob([reportText()],{type:"text/plain"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="SailFitDaily-Weekly-Report.txt";a.click();URL.revokeObjectURL(url);
});
render();
