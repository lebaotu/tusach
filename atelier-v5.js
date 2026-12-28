import {WISDOM} from './wisdom.js';
const $=id=>document.getElementById(id);
const svg=path=>'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
export const chapterArrow=dir=>svg(dir<0?'<path d="m14 6-6 6 6 6"/>':'<path d="m10 6 6 6-6 6"/>');
export const FONTS=['baloo','serif','sans','system','georgia','times','arial','verdana','trebuchet','palatino','helvetica','mono'];
export const SKINS=[
 {id:'heritage',name:'Di sản',desc:'Thư viện xanh · bìa da, vàng cổ điển'},
 {id:'atelier',name:'Atelier',desc:'Tạp chí Paris · mực đen, giấy ngà'},
 {id:'sumi',name:'Sumi',desc:'Nhật Bản · tĩnh lặng, nét mực'},
 {id:'astral',name:'Thiên văn',desc:'Đài quan sát · xanh đêm, ánh sao'},
 {id:'liquid',name:'Lưu ly',desc:'Liquid Glass nhẹ · xanh ngọc trong veo'}
];
export function applyAppearance(prefs){
 if(!SKINS.some(x=>x.id===prefs.skin))prefs.skin='heritage';
 if(!['full','light','off'].includes(prefs.motion))prefs.motion='full';
 document.body.dataset.skin=prefs.skin;document.body.dataset.motion=prefs.motion;
 if($('motionSelect'))$('motionSelect').value=prefs.motion;
 document.querySelectorAll('[data-select-skin]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.selectSkin===prefs.skin)));
}
export function initAppearance(prefs,save){
 $('skinChoices').replaceChildren(...SKINS.map(s=>{const b=document.createElement('button');b.className='skin-choice';b.dataset.selectSkin=s.id;b.type='button';b.innerHTML='<span class="skin-sample"><i></i><span><b></b><b></b><b></b></span></span><strong>'+s.name+'</strong><small>'+s.desc+'</small>';b.onclick=()=>{prefs.skin=s.id;applyAppearance(prefs);save()};return b}));
 $('appearanceOpen').onclick=()=>$('appearanceDialog').showModal();
 $('motionSelect').onchange=()=>{prefs.motion=$('motionSelect').value;applyAppearance(prefs);save()};
 applyAppearance(prefs);
 const order=WISDOM.map((_,i)=>i);
 // Shuffle once per load and go through the entire deck before repeating.
 for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 let index=0,paused=false,interval;
 const pauseIcon=svg('<path d="M9 5v14M15 5v14"/>'),playIcon=svg('<path d="m9 5 11 7-11 7Z"/>');
 const render=()=>{const q=WISDOM[order[index]];$('wisdomText').textContent=q.text;$('wisdomSource').textContent=q.source;$('wisdomSource').href=q.url||'#';if(!q.url)$('wisdomSource').removeAttribute('href');$('wisdomCount').textContent=(index+1)+' / '+WISDOM.length;$('wisdomText').classList.remove('fresh');requestAnimationFrame(()=>requestAnimationFrame(()=>$('wisdomText').classList.add('fresh')))};
 const next=()=>{index=(index+1)%order.length;render()};
 const sync=()=>{clearInterval(interval);if(!paused&&!document.hidden)interval=setInterval(()=>{if($('library').classList.contains('active')&&!document.querySelector('dialog[open]'))next()},12000);$('wisdomPause').innerHTML=paused?playIcon:pauseIcon;$('wisdomPause').setAttribute('aria-label',paused?'Tiếp tục đổi câu':'Tạm dừng đổi câu');$('wisdomPause').title=$('wisdomPause').getAttribute('aria-label');$('wisdomPause').setAttribute('aria-pressed',String(paused))};
 $('wisdomNext').innerHTML=chapterArrow(1);$('wisdomNext').onclick=()=>{next();sync()};$('wisdomPause').onclick=()=>{paused=!paused;sync()};document.addEventListener('visibilitychange',sync);
 render();sync();
}
