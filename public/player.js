// Classroom view. All generated HTML escapes lesson-authored strings.
const esc = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const range = n => Array.from({length:n},(_,i)=>i)
const cap = (x,max) => Math.min(max,Math.max(0,Math.floor(+x||0)))
const shuffle = (values,derange=false) => {
  const seq=[...values]
  for(let i=seq.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[seq[i],seq[j]]=[seq[j],seq[i]]
  }
  if(derange && seq.length>1 && seq.every((v,i)=>v===values[i]))seq.push(seq.shift())
  return seq
}
const rm = total => 'RM'+(total/100).toFixed(2)
const choiceLabels=['A','B','C','D','E','F','G','H','I','J']
const teamNames=['Merah','Biru','Hijau','Jingga','Ungu','Kuning']
const colors=['#cb3b54','#245ed3','#127958','#b45010','#7843ba','#916000']
const money=[2000,1000,500,100,50,20,10,5]
const place=['Sa','Puluh','Ratus','Ribu','Puluh ribu','Ratus ribu','Juta']
const btn=(action,html,cls='',label='',disabled=false,extra='')=>
  `<button type="button" data-gk="${esc(action)}" class="${cls}" ${label?`aria-label="${esc(label)}"`:''} ${disabled?'disabled':''} ${extra}>${html}</button>`
const toggle=(key,label,on,cls='')=>btn(key,label,cls+(on?' active':''),'',false,'aria-pressed="'+!!on+'"')
const number = (value,action,label,min=0,max=10) =>
  `<div class="gkstep">${btn(action+':-1','−','', 'Kurangkan '+label,value<=min)}<b>${value}</b>${btn(action+':1','+','','Tambah '+label,value>=max)}</div>`
const clockFace=(h,m)=>`<svg role="img" aria-label="Jam analog" viewBox="0 0 240 240" class="gkclock">
  <circle cx="120" cy="120" r="115" fill="#fff" stroke="#5a42cf" stroke-width="9"/>
  ${range(60).map(i=>`<path transform="rotate(${i*6} 120 120)" d="M120 11v${i%5?4:8}" stroke="#473873" stroke-width="${i%5?1:3}"/>`).join('')}
  ${range(12).map(i=>`<text text-anchor="middle" font-size="19" font-weight="900" fill="#172851" x="${120+86*Math.sin(Math.PI*i/6)}" y="${127-86*Math.cos(Math.PI*i/6)}">${i||12}</text>`).join('')}
  <path transform="rotate(${30*h+m/2} 120 120)" d="M120 120V65" stroke-width="10" stroke="#28254a" stroke-linecap="round"/>
  <path transform="rotate(${m*6} 120 120)" d="M120 120V49" stroke-width="6" stroke="#e44855" stroke-linecap="round"/>
  <circle cx="120" cy="120" r="8" fill="#342a6b"/></svg>`
function kuih(n) {
  return range(n).map(i=>`<i class="gkcake" aria-hidden="true"></i>`).join('')
}
function portions(s) {
  return `<div class="gkshare"><div class="gkins">Pilih bekas berisi kuih, kemudian pilih destinasinya.</div>
  ${s.bins.map((n,i)=>btn('bin:'+i,
    `<span>${i?'Pinggan '+i:'Dulang'} · <b>${n}</b></span><span class="gkfood">${kuih(n)}</span>`,
    (i?'plate':'tray')+(s.from===i?' active':''),'',false,`aria-pressed="${s.from===i}" draggable="${n>0}" data-bin="${i}"`)).join('')}</div>`
}
function abacus(s){
 return '<div class="gkflex">'+s.digits.map((digit,i)=>{
   const label=place[s.digits.length-1-i]
   return `<div class="gkcolumn"><strong>${label}</strong><div class="gkbeads">${range(9).map(n=>'<i class="'+(n<digit?'on':'')+'"></i>').join('')}</div>
   ${number(digit,'digit:'+i,label,0,9)}</div>`
 }).join('')+'</div>'
}
function cash(s,r){
 const total=s.cash.reduce((a,b)=>a+b,0)
 const denoms=r.data[0]<100?money.slice(4):money
 return `<div class="gkstack"><div class="gkflex">${denoms.map(n=>btn('money:'+n,n>=100?'RM'+n/100:n+' sen','gkmoney '+(n<100?'coin':'bill'))).join('')}</div>
   <div class="gkdrawer">
   <strong>${rm(total)}</strong> ${denoms.filter(n=>s.cash.includes(n)).map(n=>btn('take:'+n,`${s.cash.filter(m=>m===n).length} × ${n>=100?'RM'+n/100:n+' sen'} &nbsp;−`,'','Keluarkan '+rm(n))).join('')}
   </div><div class="gkins">Pilih wang untuk ditambah. Tekan nilai di dalam dulang untuk mengeluarkannya.</div></div>`
}
function bars(s,r){
 const max=Math.max(6,...r.data[1].map(v=>cap(v,100)))
 return '<div class="gkflex">'+s.bars.map((v,i)=>`<div class="gkcolumn">
   <div class="gkgauge" style="--cells:${max}"><div style="height:${v/max*100}%"></div></div>
   <strong>${esc(r.data[0][i])}</strong>${number(v,'bar:'+i,r.data[0][i],0,max)}</div>`).join('')+'</div>'
}
function circuit(s,r) {
 const lit=s.closed && s.material===0
 return `<div class="gkstack"><svg viewBox="0 0 470 195" class="gkcircuit" role="img" aria-label="${lit?'Mentol menyala':'Mentol padam'}">
  <g fill="none" stroke="${lit?'#0b9365':'#384369'}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M172 35H45V159H116M220 159H416V35H294"/>
  <path d="M116 159L220 ${s.closed?159:107}"/>
  ${s.material!==null?'<path d="M172 35H294" stroke-width="13" stroke="'+(s.material===0?'#4082ca':'#b86a3a')+'"/>':''}
  <circle cx="116" cy="159" r="6"/><circle cx="220" cy="159" r="6"/>
  <path d="M22 94H68" stroke="#f6f7fc" stroke-width="9"/>
  <path d="M23 89H67M34 100H56" stroke="#33406b"/>
  ${lit?'<circle cx="416" cy="98" r="48" fill="#fff5bd" stroke="none"/>':''}
  <circle cx="416" cy="98" r="28" fill="${lit?'#ffdc48':'white'}"/>
  <path d="m397 79 38 38m-38 0 38-38"/>
  </g>
  <g font-weight="800" font-size="20" text-anchor="middle" fill="#292643"><text x="233" y="18">${s.material===null?'?':esc(r.data[s.material])}</text>
  <text x="166" y="191">Suis ${s.closed?'tertutup':'terbuka'}</text><text x="307" y="95">${lit?'Menyala':'Padam'}</text><text x="17" y="78">+</text><text x="17" y="119">−</text></g>
 </svg><div class="gkflex">${s.layout.map(i=>toggle('mat:'+i,esc(r.data[i]),i===s.material)).join('')}${btn('switch',s.closed?'Buka suis':'Tutup suis','accent')}</div></div>`
}
function shadow(s,r){
 const dist=Math.max(10,cap(r.data[0],50)),x=40+dist*7,h=6*120/dist
 return `<div class="gkstack"><svg class="gkshadow" viewBox="0 0 520 200" role="img" aria-label="Lampu, objek dan skrin">
 <path d="M40 88 460 5V171Z" fill="#fff2a8"/>
 <path d="M${x} 82 460 ${88-h}V${88+h}L${x} 94Z" fill="#525877"/>
 <path d="M40 88 460 ${88-h}M40 88 460 ${88+h}" stroke="#f5a641" stroke-dasharray="6 4" stroke-width="2"/>
 <circle cx="40" cy="88" r="17" fill="#ffca38"/>
 <path d="M460 3V173" stroke="#353965" stroke-width="5"/>
 <path d="M${x} 82V94" stroke-width="9" stroke="#4936c0"/>
 <path d="M40 172H460M40 167V177M${x} 167V177" stroke="#42396a" stroke-width="3"/>
 <g fill="#292643" text-anchor="middle" font-size="18" font-weight="900"><text x="${x}" y="67">2 cm</text>
 <text x="${40+dist*3.5}" y="158">${dist} cm</text><text x="250" y="195">60 cm</text><text x="483" y="94">?</text></g>
 </svg><div class="gkflex">Tinggi bayang ${number(s.height,'height','tinggi',0,20)} cm</div></div>`
}
export function startBoard(r) {
 const s={pick:null,steps:[],material:null,closed:false,cash:[],h:12,m:0,height:0,from:null,paths:[],colour:0,notes:[]}
 const [a,b]=r.data||[]
 switch(r.engine){
   case 'share':s.bins=[cap(a,99),...Array(cap(b,10)).fill(0)];s.from=0;break
   case 'chart':s.bars=a.map(()=>0);break
   case 'fraction':s.strip=Array(cap(b,40)).fill(false);break
   case 'abacus':s.digits=Array(cap(a,7)).fill(0);break
 }
 s.layout=shuffle(range((r.options||r.order||r.data||[]).length),!!r.order)
 return s
}
export function move(s,r,action) {
 const [op,...args]=action.split(':'),[i,d]=args.map(Number)
 switch(op){
   case 'bin': {
     const source=s.from
     if(source===null||source===i){
       s.from=s.bins[i]&&(source!==i||!i)?i:null
     }else if(s.bins[source]>0&&i>=0&&i<s.bins.length){
       --s.bins[source];++s.bins[i]
       s.from=source===0&&s.bins[0]?0:null
     }
     break
   }
   case 'digit':s.digits[i]=cap(s.digits[i]+d,9);break
   case 'bar':s.bars[i]=cap(s.bars[i]+d,Math.max(6,...r.data[1]));break
   case 'money':if(s.cash.length<200)s.cash.push(i);break
   case 'take':if(s.cash.includes(i))s.cash.splice(s.cash.indexOf(i),1);break
   case 'hour':s.h=(s.h-1+i+12)%12+1;break
   case 'minutes':s.m=(s.m+5*i+60)%60;break
   case 'fraction':s.strip[i]=!s.strip[i];break
   case 'height':s.height=cap(s.height+i,20);break
   case 'mat':s.material=i;break
   case 'switch':s.closed=!s.closed;break
   case 'pick':s.pick=i;break
   case 'step':if(!s.steps.includes(i))s.steps.push(i);break
   case 'unstep':s.steps.splice(i,1);break
 }
}
export function grade(s,r) {
 if(r.open)return null
 switch(r.engine){
   case 'abacus':return Number(s.digits.join(''))===Number(r.a)
   case 'chart':return s.bars.every((v,i)=>v===r.data[1][i])
   case 'clock':return s.h===r.data[0]&&s.m===r.data[1]
   case 'cash':return s.cash.reduce((a,b)=>a+b,0)===r.data[0]
   case 'fraction':return s.strip.filter(Boolean).length===r.data[0]
   case 'share':return s.bins[0]===0&&s.bins.slice(1).every(v=>v===r.data[0]/r.data[1])
   case 'circuit':return s.closed&&s.material===0
   case 'shadow':return s.height===Number(r.a)
 }
 if(r.order)return s.steps.length===r.order.length&&s.steps.every((v,i)=>r.order[v]===r.order[i])
 return !!r.options && s.pick!==null && r.options[s.pick]===r.a
}
const palette=['#282448','#7064cc','#e64353','#e8aa0d','#017e65','#2668d4','#ffffff']
const scale=['Do','Re','Mi','Fa','Sol','La','Si','Do²','○']
function sketch(s){
 return `<div class="gkstack">
   <div class="gkflex">${palette.map((c,i)=>toggle('colour:'+i,`<i style="background:${c}"></i><span>${['Hitam','Ungu','Merah','Kuning','Hijau','Biru','Pemadam'][i]}</span>`,s.colour===i,'paint')).join('')}
    ${toggle('mirror','Cermin',s.mirror)}</div>
   <svg viewBox="0 0 720 180" tabindex="0" class="gkpaper" role="application" aria-label="Kanvas. Anak panah untuk bergerak. Bar ruang untuk angkat atau turunkan pena.">
    ${s.mirror?'<path stroke="#dab9f2" stroke-dasharray="6 4" d="M360 0v180"/>':''}
    <g class="lines" stroke-linejoin="round" stroke-linecap="round" fill="none"></g>
    <circle class="cursor" cx="360" cy="90" r="6" stroke="#363168" fill="none" visibility="hidden"/>
   </svg>
   <div class="gkins">Lukis di sini atau pada kertas. Papan kekunci: anak panah + bar ruang.</div></div>`
}
function piano(s){
 return `<div class="gkstack">
   <div class="gkflex">${scale.map((note,i)=>btn('note:'+i,note,'note')).join('')}</div>
   <div class="gkgroup">${s.notes.map((v,i)=>'<span data-pulse="'+i+'">'+scale[v]+'</span>').join('')||'Pilih not atau rehat (○) untuk membina lagu.'}</div>
   <div class="gkflex">${toggle('speed',s.fast?'Laju':'Perlahan',s.fast)}${btn('listen','Mainkan','primary','',!s.notes.length)}</div></div>`
}
function board(s,r,pack){
 if(r.open&&pack.subject==='Pendidikan Seni Visual')return sketch(s)
 if(r.open&&pack.subject==='Pendidikan Muzik')return piano(s)
 switch(r.engine){
   case 'share':return portions(s)
   case 'abacus':return abacus(s)
   case 'chart':return bars(s,r)
   case 'circuit':return circuit(s,r)
   case 'cash':return cash(s,r)
   case 'shadow':return shadow(s,r)
   case 'clock':return `<div class="gkflex">${clockFace(s.h,s.m)}
     <div class="gkstack"><strong>Jam</strong><div class="gkstep">${btn('hour:-1','−','','Kurangkan jam')}<b>${s.h}</b>${btn('hour:1','+','','Tambah jam')}</div>
     <strong>Minit</strong><div class="gkstep">${btn('minutes:-1','−','','Tolak lima minit')}<b>${String(s.m).padStart(2,'0')}</b>${btn('minutes:1','+','','Tambah lima minit')}</div></div></div>`
   case 'fraction':return `<div class="gkstack"><div class="gkins">Pilih petak untuk mewarna.</div><div class="gkstrip">${s.strip.map((v,i)=>toggle('fraction:'+i,v?'✓':'·',v)).join('')}</div>
     <b class="gkbig">${s.strip.filter(Boolean).length} / ${s.strip.length}</b></div>`
 }
 if(r.open)return '<div class="gkstack"><div class="gkbig">Fikir · Bincang · Kongsi</div><div>Terangkan jawapan kepada kelas. Cikgu akan menilai.</div></div>'
 if(r.order)return `<div class="gkstack"><div class="gkgroup" dir="auto">${s.steps.map((i,j)=>btn('unstep:'+j,esc(r.order[i])+' ×','active','Buang '+r.order[i])).join('')||'Pilih mengikut urutan'}</div>
   <div class="gkflex" dir="auto">${s.layout.map(i=>btn('step:'+i,'<bdi>'+esc(r.order[i])+'</bdi>','','',s.steps.includes(i))).join('')}</div></div>`
 return `<div class="gkopts">${s.layout.map((v,i)=>toggle('pick:'+v,'<span>'+esc(choiceLabels[i]||i+1)+'</span><bdi>'+esc(r.options?.[v])+'</bdi>',v===s.pick,'ans')).join('')}</div>`
}
export function play(root,pack,onExit=()=>{},onComplete=()=>{},options={}) {
 const rounds=[...pack.rounds]
 let current=0,attempts=0,finished=false,muted=false,overlay='',feedback='',tone='',won=false,revealed=false
 let state=startBoard(rounds[0]),undo=[],pupil=0,size=30,audio,dragFrom=null
 let mode=['team','class'].includes(options.mode)?options.mode:'solo',teams=Math.max(2,cap(options.teams||2,6))
 let turn=0,scores=Array(6).fill(0),solo=0,limit=0,remaining=0,disposed=false,startingFocus=document.activeElement
 const stage=document.createElement('div')
 stage.className='gkstage'
 root.replaceChildren(stage)
 const score=()=>mode==='team'?scores[turn]:solo
 const remember=()=>{
   if(undo.length>=100)undo.shift()
   undo.push(structuredClone(state))
 }
 let player=null
 function stopNotes(){
  clearInterval(player);player=null
 }
 function note(key){
   if(muted||key===8)return
   try{
    audio ||= new AudioContext()
    const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime
    osc.frequency.value=[261.63,293.66,329.63,349.23,392,440,493.88,523.25][key]
    gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.14,t+.01)
    gain.gain.exponentialRampToValueAtTime(.001,t+.31)
    osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.32)
   }catch{}
 }
 function perform(){
   stopNotes()
   let n=0
   const beat=()=>{
     stage.querySelectorAll('[data-pulse]').forEach(el=>el.classList.toggle('playing',+el.dataset.pulse===n))
     if(n===state.notes.length){stopNotes();return}
     note(state.notes[n++])
   }
   beat();player=setInterval(beat,state.fast?335:620)
 }
 function initPaper(){
   const paper=stage.querySelector('.gkpaper')
   if(!paper||won)return
   const lines=paper.querySelector('.lines'),cursor=paper.querySelector('.cursor')
   function plot(line){
     const path=document.createElementNS('http://www.w3.org/2000/svg','path')
     lines.appendChild(path)
     path.setAttribute('stroke',palette[line.ink]);path.setAttribute('stroke-width',line.ink===6?20:5)
     let twin
     if(line.mirror){
       twin=path.cloneNode()
       twin.setAttribute('transform','translate(720 0)scale(-1 1)');lines.appendChild(twin)
     }
     return ()=>{
       const d='M'+line.points.join('L')+'l0.01 0'
       path.setAttribute('d',d);twin?.setAttribute('d',d)
     }
   }
   state.paths.forEach(line=>plot(line)())
   let drawing=null,x=360,y=90
   const down=()=>{
     remember()
     const line={ink:state.colour,mirror:state.mirror,points:[[x,y]]}
     const update=plot(line)
     state.paths.push(line)
     drawing=()=>{line.points.push([x,y]);update()}
     update()
     stage.querySelector('[data-gk=undo]').disabled=false
   }
   function point(e){
     const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(paper.getScreenCTM().inverse())
     x=cap(p.x,720);y=cap(p.y,180)
   }
   paper.onpointerdown=e=>{
     if(!e.isPrimary)return
     paper.setPointerCapture(e.pointerId);cursor.setAttribute('visibility','hidden');point(e);down()
   }
   paper.onpointermove=e=>{if(drawing&&paper.hasPointerCapture(e.pointerId)){point(e);drawing()}}
   paper.onpointerup=paper.onpointercancel=()=>drawing=null
   paper.onblur=()=>{drawing=null;cursor.setAttribute('visibility','hidden')}
   paper.onkeydown=e=>{
     if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return
     e.preventDefault()
     if(e.key===' '){if(!e.repeat){if(drawing)drawing=null;else down()}}
     else {
       x=cap(x+8*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),720)
       y=cap(y+8*((e.key==='ArrowDown')-(e.key==='ArrowUp')),180)
       drawing?.()
     }
     cursor.setAttribute('cx',x);cursor.setAttribute('cy',y)
     cursor.setAttribute('visibility','visible');cursor.setAttribute('fill',drawing?palette[state.colour]:'none')
   }
 }
 function adjust(delta){
   if(mode==='team') scores[turn]=Math.max(0,scores[turn]+delta)
   else solo=Math.max(0,solo+delta)
 }
 function chime(){
  if(muted)return
  try{
   audio ||= new AudioContext()
   for(let i=0;i<2;i++){
     const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+i*.11
     osc.frequency.value=i?784:587.33
     gain.gain.setValueAtTime(.055,t)
     gain.gain.exponentialRampToValueAtTime(.001,t+.27)
     osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.28)
   }
  }catch{}
 }
 function top(){
   return `<div class="gktop" style="--done:${100*(current+1)/rounds.length}%">
    ${btn('exit','‹ Keluar','lite')}<strong class="gkname">${esc(pack.title)}</strong>
    <span class="gkprogress">${current+1} / ${rounds.length}</span>
    ${limit?'<span class="gktime">'+remaining+'s</span>':''}
    ${btn('pause','Ⅱ','lite','Jeda')}${btn('full',document.fullscreenElement?'↙':'⛶','lite','Skrin penuh')}
    ${btn('menu','☰ Cikgu','primary')}</div>
    <div class="gkbanner">${mode==='team'?scores.slice(0,teams).map((v,i)=>`<span class="${turn===i?'current':''}" style="--team:${colors[i]}">${i===turn?'▶ ':''}${teamNames[i]} · ${v}</span>`).join(''):`<span class="current">${mode==='solo'?'Individu':'Satu kelas'} · ★ ${score()}</span>`}
    ${pupil?'<span class="current">Murid '+pupil+'</span>':''}</div>`
 }
 function menu(){
   if(overlay==='pause'||overlay==='timeout')return `<div class="gkcard"><h2>${overlay==='pause'?'Jeda':'Masa tamat'}</h2>${btn('resume','Sambung','primary')} ${btn('next','Langkau')} ${btn('exit','Keluar')}</div>`
   if(overlay==='hint'||overlay==='answer'){
     const r=rounds[current],answer=overlay==='answer'
     return `<div class="gkcard"><h2>${answer?(r.open?'Panduan penilaian':'Jawapan'):'Petunjuk'}</h2><p dir="auto">${esc(answer?r.a:r.hint||pack.hint)}</p>
      ${answer&&r.why?'<p dir="auto">'+esc(r.why)+'</p>':''}${btn('resume','Kembali','primary')} ${answer?btn('next','Seterusnya'):''}</div>`
   }
   return `<div class="gkcard">
    <div class="gkflex"><h2>Tetapan guru</h2>${btn('resume','Tutup ×','primary')}</div>
    <p>Skrin dikongsi dengan murid. Menukar mod akan menetapkan semula skor.</p>
    <div class="gkflex">${['Individu','Satu kelas','Kumpulan'].map((name,i)=>toggle('mode:'+i,name,mode===['solo','class','team'][i])).join('')}</div>
    ${mode==='team'?'<div class="gkflex">Kumpulan '+number(teams,'teams','kumpulan',2,6)+btn('turn','Tukar giliran')+'</div>':''}
    <div class="gkflex">Skor ${number(score(),'score','skor',0,Infinity)} ${btn('zero','Kosongkan skor')}</div>
    <div class="gkflex">Murid ${number(size,'size','murid',1,60)}${btn('random','Pilih murid')}${pupil?btn('hide','Padam pilihan'):''}</div>
    <div class="gkflex">Masa ${[0,30,60,120].map(n=>toggle('time:'+n,n?n+'s':'Bebas',limit===n)).join('')} ${btn('mute',muted?'Bunyikan':'Senyap')}</div>
    <div class="gkflex">${btn('shuffle','Susun semula pilihan')}${btn('next','Langkau')}${btn('again','Mula semula')}</div>
    ${won?'':btn('reveal','Papar '+(rounds[current].open?'panduan penilaian':'jawapan')+' pada skrin','accent')}</div>`
 }
 function render(want=''){
   if(disposed)return
   stopNotes()
   const r=rounds[current]
   if(finished){
     stage.innerHTML=`<div class="gkcenter"><div class="gkcard"><span class="gkbig">★</span><h2>Sesi selesai!</h2><p>${rounds.length} soalan · ${esc(pack.title)}</p>${mode==='team'&&Math.max(...scores.slice(0,teams))>0?'<h2>Juara · '+teamNames.slice(0,teams).filter((_,i)=>scores[i]===Math.max(...scores.slice(0,teams))).join(' & ')+'</h2>':''}
     <p>${mode==='team'?scores.slice(0,teams).map((s,i)=>teamNames[i]+' · '+s).join(' &nbsp; '):'Skor · '+solo}</p>
     <strong>Soalan penutup</strong><p dir="auto">${esc(pack.exit?.q)}</p>
     ${btn('again','Main lagi','primary')} ${btn('exit','Keluar')}</div></div>`
   }else if(overlay)stage.innerHTML='<div class="gkcenter">'+menu()+'</div>'
   else stage.innerHTML=`${top()}<div class="gklesson"><h1 dir="auto">${esc(r.q)}</h1>
    <div class="gkboard ${won?'locked':''}" ${won?'inert':''}>${board(state,r,pack)}</div>
    <div class="gkresponse ${tone}" role="status" aria-live="polite" dir="auto">${esc(feedback)}</div></div>
    <div class="gkfoot">${won?btn('next',current===rounds.length-1?'Tamatkan sesi →':'Seterusnya →','primary'):btn('reset','↻ Semula','lite')+btn('undo','↶ Undur','lite','',!undo.length)+btn('hint','Petunjuk','lite')+
    (r.open?btn('reveal','Lihat panduan penilaian')+btn('award','Terima jawapan','primary'):btn('check','Semak ✓','primary'))}</div>`
   initPaper()
   if(want){
    const el=[...stage.querySelectorAll('button:not([disabled])')].find(b=>b.dataset.gk===want&&!b.closest('[inert]'))
    ;(el||stage.querySelector('button.primary:not([disabled])'))?.focus({preventScroll:true})
   }
 }
 function initBoard(){
   undo=[];state=startBoard(rounds[current]);attempts=0;revealed=false;feedback='';tone='';won=false;remaining=limit;overlay=''
 }
 function run(action) {
   const [op,n]=action.split(':'),v=+n,r=rounds[current]
   let focus=action
   switch(op){
    case 'exit':cleanup();onExit();return
    case 'full':
      if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{})
      else if(stage.requestFullscreen)stage.requestFullscreen().catch(()=>{feedback='Gunakan F11 untuk skrin penuh.';render()})
      else {feedback='Gunakan mod skrin penuh pelayar.';render()}
      return
    case 'menu':case 'pause':case 'hint':overlay=op;focus='resume';break
    case 'resume':if(overlay==='timeout')remaining=limit;overlay='';focus='';break
    case 'mode':{
      const m=['solo','class','team'][v]
      if(mode!==m){mode=m;turn=0;scores.fill(0);solo=0}
      break
    }
    case 'turn':turn=(turn+1)%teams;break
    case 'teams':teams=Math.max(2,cap(teams+v,6));turn%=teams;break
    case 'zero':scores.fill(0);solo=0;break
    case 'score':adjust(v);break
    case 'size':size=Math.max(1,cap(size+v,60));if(pupil>size)pupil=0;break
    case 'random':pupil=1+Math.floor(Math.random()*size);overlay='';break
    case 'hide':pupil=0;break
    case 'time':limit=remaining=v;break
    case 'mute':muted=!muted;break
    case 'again':current=turn=pupil=solo=0;scores.fill(0);finished=false;initBoard();focus='';break
    case 'reset':{
      const wasRevealed=revealed
      initBoard();revealed=wasRevealed;break
    }
    case 'shuffle':state.layout=shuffle(state.layout);overlay='';break
    case 'reveal':overlay='answer';revealed=true;focus='resume';break
    case 'next':
      if(current===rounds.length-1){
        if(finished)return
        finished=true;onComplete()
      }else{
        current++;if(mode==='team')turn=(turn+1)%teams
        pupil=0;initBoard()
      }
      focus='';break
    case 'check':case 'award':
      if(won)break
      if(grade(state,r)||op==='award'&&r.open){
        won=true;tone='good'
        if(!revealed||r.open)adjust(1)
        feedback='✓ Syabas! '+(r.open?'Cikgu telah menerima jawapan.':r.a+(r.why?' • '+r.why:''))
        chime();focus='next'
      }else{
        attempts++;tone='try'
        feedback=r.engine==='share'&&!state.bins[0]?'Semua kuih sudah habis. Adakah setiap pinggan sama banyak?':
          attempts>1?'Cuba lagi. '+(r.hint||pack.hint):'Belum tepat. Semak sekali lagi atau pilih Petunjuk.'
      }
      break
    case 'undo':
      if(undo.length)state=undo.pop()
      feedback='';tone='';break
    case 'colour':state.colour=v;break
    case 'mirror':state.mirror=!state.mirror;break
    case 'speed':state.fast=!state.fast;break
    case 'listen':perform();return
    case 'note':remember();state.notes.push(v);if(state.notes.length>16)state.notes.shift();note(v);break
    default:
      if(won)return
      remember()
      if(dragFrom!==null&&op==='bin')state.from=dragFrom
      move(state,r,action)
      feedback='';tone=''
      if(op==='step'&&state.steps.length===state.layout.length)focus='check'
      break
   }
   render(focus)
 }
 stage.onclick=e=>{
   const b=e.target.closest('[data-gk]')
   if(b&&!b.disabled)run(b.dataset.gk)
 }
 stage.ondragstart=e=>{
   const b=e.target.closest('[data-bin]')
   if(!b||!state.bins[+b.dataset.bin])return
   dragFrom=+b.dataset.bin
   e.dataTransfer.setData('text/plain','kuih')
 }
 stage.ondragover=e=>{if(dragFrom!==null)e.preventDefault()}
 stage.ondrop=e=>{
   const b=e.target.closest('[data-bin]')
   if(dragFrom!==null&&b&&+b.dataset.bin!==dragFrom){e.preventDefault();run(b.dataset.gk)}
   dragFrom=null
 }
 stage.ondragend=()=>{dragFrom=null}
 function keys(e){
   if(e.defaultPrevented||e.shiftKey||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
   if(e.key==='Escape'&&overlay){e.preventDefault();run('resume');return}
   if(overlay||finished)return
   if(!won&&rounds[current].options&&/^[1-9]$/.test(e.key)&&state.layout[e.key-1]!=null){
     e.preventDefault();run('pick:'+state.layout[e.key-1])
   }
 }
 const tick=setInterval(()=>{
   if(!limit||overlay||won||finished||disposed)return
   --remaining
   const clock=stage.querySelector('.gktime')
   if(clock)clock.textContent=remaining+'s'
   if(remaining<=0){overlay='timeout';render('resume')}
 },1000)
 function fsChange(){
   const b=stage.querySelector('[data-gk="full"]')
   if(b)b.textContent=document.fullscreenElement?'↙':'⛶'
 }
 function cleanup(){
   if(disposed)return
   disposed=true
   document.removeEventListener('keydown',keys);document.removeEventListener('fullscreenchange',fsChange)
   clearInterval(tick)
   stopNotes()
   if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{})
   audio?.close().catch(()=>{})
   stage.remove()
   if(startingFocus?.isConnected)startingFocus.focus({preventScroll:true})
 }
 document.addEventListener('keydown',keys);document.addEventListener('fullscreenchange',fsChange)
 render()
 return cleanup
}
