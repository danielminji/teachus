import {link,ic,e} from './ui.js'

const items=[
 ['wheel','RefreshCw','Roda giliran','Pilih nombor murid tanpa ulangan.'],
 ['groups','Users','Pembahagi kumpulan','Agihkan nombor secara rawak dan seimbang.'],
 ['score','Trophy','Papan markah','Laraskan mata sehingga enam kumpulan.'],
 ['timer','Timer','Pemasa kelas','Tetapkan masa dan lihat baki pada skrin.'],
 ['board','Pencil','Papan putih','Lakar, undur dan simpan gambar.'],
 ['dice','Dices','Dadu digital','Baling sehingga tiga dadu bersama-sama.'],
 ['flash','BookOpen','Kad imbas','Bina kad sendiri untuk ulang kaji.'],
 ['buzz','Volume2','Buzzer kumpulan','Siapa tekan dahulu? Gunakan kekunci 1 hingga 6.'],
 ['traffic','Flag','Lampu isyarat','Tukar antara dengar, bincang dan mula.'],
 ['stars','Star','Ganjaran bintang','Capai sasaran kelas bersama-sama.'],
 ['break','Sun','Rehat minda','Segarkan tumpuan dengan aktiviti ringkas.'],
 ['think','Lightbulb','Fikir dan kongsi','Bincang soalan terbuka secara berpasangan.']
]
const cols=['#6040d9','#126c60','#ae3858','#2e65be','#92430d','#6545ae']
const arr=n=>Array.from({length:n},(_,i)=>i+1)
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export function tools(){
 return '<section class="stack"><span class="kicker">Satu skrin untuk semua</span><h1 class="title">Alat kelas</h1><p>Terus guna tanpa akaun. Gunakan nombor murid sahaja. Data sesi hilang apabila keluar.</p><div class="grid">'+items.map(([id,ico,title,text],i)=>link('tool/'+id,'<div class="row spread"><span style="border-radius:16px;display:grid;place-items:center;background:'+cols[i%6]+'13;width:58px;height:58px">'+ic(ico,30)+'</span>'+ic('ArrowUpRight')+'</div><strong>'+title+'</strong><small>'+text+'</small>','tile')).join('')+'</div></section>'
}
export function launch(main,id,exit){
 const item=items.find(p=>p[0]===id)
 if(!item){exit();return}
 const $=s=>main.querySelector(s)
 const b=(key,name,light=false)=>'<button type="button" class="btn'+(light?' light':'')+'" data-key="'+key+'">'+name+'</button>'
 const num=(name,label,n,min,max)=>'<label>'+label+'<input style="width:7em" id="'+name+'" type="number" min="'+min+'" max="'+max+'" value="'+n+'"></label>'
 const read=name=>{const el=$('#'+name);return + (el.value=Math.max(+el.min,Math.min(+el.max,Math.round(+el.value||0))))}
 main.className='toolspace'
 main.style.gridTemplateColumns='minmax(0,1fr)'
 main.innerHTML='<div class="row">'+b('exit',ic('ArrowLeft')+' Kembali',true)+'<h2>'+item[2]+'</h2>'+(main.requestFullscreen?b('full',ic('Maximize')+' Skrin penuh',true):'')+'</div><p>'+item[3]+'</p><div class="row" id="controls"></div><div class="stack" id="stage" style="max-width:1120px;width:100%;margin:auto"></div><div id="actions" class="row"></div>'
 const stage=$('#stage'),controls=$('#controls'),actions=$('#actions')
 let tick,timeout,sound
 const end=()=>{if(document.fullscreenElement===main)document.exitFullscreen().catch(()=>{})}
 const commands={exit(){end();exit()},full(){if(document.fullscreenElement)end();else main.requestFullscreen().catch(()=>{})}}
 function ring(){
  if(!window.AudioContext)return
  sound??=new AudioContext()
  sound.resume().catch(()=>{})
  const tone=sound.createOscillator(),gain=sound.createGain()
  tone.frequency.value=640
  gain.gain.setValueAtTime(.15,sound.currentTime)
  gain.gain.exponentialRampToValueAtTime(.001,sound.currentTime+.35)
  tone.connect(gain).connect(sound.destination);tone.start();tone.stop(sound.currentTime+.36)
 }
 main.onclick=ev=>commands[ev.target.closest('button')?.dataset.key]?.()
 const key=ev=>{if(id==='buzz'&&!ev.repeat&&!ev.ctrlKey&&!ev.altKey&&ev.target.tagName!=='INPUT'&&/^[1-6]$/.test(ev.key))commands[ev.key]?.()}
 document.addEventListener('keydown',key)
 if(id==='wheel'){
  controls.innerHTML=num('count','Bilangan murid',30,1,60)+b('reset','Tetap semula',true)
  actions.innerHTML=b('spin','Putar roda')
  let bag=[],angle=0
  commands.reset=()=>{
   clearTimeout(timeout)
   const n=read('count');bag=shuffle(arr(n));angle=0
   const size=Math.min(13,365/n)
   stage.innerHTML='<div class="row"><div style="position:relative;width:min(72vw,47vh);aspect-ratio:1"><svg style="width:100%;border:7px solid white;border-radius:100%;background:conic-gradient(from '+(-180/n)+'deg,'+arr(n).map(i=>cols[(i-1)%6]+' '+(i-1)*100/n+'% '+i*100/n+'%').join(',')+');box-shadow:0 8px 0 #35206829" viewBox="-100 -100 200 200">'+arr(n).map(i=>'<text text-anchor="middle" font-size="'+size+'" font-weight="900" fill="white" transform="rotate('+(i-1)*360/n+')" y="-81">'+i+'</text>').join('')+'<circle r="18" fill="white"/><circle r="9" fill="#ffba38"/></svg><b style="position:absolute;left:50%;transform:translateX(-50%);top:-28px;font-size:44px;color:#ffba38;text-shadow:0 2px 2px #302155">▼</b></div><div class="paper"><output>?</output><p id="left">Sedia</p></div></div>'
   actions.firstChild.disabled=false
  }
  commands.spin=()=>{
   if(!bag.length)commands.reset()
   const winner=bag.pop(),n=read('count')
   const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:1450
   const wheel=stage.querySelector('svg')
   actions.firstChild.disabled=true
   angle=360*(Math.ceil(angle/360)+4)-(winner-1)*360/n
   wheel.style.transition='transform '+ms+'ms cubic-bezier(.12,.62,.19,1)'
   wheel.style.transform='rotate('+angle+'deg)'
   $('output').textContent='…'
   timeout=setTimeout(()=>{
    $('output').textContent=winner
    $('#left').textContent=bag.length?'Baki '+bag.length+' murid':'Semua telah dipilih'
    actions.firstChild.disabled=false
   },ms)
  }
  controls.onchange=commands.reset;commands.reset()
 }else if(['groups','score','buzz'].includes(id)){
  const group=id==='groups',buzz=id==='buzz'
  controls.innerHTML=(group?num('count','Murid',30,2,60):'')+num('teams','Kumpulan',4,2,6)+b('reset',group?'Kocok semula':buzz?'Pusingan baharu':'Kosongkan markah',true)
  let scores=[],locked=false
  commands.reset=()=>{
   const n=group?read('count'):6,k=Math.min(n,read('teams'))
   $('#teams').value=k
   scores=Array(k).fill(0);locked=false
   const bag=shuffle(arr(n))
   stage.innerHTML='<div style="display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,265px),1fr))">'+arr(k).map(i=>{
    const header='<h3>Kumpulan '+i+'</h3>'
    if(buzz){
     commands[i]=()=>{if(!locked&&i<=scores.length){locked=true;$('output').textContent='Kumpulan '+i+' dahulu!';ring()}}
     return '<button data-key="'+i+'" style="padding:34px;border-radius:24px;font-size:72px;background:'+cols[i-1]+';color:white">'+header+i+'</button>'
    }
    for(const step of [1,-1])commands[i+'s'+step]=()=>{$('#value'+i).textContent=scores[i-1]=Math.max(0,scores[i-1]+step)}
    return '<div class="paper" style="border-top:9px solid '+cols[i-1]+'">'+header+(group?'<strong>'+bag.filter((x,j)=>j%k===i-1).join(' · ')+'</strong>':'<output id="value'+i+'">0</output><div class="row">'+b(i+'s-1','−1',true)+b(i+'s1','+1')+'</div>')+'</div>'
   }).join('')+'</div>'+(buzz?'<output>Sedia!</output>':'')
  }
  commands.reset();controls.onchange=commands.reset
 }else if(id==='timer'){
  controls.innerHTML=num('minutes','Minit',3,0,90)+num('seconds','Saat',0,0,59)
  stage.innerHTML='<output style="font-size:clamp(64px,15vw,200px);font-variant-numeric:tabular-nums"></output><progress style="width:100%;height:30px;accent-color:#6040d9"></progress>'
  actions.innerHTML=b('toggle','Mula')+b('reset','Tetap semula',true)
  let left,until
  function draw(){
   const sec=Math.ceil(left/1000)
   $('output').textContent=sec?Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0'):'Masa tamat!'
   $('progress').value=left
  }
  function stop(label){clearInterval(tick);tick=null;actions.firstChild.textContent=label}
  commands.reset=()=>{stop('Mula');left=(60*read('minutes')+read('seconds'))*1000;$('progress').max=left||1;draw()}
  commands.toggle=()=>{
   if(tick)return stop('Sambung')
   if(!left)commands.reset()
   if(!left)return
   until=Date.now()+left;actions.firstChild.textContent='Jeda'
   tick=setInterval(()=>{left=Math.max(0,until-Date.now());draw();if(!left)stop('Mula semula')},100)
  }
  controls.onchange=commands.reset;commands.reset()
 }else if(id==='board'){
  stage.innerHTML='<canvas aria-label="Papan lakaran" width="1440" height="780"></canvas>'
  const canvas=$('canvas'),c=canvas.getContext('2d')
  let ink='#232052',paths=[],drag=null
  function draw(){
   c.fillStyle='white';c.fillRect(0,0,1440,780);c.lineCap=c.lineJoin='round'
   for(const path of paths){c.strokeStyle=path.ink;c.lineWidth=path.ink==='white'?35:6;c.beginPath();for(const p of path.points)c.lineTo(...p);c.stroke()}
  }
  function mark(ev){
   if(drag!==ev.pointerId)return
   const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)*1440/r.width,y=(ev.clientY-r.top)*780/r.height
   paths.at(-1).points.push([x,y],[x+.1,y]);draw()
  }
  canvas.onpointerdown=ev=>{if(drag!==null)return;canvas.setPointerCapture(ev.pointerId);drag=ev.pointerId;paths.push({ink,points:[]});mark(ev)}
  canvas.onpointermove=mark;canvas.onlostpointercapture=()=>drag=null
  commands.undo=()=>{drag=null;paths.pop();draw()}
  commands.clear=()=>{drag=null;paths=[];draw()}
  commands.png=()=>{const a=document.createElement('a');a.href=canvas.toDataURL();a.download='lakaran.png';a.click()}
  controls.innerHTML=['Biru tua','Hijau','Merah','Biru','Pemadam'].map((name,i)=>{
   commands[i]=()=>{ink=['#232052',cols[1],cols[2],cols[3],'white'][i];[...controls.children].forEach((x,j)=>x.classList.toggle('light',i!==j))}
   return b(i,name,i!==0)
  }).join('')+b('undo','Undur',true)+b('clear','Kosongkan',true)+b('png','Simpan PNG',true)
  draw()
 }else if(id==='flash'){
  stage.innerHTML='<output class="paper" style="font-size:clamp(26px,5vw,70px)"></output><b id="position"></b>'
  controls.innerHTML='<label style="width:100%">Satu kad setiap baris · soalan | jawapan<textarea maxlength="3000">5 × 6 | 30\nIbu negeri Perak | Ipoh\nAntonim tinggi | rendah</textarea></label>'+b('create','Paparkan kad')
  let cards=[],i=0,back=false
  function show(){$('output').textContent=cards[i][+back];$('#position').textContent=(back?'Jawapan':'Soalan')+' · '+(i+1)+' / '+cards.length}
  commands.create=()=>{
   cards=$('textarea').value.split('\n').map(line=>line.split('|').map(s=>s.trim())).filter(a=>a[0]&&a[1])
   if(!cards.length){$('output').textContent='Masukkan soalan | jawapan.';return}
   i=0;back=false;controls.style.display='none';actions.innerHTML=b('flip','Balik kad')+b('next','Seterusnya',true)+b('edit','Sunting',true);show()
  }
  commands.flip=()=>{back=!back;show()};commands.next=()=>{i=(i+1)%cards.length;back=false;show()}
  commands.edit=()=>{controls.style.display='';actions.innerHTML='';$('output').textContent='';$('#position').textContent=''}
 }else if(id==='traffic'){
  stage.innerHTML='<output class="paper" style="padding:10vh 1vw;color:white"></output>'
  actions.innerHTML=['Berhenti & dengar','Bincang perlahan','Mula aktiviti'].map((name,i)=>{
   commands[i]=()=>{$('output').textContent=name;$('output').style.background=['#ba254b','#945408','#0b7055'][i]}
   return b(i,name,true)
  }).join('')
  commands[0]()
 }else if(id==='stars'){
  controls.innerHTML=num('goal','Sasaran kelas',10,1,30)
  let n=0
  stage.innerHTML='<output></output><h2 id="total"></h2>'
  const show=()=>{let g=read('goal');n=Math.max(0,Math.min(n,g));$('output').innerHTML='<span style="color:#ffb51c;letter-spacing:6px;text-shadow:0 2px #824212;word-break:break-all">'+'★'.repeat(n)+'</span><span style="word-break:break-all;color:#766e91">'+'☆'.repeat(g-n)+'</span>';$('#total').textContent=n===g?'Tahniah, sasaran dicapai!':n+' / '+g}
  actions.innerHTML=b('minus','−1',true)+b('plus','+1 bintang')+b('clear','Mula semula',true)
  commands.plus=()=>{n++;show()};commands.minus=()=>{n--;show()};commands.clear=()=>{n=0;show()};controls.onchange=show;show()
 }else if(id==='dice'){
  controls.innerHTML=num('count','Bilangan dadu',2,1,3)
  stage.innerHTML='<output style="font-size:clamp(72px,17vw,210px)"></output><h2 id="total"></h2>'
  actions.innerHTML=b('roll','Baling dadu')
  commands.roll=()=>{const rolls=arr(read('count')).map(()=>Math.floor(Math.random()*6)+1);$('output').textContent=rolls.map(i=>String.fromCodePoint(9855+i)).join(' ');$('#total').textContent=rolls.join(' + ')+' = '+rolls.reduce((a,x)=>a+x,0)}
  controls.onchange=commands.roll;commands.roll()
 }else{
  const prompts=id==='think'?['Apakah satu contoh lain dalam kehidupan harian?','Bagaimana kamu tahu jawapan itu betul?','Boleh kamu terangkan dengan lukisan?','Apakah yang berubah jika kita menukar satu syarat?','Terangkan idea ini dalam sepuluh perkataan.','Apakah soalan yang ingin kamu tanya rakan?']:['Lukis angka lapan di udara sambil duduk.','Cari tiga benda berbentuk bulat.','Tepuk dua kali dan jeda. Ulang tiga kali.','Sebut empat warna yang kamu nampak.','Tiru gerakan tangan rakan seperti cermin.','Kira turun dari sepuluh dengan suara perlahan.','Namakan dua bunyi yang kamu dengar.']
  let bag=[]
  actions.innerHTML=b('more','Seterusnya')
  commands.more=()=>{if(!bag.length)bag=shuffle([...prompts]);stage.innerHTML='<output class="paper" style="font-size:clamp(2rem,4vw,4rem)">'+e(bag.pop())+'</output>'};commands.more()
 }
 return ()=>{clearInterval(tick);clearTimeout(timeout);document.removeEventListener('keydown',key);sound?.close();main.onclick=null;end()}
}
