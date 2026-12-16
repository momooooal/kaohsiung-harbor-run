export const aboutPage=()=>'<div id="studio-about" aria-busy="true"></div>';
const fonts='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&family=JetBrains+Mono:wght@500;600;700&family=Noto+Sans+TC:wght@400;500;600;700;800&display=swap';

export function mountAbout(){
 const host=document.getElementById('studio-about');
 const shadow=host.attachShadow({mode:'open'});
 const sheet=document.createElement('link');
 sheet.rel='stylesheet';
 sheet.href=new URL('../assets/about-studio/page.css',import.meta.url).href;
 const ready=new Promise((resolve,reject)=>{sheet.onload=resolve;sheet.onerror=reject;});
 const container=document.createElement('div');
 shadow.append(sheet,container);
 if(!document.getElementById('studio-fonts')){
   const link=document.createElement('link');link.id='studio-fonts';link.rel='stylesheet';link.href=fonts;document.head.append(link);
 }
 function jump(event){
   const a=event.target.closest('a[href^="#"]');
   if(!a)return;
   const section=shadow.getElementById(a.hash.slice(1));
   if(section){event.preventDefault();section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 }
 shadow.addEventListener('click',jump);
 let unmount;
 Promise.all([import('../assets/about-studio/page.js?v=workshop-1216'),ready]).then(([page])=>{
   if(!host.isConnected)return;
   unmount=page.mount(container);host.removeAttribute('aria-busy');
 }).catch(()=>{if(host.isConnected){host.removeAttribute('aria-busy');container.textContent='計畫介紹暫時無法載入，請重新整理再試。';}});
 return ()=>{shadow.removeEventListener('click',jump);unmount?.();};
}
