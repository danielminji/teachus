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
 const toneIndex=[...(p.id||p.title)].reduce((a,c)=>a+c.charCodeAt(0),0)
 const cardColors=['#ffebb3','#c4f0db','#ffdbd7','#d4ebff','#eadfff','#f8def4']
 bg=cardColors[(tone+toneIndex)%6]
 const art={
 clock:`<circle cx="140" cy="80" r="54" fill="#226080"/><circle cx="140" cy="75" r="54" fill="#3496b3"/><circle cx="140" cy="75" r="45" fill="#fffcf3"/>${Array.from({length:12},(_,i)=>`<circle transform="rotate(${30*i} 140 75)" cx="140" cy="37" r="2.4" fill="#143943"/>`).join('')}<path d="M140 46v29l22 12" stroke="#13495a" stroke-width="7" stroke-linecap="round" fill="none"/><circle cx="140" cy="75" r="6" fill="#f86650"/>`,
 abacus:`<g transform="rotate(-6 140 75)"><rect x="75" y="28" width="130" height="103" rx="13" fill="#165740"/><rect x="75" y="22" width="130" height="103" rx="13" fill="#15936c"/><rect x="86" y="32" width="108" height="82" rx="7" fill="white"/>${[0,1,2].map(i=>`<g transform="translate(0 ${48+i*25})"><path d="M86 0H194" stroke="#185844" stroke-width="4"/>${Array.from({length:6},(_,j)=>`<rect x="${90+j*14+(j>(i+toneIndex)%5?20:0)}" y="-10" width="12" height="20" rx="6" fill="${['#ffbd31','#fa6e61','#558bde'][i]}"/>`).join('')}</g>`).join('')}</g>`,
 order:`${[1,2,3].map((n,i)=>`<g transform="translate(${63+i*52} ${67-14*i}) rotate(${i*7-8})"><rect width="48" height="58" y="5" rx="11" fill="#223754" opacity=".3"/><rect width="48" height="58" rx="11" fill="${['#2579b0','#dc5460','#05855b'][i]}"/><text x="24" y="42" text-anchor="middle" font-size="37" font-weight="1000" fill="white">${n}</text></g>`).join('')}`,
 fraction:'<circle cx="135" cy="81" r="51" fill="#ec8837"/><circle cx="135" cy="75" r="51" fill="#ffc947"/><path d="M135 24V75H186M84 75H135V126" fill="none" stroke="white" stroke-width="4"/><path d="M135 75V22a53 53 0 0 1 53 53Z" fill="'+bg+'"/><path d="M144 66V15a51 51 0 0 1 51 51Z" fill="#ee5b49"/>',
 chart:`<path d="M75 124H203" stroke="#164c42" stroke-width="6" stroke-linecap="round"/>${[42,85,63,101].map((h,i)=>`<rect x="${85+29*i}" y="${118-h}" width="21" height="${h}" rx="5" fill="${['#049a83','#ffbd38','#f36558','#4f89e6'][i]}"/>`).join('')}`,
 share:'<ellipse cx="140" cy="113" rx="91" ry="28" fill="#73a4dd"/><ellipse cx="140" cy="107" rx="91" ry="27" fill="white"/>'+[[86,86],[134,93],[182,85],[111,60],[159,57]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*7-16})"><rect x="-22" width="44" height="29" rx="6" fill="${i%2?'#46ac76':'#f66a87'}"/><path d="M-22 8H22M-22 19H22" stroke="#fff3d9" stroke-width="5"/><ellipse rx="22" ry="9" fill="${i%2?'#91df8e':'#ffabb1'}"/></g>`).join(''),
 cash:'<g transform="rotate(-12 136 76)"><rect x="62" y="34" width="150" height="82" rx="10" fill="#209966"/><rect x="70" y="42" width="134" height="66" rx="9" fill="#84e5a6"/><text x="134" y="91" text-anchor="middle" font-size="41" fill="#156544" font-weight="900">RM</text></g><circle cx="198" cy="99" r="32" fill="#ff9b38"/><circle cx="198" cy="95" r="28" fill="#ffdb5d"/><text x="198" y="105" text-anchor="middle" font-size="27" fill="#ba691b" font-weight="900">50</text>',
 circuit:'<path d="M124 97Q75 42 140 25Q205 42 156 97Z" fill="#ffca35" stroke="#f39924" stroke-width="5"/><path d="m130 66 10 31 11-31M123 43l-7 10" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M122 101H158L151 122H129Z" fill="#4e4a93"/><path d="M83 43l-14-9m136 10 14-8M73 84H56M210 84h18" stroke="#f7ad26" stroke-width="7" stroke-linecap="round"/>'
 }
 const topicIcon=[[/[Bb]akau|[Kk]ebun|[Bb]enih|[Tt]umbuhan/,'Leaf'],[/[Bb]entuk|[Ss]udut/,'Shapes'],[/[Uu]kur/,'Ruler'],[/[Pp]ancaindera/,'Eye'],[/[Tt]erang|[Cc]ahaya/,'Sun'],[/[Mm]akanan|[Kk]antin/,'ShoppingBag'],[/[Aa]ir|[Cc]ampuran/,'FlaskConical'],[/[Hh]aiwan|[Ss]arang/,'Earth']].find(([pattern])=>pattern.test(p.title))?.[1]
 const icon=topicIcon||(/Muzik/.test(p.subject)?'Music':/Seni/.test(p.subject)?'Palette':/Moral|Karakter/.test(p.subject)?'HandHeart':/Sejarah/.test(p.subject)?'History':/Teknologi/.test(p.subject)?'Wrench':/Bahasa/.test(p.subject)?'BookA':p.subject==='Sains'?'FlaskConical':p.subject==='Matematik'?'Calculator':'GraduationCap')
 const visual=(!topicIcon&&art[p.engine])||`<g transform="translate(140 76) rotate(-9)"><rect x="-48" y="-43" width="96" height="96" rx="24" fill="${ink}" opacity=".2"/><rect x="-48" y="-50" width="96" height="96" rx="24" fill="#fff"/><g transform="translate(-31 -32) scale(2.6)" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${icons[icon]}</g></g>`
 return `<div class="art" style="background:${bg};color:${ink}"><svg width="100%" height="100%" viewBox="0 0 280 150" aria-hidden="true"><g fill="white" opacity=".63"><circle cx="253" cy="20" r="4"/><circle cx="41" cy="113" r="5"/><path d="m54 44 5 10 11 4-11 4-5 10-4-10-11-4 11-4zM221 104l4 9 10 3-10 3-4 10-4-10-10-3 10-3Z"/></g>${visual}</svg></div>`
}



export const roleName=role=>({owner:'Pemilik',editor:'Penyunting',reviewer:'Penyemak',support:'Sokongan',teacher:'Guru'})[role]||'Pengguna'
export const loading=label=>`<div class="loading" role="status"><div class="loadmark"><img src="/logo.svg" alt="">${e(label)}</div><div class="ghost" aria-hidden="true"><i></i><i></i><i></i></div></div>`
export function pending(button,job){
 if(!button)return job()
 button.disabled=true
 const delay=setTimeout(()=>button.setAttribute('aria-busy','true'),180)
 return job().finally(()=>{clearTimeout(delay);button.removeAttribute('aria-busy');button.disabled=false})
}
