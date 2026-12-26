"use strict";
const CATEGORIES = [
 {key:"long-form",name:"Long-form",ptName:"Long-form"},
 {key:"short-form",name:"Short-form",ptName:"Short-form"}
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
  let lang="en";
  try { soundOn=localStorage.getItem("erico404-sound")==="on"; } catch {}
  try { if(localStorage.getItem("erico404-language")==="pt") lang="pt"; } catch {}
  const dictionary={
    en:{role:"VIDEO EDITING & MOTION DESIGN",tag1:"i think. i edit.",tag2:"and i struggle to do both.",selected:"SELECTED WORKS",viewAll:"View all",back:"‹ Back",archive:"erico404 / archive",loading:"Loading projects…",reading:"Reading directories…",directory:"directory",directories:"directories",project:"project",projects:"projects",unavailable:"Unavailable",failed:"Some lists unavailable",empty:"No projects available in this directory.",video:"Video",watch:"Watch on YouTube",contactHeading:"Get in touch.",contactIntro:"For creative projects and collaborations.",noContact:"Contact channels are not configured yet.",open:"Open",soundOn:"SOUND ON",soundOff:"SOUND OFF",home:"Erico404 home",clock:"Local time",folders:"Project folders",closeVideo:"Close video",closeContact:"Close contact",switchLang:"Switch language to Portuguese",title:"erico404 — Video Editing & Motion Design"},
    pt:{role:"EDIÇÃO DE VÍDEO & MOTION DESIGN",tag1:"eu penso. eu edito.",tag2:"e os dois dão trabalho.",selected:"PROJETOS SELECIONADOS",viewAll:"Ver todos",back:"‹ Voltar",archive:"erico404 / arquivo",loading:"Carregando projetos…",reading:"Lendo diretórios…",directory:"diretório",directories:"diretórios",project:"projeto",projects:"projetos",unavailable:"Indisponível",failed:"Algumas listas indisponíveis",empty:"Nenhum projeto disponível neste diretório.",video:"Vídeo",watch:"Assistir no YouTube",contactHeading:"Entre em contato.",contactIntro:"Para projetos criativos e colaborações.",noContact:"Os canais de contato ainda não foram configurados.",open:"Abrir",soundOn:"SOM LIGADO",soundOff:"SOM DESLIGADO",home:"Início do Erico404",clock:"Hora local",folders:"Pastas de projetos",closeVideo:"Fechar vídeo",closeContact:"Fechar contato",switchLang:"Alterar idioma para inglês",title:"erico404 — Edição de Vídeo & Motion Design"}
  };
  const t=key=>dictionary[lang][key];
  const catName=cat=>lang==="pt"?cat.ptName:cat.name;
  const plural=n=>n+" "+t(n===1?"project":"projects");
  const fileCount=n=>String(n).padStart(2,"0")+" "+(lang==="pt"?(n===1?"arquivo":"arquivos"):(n===1?"file":"files"));
  function updateSound(){ const button=$("sound"); button.setAttribute("aria-pressed",String(soundOn)); button.setAttribute("aria-label",lang==="pt"?"Som":"Sound"); button.title=t(soundOn?"soundOn":"soundOff"); }
  function localize(){
    document.documentElement.lang=lang==="pt"?"pt-BR":"en";
    document.title=t("title");
    const labels={"role":"role","tagline-first":"tag1","tagline-second":"tag2","selected-works":"selected","view-all":"viewAll","back":"back","archive":"archive","loading":"loading","watch":"watch","contact-heading":"contactHeading","contact-intro":"contactIntro"};
    Object.entries(labels).forEach(([id,key])=>$(id).textContent=t(key));
    updateSound();
    $("language").setAttribute("aria-label",t("switchLang"));
    $("lang-pt").classList.toggle("lang-active",lang==="pt");
    $("lang-en").classList.toggle("lang-active",lang==="en");
    document.querySelector(".address").setAttribute("aria-label",t("home"));
    $("clock").setAttribute("aria-label",t("clock"));
    document.querySelector(".explorer").setAttribute("aria-label",t("selected"));
    $("folders").setAttribute("aria-label",t("folders"));
    $("player").querySelector("[data-close]").setAttribute("aria-label",t("closeVideo"));
    $("contact-dialog").querySelector("[data-close]").setAttribute("aria-label",t("closeContact"));
    $("featured-top").textContent=lang==="pt"?"Destaque":"Featured";
    $("works-top").textContent=lang==="pt"?"Trabalhos":"Works";
    $("contact-top").textContent=lang==="pt"?"Contato":"Contact";
    $("art-quote").textContent=lang==="pt"?"acho que a vida em si é uma forma de arte.":"i think that life itself is a form of art.";
    $("contact-title").textContent=lang==="pt"?"Contato":"Contact";
    $("contact").textContent=lang==="pt"?"✉ Contato":"✉ Contact";
    updateQuote();
    renderContacts();
    renderFeatured();
    if(data.length){renderFolders();show(active,false);}else $("status").textContent=t("reading");
  }
  function el(tag, cls, text) {
    const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;
  }
  function tick(){ $("clock").textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",hour12:false});$("year").textContent=new Date().getFullYear(); }
  tick();setInterval(tick,15000);
  const folderPanel=$("folders"),projectPanel=$("projects"),player=$("player"),contact=$("contact-dialog");
  if(config.soundFile){
    audio=new Audio(config.soundFile);audio.preload="none";audio.volume=.35;
    $("sound").hidden=false;
    updateSound();
    $("sound").addEventListener("click",()=>{soundOn=!soundOn;try{localStorage.setItem("erico404-sound",soundOn?"on":"off");}catch{} if(!soundOn)audio.pause();updateSound();sfx();});
  }
  function sfx(){if(soundOn&&audio&&!player.open){audio.currentTime=0;audio.play().catch(()=>{});}}
  function renderFolders(){
    folderPanel.replaceChildren();
    data.forEach(cat=>{
      const b=el("button","folder");b.type="button";
      const icon=el("span","folder-icon");icon.setAttribute("aria-hidden","true");
      b.append(icon,el("strong","",catName(cat)),el("span","count",cat.failed?t("unavailable"):fileCount(cat.videos.length)));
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
    $("status").textContent=home?data.length+" "+t(data.length===1?"directory":"directories")+" · "+plural(total):plural(total);
    if(cats.some(c=>c.failed)) $("status").textContent+=" · "+t("failed");
    if(!home){
      cats.forEach(cat=>cat.videos.forEach((v,i)=>renderVideo(v,cat,i,token)));
      if(!total) projectPanel.append(el("p","message",t("empty")));
      if(focus) $("back").focus();
    } else if(focus)folderPanel.querySelector("button")?.focus();
  }
  const titleRequests=new Map();
  function fetchTitle(v){
    if(!titleRequests.has(v.id)){
      const request=fetch("https://www.youtube.com/oembed?format=json&url="+encodeURIComponent(v.url))
        .then(r=>r.ok?r.json():null).then(meta=>typeof meta?.title==="string"&&meta.title.trim()?meta.title:null).catch(()=>null);
      titleRequests.set(v.id,request);
      request.then(title=>{if(!title&&titleRequests.get(v.id)===request)titleRequests.delete(v.id);});
    }
    return titleRequests.get(v.id);
  }
  function renderVideo(v,cat,index,token,target=projectPanel){
    const fallback=catName(cat)+" — "+t("video")+" "+(index+1);
    let title=config.titles?.[v.id]||fallback;
    const b=el("button","project");b.type="button";
    const thumb=el("div","thumb"),img=el("img");
    img.alt="";img.loading="lazy";img.referrerPolicy="strict-origin-when-cross-origin";
    const sizes=["maxresdefault","sddefault","hqdefault"];
    let attempt=0;
    const next=()=>{if(++attempt<sizes.length)load();else img.remove();};
    const load=()=>{img.src="https://i.ytimg.com/vi/"+v.id+"/"+sizes[attempt]+".jpg";};
    img.addEventListener("error",next);
    img.addEventListener("load",()=>{if(img.naturalWidth<=120)next();});
    load();
    const play=el("span","play","▶");play.setAttribute("aria-hidden","true");
    thumb.append(img,play);
    const info=el("div","project-info"),name=el("strong","",title);
    info.append(el("small","",catName(cat)),name);b.append(thumb,info);target.append(b);
    b.addEventListener("click",()=>{sfx();openVideo(v,title);});
    // YouTube metadata takes priority; configured titles are offline fallbacks.
    fetchTitle(v).then(actual=>{if(actual){title=actual;name.textContent=actual;}});
  }
  function renderFeatured(){
    $("featured-label").textContent=lang==="pt"?"PROJETO EM DESTAQUE":"FEATURED PROJECT";
    const target=$("featured-project");target.replaceChildren();
    const v=parseYouTube("https://www.youtube.com/watch?v="+(config.featuredVideo||"QSzn6DAgdQ0"));
    const category=config.featuredCategory||"Video Editing / Motion Design / Art Direction";
    if(v) renderVideo(v,{name:category,ptName:category},0,generation,target);
  }

  const heading=document.querySelector("h1");
  let glitchEnd;
  function triggerGlitch(){
    if(document.hidden||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    clearTimeout(glitchEnd);heading.classList.remove("glitch");void heading.offsetWidth;
    heading.classList.add("glitch");glitchEnd=setTimeout(()=>heading.classList.remove("glitch"),240);
  }
  heading.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")triggerGlitch();});
  function scheduleGlitch(){setTimeout(()=>{triggerGlitch();scheduleGlitch();},6000+Math.random()*6000);}
  scheduleGlitch();
  function openVideo(v,title){
    $("player-title").textContent="MEDIA PLAYER // "+title.toUpperCase();$("player-title").title=title;
    $("video-title").textContent=title;$("watch").href=v.url;
    const frame=el("iframe");
    frame.title=title;frame.src="https://www.youtube-nocookie.com/embed/"+v.id+"?autoplay=0&playsinline=1";
    frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
    frame.allowFullscreen=true;frame.referrerPolicy="strict-origin-when-cross-origin";
    $("video-frame").replaceChildren(frame);player.showModal();
    fetchTitle(v).then(actual=>{
      if(!actual||!player.open||frame.parentNode!==$("video-frame"))return;
      $("player-title").textContent="MEDIA PLAYER // "+actual.toUpperCase();
      $("player-title").title=actual;$("video-title").textContent=actual;frame.title=actual;
    });
  }
  player.addEventListener("close",()=>{$("video-frame").replaceChildren();});
  [player,contact].forEach(dialog=>{
    dialog.querySelector("[data-close]").addEventListener("click",()=>{dialog.close();sfx();});
    dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){dialog.close();sfx();}}});
  });
  function renderContacts(){
    const box=$("contact-links");box.replaceChildren();
    const c=config.contacts||{};
    const safeLink=(value,hosts)=>{try{const u=new URL(value);return u.protocol==="https:"&&hosts.includes(u.hostname)?u.href:null;}catch{return null;}};
    const x=safeLink(c.x,["x.com","www.x.com","twitter.com","www.twitter.com"]);
    const email=typeof c.email==="string"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)?c.email:null;
    const compose=email?"mailto:"+email:null;
    const channels=[
      ["E-mail",compose,email,"mail"],
      ["Twitter",x,x?"@"+new URL(x).pathname.split("/").filter(Boolean)[0]:"","x"],
      ["Discord",safeLink(c.discord,["discord.com","www.discord.com"]),c.discordName||"Erico404","discord"]
    ];
    const paths={mail:"M2 4h20v16H2z M2 4l10 9L22 4",x:"M4 3h5l11 18h-5z M20 3L4 21",discord:"M7 5L4 6Q1 11 2 17L7 20l2-3h6l2 3 5-3Q23 11 20 6l-3-1-1 2H8z M8 12h.1 M16 12h.1"};
    channels.forEach(([label,href,display,icon])=>{if(!href)return;const a=el("a","contact-link");a.href=href;a.setAttribute("aria-label",label+": "+display);if(icon!=="mail"){a.target="_blank";a.rel="noopener noreferrer";}const mark=el("span","contact-icon");mark.setAttribute("aria-hidden","true");const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),path=document.createElementNS(ns,"path");svg.setAttribute("viewBox","0 0 24 24");path.setAttribute("d",paths[icon]);path.setAttribute("fill","none");path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width","1.8");path.setAttribute("stroke-linecap","round");path.setAttribute("stroke-linejoin","round");svg.append(path);mark.append(svg);const arrow=el("span","contact-arrow","↗");arrow.setAttribute("aria-hidden","true");const value=el("span","contact-value",label==="E-mail"?display:label+" · "+display);a.append(mark,value);
      if(icon!=="mail"){a.append(arrow);box.append(a);return;}
      const row=el("div","email-row");row.append(a);const copy=el("button","email-copy");copy.type="button";const caption=lang==="pt"?"Copiar e-mail":"Copy email";copy.title=caption;copy.setAttribute("aria-label",caption);copy.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="1"/><path d="M16 8V4H4v12h4"/></svg>';const status=el("span","email-copy-status");status.setAttribute("role","status");row.append(copy,status);box.append(row);let timer;copy.addEventListener("click",async()=>{clearTimeout(timer);try{await navigator.clipboard.writeText(email);status.textContent=lang==="pt"?"Copiado!":"Copied!";}catch{const selection=window.getSelection();if(selection){const range=document.createRange();range.selectNodeContents(value);selection.removeAllRanges();selection.addRange(range);}status.textContent=lang==="pt"?"Pressione Ctrl+C":"Press Ctrl+C";}timer=setTimeout(()=>{status.textContent="";},2500);});
    });
    if(!box.children.length)box.append(el("p","message",t("noContact")));
  }
  const quote=$("art-quote"), zone=$("quote-zone"), hidden=$("hidden-quote"), copy=$("hidden-copy"), echo=$("hidden-echo");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let quoteTimer, resetTimer, quoteActive=false, quotePinned=false;
  const quoteText=()=>lang==="pt"?"eu penso. eu existo? isso é viver? não sei. será que realmente vivemos?":"i think. i exist? is that living? i don't know. are we really living?";
  function updateQuote(){copy.textContent=quoteText();echo.textContent=quoteText();}
  function resetSignal(){hidden.classList.remove("corrupted");updateQuote();}
  function distort(){
    if(!quoteActive||reduced.matches||document.hidden)return;
    const random=(a,b)=>a+Math.random()*(b-a);
    hidden.style.setProperty("--shift",random(-18,18)+"px");hidden.style.setProperty("--skew",random(-22,22)+"deg");hidden.style.setProperty("--stretch",random(.82,1.18));hidden.style.setProperty("--cut",random(5,48)+"%");
    const chars=Array.from(quoteText());const glyphs="░▒▓/\\?_:";for(let i=0;i<Math.ceil(chars.length*.12);i++){const k=Math.floor(Math.random()*chars.length);if(chars[k]!==" ")chars[k]=glyphs[Math.floor(Math.random()*glyphs.length)];}echo.textContent=chars.join("");hidden.classList.add("corrupted");
    resetTimer=setTimeout(resetSignal,random(160,340));quoteTimer=setTimeout(distort,random(650,2500));
  }
  function revealQuote(on){if(on===quoteActive)return;quoteActive=on;clearTimeout(quoteTimer);clearTimeout(resetTimer);resetSignal();zone.classList.toggle("revealed",on);quote.setAttribute("aria-expanded",String(on));hidden.setAttribute("aria-hidden",String(!on));if(on&&!reduced.matches)quoteTimer=setTimeout(distort,700);}
  zone.addEventListener("pointerenter",e=>{if(e.pointerType!=="touch")revealQuote(true);});zone.addEventListener("pointerleave",()=>{if(!quotePinned&&document.activeElement!==quote)revealQuote(false);});quote.addEventListener("focus",()=>revealQuote(true));quote.addEventListener("blur",()=>{quotePinned=false;revealQuote(false);});quote.addEventListener("click",()=>{quotePinned=!quotePinned;revealQuote(quotePinned);});quote.addEventListener("keydown",e=>{if(e.key==="Escape"){quotePinned=false;revealQuote(false);}});document.addEventListener("visibilitychange",()=>{if(document.hidden){quotePinned=false;revealQuote(false);}});
  $("language").hidden=false;
  $("language").addEventListener("click",()=>{lang=lang==="en"?"pt":"en";try{localStorage.setItem("erico404-language",lang);}catch{};sfx();localize();});
  localize();
  function openContact(){sfx();renderContacts();if(!contact.open)contact.showModal();}
  $("contact").addEventListener("click",openContact);
  $("contact-top").addEventListener("click",openContact);
  for(const [button,section] of [["featured-top","featured-section"],["works-top","works-section"]]){
    $(button).addEventListener("click",()=>{sfx();const bar=document.querySelector(".topbar");const target=$(section);window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-bar.offsetHeight-16),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});});
  }
  $("back").addEventListener("click",()=>{sfx();show("folders");});
  $("view-all").addEventListener("click",()=>{sfx();show("all");});
  $("view-all").disabled=true;
  Promise.all(CATEGORIES.map(async cat=>{
    try{const response=await fetch("projects/"+cat.key+".txt",{cache:"no-cache"});if(!response.ok)throw new Error("HTTP "+response.status);return {...cat,videos:parseList(await response.text())};}
    catch{return {...cat,videos:[],failed:true};}
  })).then(cats=>{data=cats;$("loading").hidden=true;$("view-all").disabled=false;renderFolders();show(active,false);});
}