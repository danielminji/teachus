import icons from './icons.js'
export const $=s=>document.querySelector(s)
export const e=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
export const ic=(k,w=19)=>`<svg aria-hidden="true" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${icons[k]||''}</svg>`
export const link=(url,text,cls='btn')=>`<a class="${cls}" href="#${e(url)}">${text}</a>`
export const btn=(cmd,text,cls='btn light',id='')=>`<button type="button" data-act="${cmd}" data-id="${e(id)}" class="${cls}">${text}</button>`
export const options=(arr,val)=>arr.map(i=>{let [x,l]=Array.isArray(i)?i:[i,i];return `<option value="${e(x)}" ${String(x)===String(val)?'selected':''}>${e(l)}</option>`}).join('')
export const field=(name,label,type='text',value='',extra='required')=>`<label>${e(label)}<input name="${name}" type="${type}" value="${e(value)}" ${extra}></label>`
let timer
export function toast(message){let t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(timer);timer=setTimeout(()=>{t.hidden=true},4000)}
export const modal=(title,html)=>{let d=$('#modal');d.innerHTML=`<div class="row spread"><h2>${e(title)}</h2>${btn('close',ic('X'),'icon')}</div>${html}<p role="alert"></p>`;if(!d.open)d.showModal()}
export const money=v=>'RM'+(v/100).toFixed(2).replace('.00','')
export const date=v=>new Date(v).toLocaleDateString('ms-MY',{day:'numeric',month:'short',year:'numeric'})
export const subjects=ls=>[...new Set(ls.map(p=>p.subject))].sort()
export const years=[1,2,3,4,5,6]
export const language={ms:'Bahasa Melayu',en:'English',ta:'தமிழ்',ar:'العربية',zh:'中文',iba:'Iban',dtp:'Kadazandusun',sea:'Semai'}
export function artwork(p){
 let tone=p.subject==='Matematik'?0:p.subject==='Sains'?1:p.subject==='Bahasa Melayu'?2:p.subject.includes('Inggeris')?3:[...p.subject].reduce((s,c)=>s+c.charCodeAt(0),0)%6
 let [bg,ink]=[['#ffe7a9','#a35211'],['#c4f3e7','#066959'],['#ffdbd7','#ac374a'],['#d8e7ff','#375a9d'],['#e7ddff','#6a46be'],['#f7ddf4','#943575']][tone]
 const art={
 share:'<ellipse cx="140" cy="113" rx="91" ry="28" fill="#73a4dd"/><ellipse cx="140" cy="107" rx="91" ry="27" fill="white"/>'+[[86,86],[134,93],[182,85],[111,60],[159,57]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*7-16})"><rect x="-22" width="44" height="29" rx="6" fill="${i%2?'#46ac76':'#f66a87'}"/><path d="M-22 8H22M-22 19H22" stroke="#fff3d9" stroke-width="5"/><ellipse rx="22" ry="9" fill="${i%2?'#91df8e':'#ffabb1'}"/></g>`).join(''),
 cash:'<g transform="rotate(-12 136 76)"><rect x="62" y="34" width="150" height="82" rx="10" fill="#209966"/><rect x="70" y="42" width="134" height="66" rx="9" fill="#84e5a6"/><text x="134" y="91" text-anchor="middle" font-size="41" fill="#156544" font-weight="900">RM</text></g><circle cx="198" cy="99" r="32" fill="#ff9b38"/><circle cx="198" cy="95" r="28" fill="#ffdb5d"/><text x="198" y="105" text-anchor="middle" font-size="27" fill="#ba691b" font-weight="900">50</text>',
 circuit:'<path d="M124 97Q75 42 140 25Q205 42 156 97Z" fill="#ffca35" stroke="#f39924" stroke-width="5"/><path d="m130 66 10 31 11-31M123 43l-7 10" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M122 101H158L151 122H129Z" fill="#4e4a93"/><path d="M83 43l-14-9m136 10 14-8M73 84H56M210 84h18" stroke="#f7ad26" stroke-width="7" stroke-linecap="round"/>'
 }
 const icon=/Muzik/.test(p.subject)?'Music':/Seni/.test(p.subject)?'Palette':/Moral|Karakter/.test(p.subject)?'HandHeart':/Sejarah/.test(p.subject)?'History':/Teknologi/.test(p.subject)?'Wrench':/Bahasa/.test(p.subject)?'BookA':p.subject==='Sains'?'FlaskConical':p.subject==='Matematik'?'Calculator':'GraduationCap'
 const visual=art[p.engine]||`<g transform="translate(140 76) rotate(-9)"><rect x="-48" y="-43" width="96" height="96" rx="24" fill="${ink}" opacity=".2"/><rect x="-48" y="-50" width="96" height="96" rx="24" fill="#fff"/><g transform="translate(-31 -32) scale(2.6)" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${icons[icon]}</g></g>`
 return `<div class="art" style="background:${bg};color:${ink}"><svg width="100%" height="100%" viewBox="0 0 280 150" aria-hidden="true"><g fill="white" opacity=".63"><circle cx="253" cy="20" r="4"/><circle cx="41" cy="113" r="5"/><path d="m54 44 5 10 11 4-11 4-5 10-4-10-11-4 11-4zM221 104l4 9 10 3-10 3-4 10-4-10-10-3 10-3Z"/></g>${visual}</svg></div>`
}

