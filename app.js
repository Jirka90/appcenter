"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
let catalog=[];
function validRelease(r,a,p){
  if(!r||r.schemaVersion!==1||r.appId!==a.id||r.platform!==p||!Number.isSafeInteger(r.versionCode)||r.versionCode<=0||!Number.isSafeInteger(r.sizeBytes)||r.sizeBytes<=0||!(/^[a-f0-9]{64}$/i).test(r.sha256))return false;
  if(!(p==="android"?r.fileType==="apk":["exe","msi"].includes(r.fileType)))return false;
  try {const u=new URL(r.downloadUrl);const owner=location.hostname.split(".")[0];return u.protocol==="https:"&&u.hostname==="github.com"&&!u.port&&!u.username&&!u.password&&!u.search&&!u.hash&&u.pathname.toLowerCase()===("/"+owner+"/appcenter-dist-"+a.id+"/releases/download/ac-"+p+"-"+r.versionCode+"/package."+r.fileType).toLowerCase()}catch{return false}
}
function render(){
  const target=$("apps");target.replaceChildren();let count=0;
  const query=$("search").value.trim().toLocaleLowerCase("cs"),filter=$("platform").value;
  for(const a of catalog){
    if(!a.visible||!(/^[a-z0-9][a-z0-9-]{0,47}$/).test(a.id)||!String(a.name+" "+a.description).toLocaleLowerCase("cs").includes(query))continue;
    const groups=Object.entries(a.platforms||{}).filter(([p,v])=>(p==="android"||p==="windows")&&(!filter||p===filter)&&Array.isArray(v)&&validRelease(v[0],a,p));if(!groups.length)continue;
    const card=el("article"),head=el("div",null,"apphead"),img=el("img");img.src="icons/"+a.id+".png";img.alt="";img.addEventListener("error",()=>img.remove());head.append(img,el("h2",a.name));card.append(head,el("p",a.description));
    for(const [p,versions] of groups){
      const r=versions[0],section=el("section",null,"release");section.append(el("h3",(p==="android"?"Android":"Windows")+" · "+r.versionName),el("p",(r.sizeBytes/1048576).toFixed(1)+" MB · "+r.fileType.toUpperCase()+" · build "+r.versionCode,"meta"));
      const link=el("a","Stáhnout "+r.fileType.toUpperCase(),"download");link.href=r.downloadUrl;link.rel="noopener noreferrer";section.append(link);
      const d=el("details");d.append(el("summary","Novinky a kontrolní součet"),el("p",r.notes||"Bez poznámek"),el("code","SHA-256: "+r.sha256));section.append(d);
      if(validRelease(versions[1],a,p)){const prev=el("details");const a2=el("a","Stáhnout "+versions[1].versionName);a2.href=versions[1].downloadUrl;prev.append(el("summary","Předchozí verze"),a2);section.append(prev)}
      card.append(section);
    }
    target.append(card);count++;
  }
  $("status").textContent=count?"":catalog.length?"Žádná odpovídající aplikace.":"Zatím nebyla publikována žádná aplikace.";
}
$("search").addEventListener("input",render);$("platform").addEventListener("change",render);
try{const t=localStorage.getItem("appcenter-theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch{}
$("theme").addEventListener("click",()=>{const current=getComputedStyle(document.documentElement).colorScheme;const t=current==="dark"?"light":"dark";document.documentElement.dataset.theme=t;try{localStorage.setItem("appcenter-theme",t)}catch{}});
fetch("catalog.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(c=>{if(c.schemaVersion!==1||!Array.isArray(c.apps))throw Error();catalog=c.apps;render()}).catch(()=>{$("status").textContent="Katalog se nepodařilo načíst. Zkuste obnovit stránku."});
