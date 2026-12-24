"use strict";
const CATEGORIES = [
  {key:"rigging-ui", name:"Motion Design", desc:"Animation, rigging & UI"},
  {key:"narrative", name:"Visual Storytelling", desc:"Narrative & cinematic editing"},
  {key:"rhythm", name:"Content Editing", desc:"Dynamic editing & entertainment"}
];
function parseYouTube(line) {
  const raw=line.trim();
  if (!raw || raw.startsWith("#")) return null;
  try {
    const url=new URL(raw);
    if (url.protocol!=="https:" && url.protocol!=="http:") return null;
    const host=url.hostname.toLowerCase().replace(/^www\./,"");
    let id;
    if(host==="youtu.be") id=url.pathname.split("/")[1];
    else if(["youtube.com","m.youtube.com","youtube-nocookie.com"].includes(host)){
      if(url.pathname==="/watch") id=url.searchParams.get("v");
      else if(/^\/(shorts|embed|live)\//.test(url.pathname)) id=url.pathname.split("/")[2];
    }
    if(!/^[\w-]{11}$/.test(id||"")) return null;
    // Deliberately start all portfolio videos at the beginning.
    return {id,url:"https://www.youtube.com/watch?v="+id};
  } catch { return null; }
}
function parseList(txt) {
  const seen=new Set();
  return txt.split(/\r?\n/).map(parseYouTube).filter(v=>{
    if(!v||seen.has(v.id)) return false;
    seen.add(v.id);return true;
  });
}
if(typeof module!=="undefined") module.exports={parseYouTube,parseList,CATEGORIES};
if(typeof document!=="undefined") {
  const $=id=>document.getElementById(id);
  const config=window.PORTFOLIO_CONFIG||{contacts:{},titles:{}};
  let data=[], active="folders", soundOn=false, audio=null, generation=0;
  const plural=n=>n+" project"+(n===1?"":"s");
  function el(tag, cls, text) {
    const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
  }
  function tick(){ $("clock").textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",hour12:false});$("year").textContent=new Date().getFullYear(); }
  tick();setInterval(tick,15000);
  const folderPanel=$("folders"),projectPanel=$("projects"),player=$("player"),contact=$("contact-dialog");
  if(config.soundFile){
    audio=new Audio(config.soundFile);audio.preload="none";audio.volume=.35;
    $("sound").hidden=false;
    $("sound").addEventListener("click",()=>{soundOn=!soundOn;$("sound").textContent=soundOn?"SOUND ON":"SOUND OFF";$("sound").setAttribute("aria-pressed",String(soundOn));sfx();});
  }
  function sfx(){if(soundOn&&audio){audio.currentTime=0;audio.play().catch(()=>{});}}
  function renderFolders(){
    folderPanel.replaceChildren();
    data.forEach(cat=>{
      const b=el("button","folder");b.type="button";
      const icon=el("span","folder-icon");icon.setAttribute("aria-hidden","true");
      b.append(icon,el("strong","",cat.name),el("span","folder-desc",cat.desc),el("span","count",cat.failed?"Unavailable":plural(cat.videos.length)));
      b.addEventListener("click",()=>{sfx();show(cat.key);});folderPanel.append(b);
    });
  }
  function show(key, focus=true){
    active=key;const token=++generation;const home=key==="folders";
    folderPanel.hidden=!home;projectPanel.hidden=home;$("back").hidden=home;$("view-all").hidden=key==="all";
    const selected=data.find(cat=>cat.key===key);
    $("path").textContent=home?"/works":key==="all"?"/works/all":"/works/"+key;
    projectPanel.replaceChildren();
    const cats=home||key==="all"?data:[selected].filter(Boolean);
    const total=cats.reduce((n,c)=>n+c.videos.length,0);
    $("status").textContent=home?data.length+" directories · "+plural(total):plural(total);
    if(cats.some(c=>c.failed)) $("status").textContent+=" · Some lists unavailable";
    if(!home){
      cats.forEach(cat=>cat.videos.forEach((v,i)=>renderVideo(v,cat,i,token)));
      if(!total) projectPanel.append(el("p","message","No projects available in this directory."));
      if(focus) $("back").focus();
    } else if(focus)folderPanel.querySelector("button")?.focus();
  }
  function renderVideo(v,cat,index,token){
    const fallback=cat.name+" — Video "+(index+1);
    let title=config.titles?.[v.id]||fallback;
    const b=el("button","project");b.type="button";
    const thumb=el("div","thumb"),img=el("img");
    img.alt="";img.loading="lazy";img.referrerPolicy="strict-origin-when-cross-origin";
    img.src="https://i.ytimg.com/vi/"+v.id+"/hqdefault.jpg";
    img.addEventListener("error",()=>img.remove(),{once:true});
    const play=el("span","play","▶");play.setAttribute("aria-hidden","true");
    thumb.append(img,play);
    const info=el("div","project-info"),name=el("strong","",title);
    info.append(el("small","",cat.name),name);b.append(thumb,info);projectPanel.append(b);
    b.addEventListener("click",()=>{sfx();openVideo(v,title);});
    // Optional metadata, never required for playback. CORS/network can block it.
    if(!config.titles?.[v.id]){
      fetch("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent(v.url))
        .then(r=>r.ok?r.json():null).then(meta=>{if(meta?.title&&generation===token){title=meta.title;name.textContent=title;}}).catch(()=>{});
    }
  }
  function openVideo(v,title){
    $("video-title").textContent=title;$("watch").href=v.url;
    const frame=el("iframe");
    frame.title=title;frame.src="https://www.youtube-nocookie.com/embed/"+v.id+"?autoplay=0&playsinline=1";
    frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
    frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";
    $("video-frame").replaceChildren(frame);player.showModal();
  }
  player.addEventListener("close",()=>{$("video-frame").replaceChildren();});
  [player,contact].forEach(dialog=>{
    dialog.querySelector("[data-close]").addEventListener("click",()=>{sfx();dialog.close();});
    dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){sfx();dialog.close();}}});
  });
  function renderContacts(){
    const box=$("contact-links");box.replaceChildren();
    const c=config.contacts||{};
    const safeLink=(value,hosts)=>{try{const u=new URL(value);return u.protocol==="https:"&&hosts.includes(u.hostname)?u.href:null;}catch{return null;}};
    const channels=[
      ["Email",typeof c.email==="string"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)?"mailto:"+c.email:null],
      ["X / Twitter",safeLink(c.x,["x.com","www.x.com","twitter.com","www.twitter.com"])],
      ["Discord",safeLink(c.discord,["discord.com","www.discord.com"])]
    ];
    channels.forEach(([label,href])=>{if(!href)return;const a=el("a","contact-link",label);a.href=href;if(!href.startsWith("mailto:")){a.target="_blank";a.rel="noopener noreferrer";}a.append(el("span","","Open"));box.append(a);});
    if(!box.children.length)box.append(el("p","message","Contact channels are not configured yet."));
  }
  renderContacts();
  $("contact").addEventListener("click",()=>{sfx();contact.showModal();});
  $("back").addEventListener("click",()=>{sfx();show("folders");});
  $("view-all").addEventListener("click",()=>{sfx();show("all");});
  $("view-all").disabled=true;
  Promise.all(CATEGORIES.map(async cat=>{
    try{const response=await fetch("projects/"+cat.key+".txt",{cache:"no-cache"});if(!response.ok)throw new Error("HTTP "+response.status);return {...cat,videos:parseList(await response.text())};}
    catch{return {...cat,videos:[],failed:true};}
  })).then(cats=>{data=cats;$("loading").hidden=true;$("view-all").disabled=false;renderFolders();show(active,false);});
}
