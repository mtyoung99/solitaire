/* Small helpers and saved settings shared by every screen. */
const $=id=>document.getElementById(id);
const fmt=t=>{const h=(t/3600)|0,m=((t%3600)/60)|0,s=t%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
const gid=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
const plural=(n,w)=>n+' '+w+(n===1?'':'s');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- options ---------- */
let OPT={face:'big',suits:2,back:'red',pat:'stripes',table:'jade',mode:'auto',cardc:'white',font:'modern',timer:true,explain:true,motion:true,flow:true,coach:false};try{Object.assign(OPT,JSON.parse(localStorage.getItem('sol-style-v1'))||{})}catch(e){}
let SO={sfx:true,music:true,vol:.5,mute:false};try{Object.assign(SO,JSON.parse(localStorage.getItem('sol-sound-v1'))||{})}catch(e){}
const saveOPT=()=>{try{localStorage.setItem('sol-style-v1',JSON.stringify(OPT))}catch(e){}};
const saveSO=()=>{try{localStorage.setItem('sol-sound-v1',JSON.stringify(SO))}catch(e){}};
const SND_STYLE='cafe';
