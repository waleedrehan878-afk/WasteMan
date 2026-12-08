const OWNER_PIN = "2468"; // Demo only. This is NOT secure authentication.
const DB_NAME = "cineverse-owner-library";
const STORE = "videos";
const demoVideo = {
  id: "sample-bunny", title: "Big Buck Bunny — sample", category: "Animation",
  description: "Sample video for testing the player. Review its licence and attribution terms before reuse.",
  url: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  poster: "p1", kind: "link"
};
let library = [demoVideo,
  {id:"sample-sintel",title:"Open movie: Sintel",category:"Animation",description:"Placeholder. Add an authorised direct video URL or file.",url:"",poster:"p2",kind:"placeholder"},
  {id:"sample-own",title:"Your own short film",category:"Short film",description:"A slot for a film you made or have permission to stream.",url:"",poster:"p3",kind:"placeholder"}
];
let activeFilter = "All";
const cards = document.getElementById("cards");
const video = document.getElementById("videoPlayer");
const empty = document.getElementById("emptyPlayer");
const statusEl = document.getElementById("playerStatus");
let db;
const objectUrls = new Map();

function openDB() {
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,1);
    request.onupgradeneeded=()=>request.result.createObjectStore(STORE,{keyPath:"id"});
    request.onsuccess=()=>{db=request.result;resolve(db)};
    request.onerror=()=>reject(request.error);
  });
}
function dbRequest(mode, action) {
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,mode), store=tx.objectStore(STORE);
    const req=action(store);
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
function makeId(){return "cv-"+Date.now()+"-"+Math.random().toString(36).slice(2,8)}
async function loadSaved(){
  try{
    await openDB();
    const saved=await dbRequest("readonly",s=>s.getAll());
    for(const item of saved){
      if(item.blob){
        const url=URL.createObjectURL(item.blob); objectUrls.set(item.id,url); item.url=url;
      }
      if(!library.some(x=>x.id===item.id)) library.push(item);
    }
  }catch(err){console.warn("Local video storage unavailable",err);}
  render();
}
function render() {
  const query=document.getElementById("search").value.toLowerCase().trim();
  const visible=library.map((item,index)=>({...item,index})).filter(item=>
    (activeFilter==="All"||item.category===activeFilter)&&
    (item.title.toLowerCase().includes(query)||item.category.toLowerCase().includes(query)));
  cards.innerHTML="";
  if(!visible.length){cards.innerHTML='<p class="smallprint">No matching titles. Try another search.</p>';return;}
  visible.forEach(item=>{
    const card=document.createElement("article");card.className="movie-card";
    const poster=document.createElement("div");poster.className="poster "+(item.poster||"p4");
    poster.textContent=item.title.split(/[ —:]/)[0].slice(0,16).toUpperCase();
    const info=document.createElement("div");info.className="card-info";
    const h=document.createElement("h3");h.textContent=item.title;
    const p=document.createElement("p");p.textContent=item.category;
    const desc=document.createElement("p");desc.textContent=item.description||"Added to your library.";desc.style.marginTop="7px";
    const link=document.createElement("span");link.className="play-link";link.textContent=item.url?"▶ Play now":"＋ Video needed";
    info.append(h,p,desc,link);
    if(item.ownerAdded){
      const remove=document.createElement("button");remove.className="remove-video";remove.textContent="Remove title";
      remove.addEventListener("click",e=>{e.stopPropagation();removeItem(item.id)});
      info.append(remove);
    }
    card.append(poster,info);card.addEventListener("click",()=>playItem(item.index));cards.append(card);
  });
}
function playItem(index){
  const item=library[index];document.getElementById("nowTitle").textContent=item.title;
  if(!item.url){statusEl.textContent="VIDEO NEEDED";video.pause();video.classList.remove("visible");empty.style.display="grid";document.getElementById("player").scrollIntoView({behavior:"smooth"});return;}
  video.src=item.url;video.classList.add("visible");empty.style.display="none";statusEl.textContent="LOADING";
  document.getElementById("videoNote").textContent=item.description||"Enjoy watching.";
  video.load();video.play().then(()=>statusEl.textContent="PLAYING").catch(()=>statusEl.textContent="READY — PRESS PLAY");
  document.getElementById("player").scrollIntoView({behavior:"smooth"});
}
async function removeItem(id){
  const item=library.find(x=>x.id===id);if(!item||!confirm("Remove "+item.title+" from this browser's library?"))return;
  library=library.filter(x=>x.id!==id);
  try{await dbRequest("readwrite",s=>s.delete(id));}catch(e){}
  if(objectUrls.has(id)){URL.revokeObjectURL(objectUrls.get(id));objectUrls.delete(id);}
  render();
}
video.addEventListener("error",()=>{statusEl.textContent="VIDEO UNAVAILABLE";document.getElementById("videoNote").textContent="This link may be blocked or not a direct playable video file. Try an MP4 or WebM URL.";});
document.getElementById("search").addEventListener("input",render);
document.getElementById("filters").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-filter]");if(!btn)return;
  activeFilter=btn.dataset.filter;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));render();
});
document.getElementById("unlockOwner").addEventListener("click",()=>{
  const pin=document.getElementById("ownerPin").value;
  if(pin===OWNER_PIN){document.getElementById("ownerLock").hidden=true;document.getElementById("ownerForm").hidden=false;document.getElementById("pinMessage").textContent="";}
  else document.getElementById("pinMessage").textContent="That PIN doesn't match. Try again.";
});
document.getElementById("ownerPin").addEventListener("keydown",e=>{if(e.key==="Enter")document.getElementById("unlockOwner").click();});
document.getElementById("lockOwner").addEventListener("click",()=>{
  document.getElementById("ownerForm").hidden=true;document.getElementById("ownerLock").hidden=false;
  document.getElementById("ownerPin").value="";
});
document.getElementById("ownerForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const title=document.getElementById("videoName").value.trim();
  const category=document.getElementById("videoGenre").value;
  const file=document.getElementById("videoFile").files[0];
  const url=document.getElementById("videoUrl").value.trim();
  if(!file&&!url){document.getElementById("formMessage").textContent="Choose a video file or enter a direct video URL.";return;}
  if(file&&!file.type.startsWith("video/")){document.getElementById("formMessage").textContent="Please choose a video file.";return;}
  if(!file&&url&&!/^https?:\/\//i.test(url)){document.getElementById("formMessage").textContent="Enter a valid http or https URL.";return;}
  const id=makeId();
  const item={id,title,category,description:"Added by the owner. Only share content you own or are licensed to stream.",url:file?URL.createObjectURL(file):url,poster:["p1","p2","p3","p4"][library.length%4],kind:file?"upload":"link",ownerAdded:true};
  if(file){item.blob=file;objectUrls.set(id,item.url);}
  try{
    await dbRequest("readwrite",s=>s.put(item));
    library.push(item);document.getElementById("formMessage").textContent=file?"Video saved in this browser.":"Video link saved in this browser.";
    e.target.reset();activeFilter="All";document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b.dataset.filter==="All"));render();
  }catch(err){
    document.getElementById("formMessage").textContent="Could not save. The file may be too large or this browser may not support local storage.";
  }
});
loadSaved();
