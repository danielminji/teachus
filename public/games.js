import {ic,e,link,options} from './ui.js'
import {picture} from './illustrations.js'
const range=n=>Array.from({length:n},(_,i)=>i+1)
function mix(values){
 const a=[...values]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function pairs(source,instruction){
 const rows=source.split(',').map(p=>p.split('/'))
 return rows.map(([word,a])=>({q:word,a,instruction,choices:[a,...mix(rows.map(p=>p[1]).filter(v=>v!==a)).slice(0,3)]}))
}
function number(q,a,instruction){
 return {q,a,instruction,choices:[a,...mix([1,2,3,4,5,10,-1,-2,-3,-4,-5,-10].filter(x=>a+x>=0)).slice(0,3).map(x=>x+a)]}
}
// All ordered triples of six different symbols, with no symbol repeated in a triple.
const symbols=['Star','Heart','Sun','Music','Leaf','Globe']
const symbolNames=['Bintang','Hati','Matahari','Muzik','Daun','Globe']
const memory=symbols.flatMap(a=>symbols.filter(b=>b!==a).flatMap(b=>symbols.filter(c=>c!==a&&c!==b).map(c=>({q:[a,b,c].join('-'),a:[a,b,c],choices:symbols,instruction:'Ingat urutan tiga simbol ini.'}))))
const sorting=range(120).map(i=>{
 const start=i*3-2,step=i%8+1
 const a=[start,start+step,start+step*3,start+step*4]
 if(i%2===0)a.reverse()
 return {q:a.join('-'),a,choices:a,instruction:i%2?'Susun daripada kecil kepada besar.':'Susun daripada besar kepada kecil.'}
})
export const games=[
 ['ingat','Jejak Ingatan','Brain','Ingat dan ulang',memory],
 ['susun','Susun Tangga','ChartColumnBig','Turutan nombor',sorting],
 ['sifir','Liga Sifir','Calculator','Sifir 1 hingga 12',range(12).flatMap(x=>range(12).map(y=>number(x+' × '+y,x*y,'Berapakah hasil darab?')))],
 ['lawan','Lawan Kata','BookA','Bahasa Melayu',pairs('tinggi/rendah,panjang/pendek,besar/kecil,panas/sejuk,berat/ringan,cepat/lambat,luas/sempit,gelap/terang,kasar/halus,kaya/miskin,tajam/tumpul,jauh/dekat,bersih/kotor,rajin/malas,tebal/nipis,awal/lewat,naik/turun,buka/tutup,masuk/keluar,menang/kalah,keras/lembut,basah/kering,kuat/lemah,bising/senyap,mahal/murah,penuh/kosong,dalam/cetek,ketawa/menangis,baru/lama,sihat/sakit,berani/takut,hidup/mati,lurus/bengkok,hadir/tidak hadir,suka/benci,benar/salah','Pilih perkataan yang berlawanan.')],
 ['pola','Detektif Pola','Brain','Pola nombor',range(12).flatMap(d=>range(12).map(n=>number([n,n+d,n+d*2,n+d*3,'?'].join('  ·  '),n+d*4,'Apakah nombor seterusnya?')))],
 ['words','Word Safari','Earth','English · Animals',pairs('cat/kucing,dog/anjing,cow/lembu,goat/kambing,horse/kuda,duck/itik,hen/ayam betina,sheep/biri-biri,elephant/gajah,lion/singa,tiger/harimau,fish/ikan,shark/ikan yu,whale/paus,dolphin/ikan lumba-lumba,snake/ular,rabbit/arnab,monkey/monyet,mouse/tikus,crocodile/buaya,butterfly/rama-rama,bee/lebah,ant/semut,spider/labah-labah,bear/beruang,frog/katak,crab/ketam,owl/burung hantu,eagle/helang,hornbill/burung kenyalang,bat/kelawar,deer/rusa,goose/angsa,camel/unta,squirrel/tupai,snail/siput','What is this animal called in Malay?')],
 ['tambah','Kira Kilat','Plus','Tambah dalam 100',range(10).flatMap(x=>range(20).map(y=>number(x*8+' + '+y,x*8+y,'Berapakah jumlahnya?')))],
 ['tolak','Nombor Hilang','Search','Operasi tolak',range(10).flatMap(x=>range(20).map(y=>number((x*8+y)+' − ? = '+x*8,y,'Cari nombor yang hilang.')))]
]
export function arcade(){
 return `<section class="stack"><div class="pagehead"><span class="kicker">${ic('Trophy')} Cabaran kelas</span><h1 class="title">Permainan kelas</h1><p>Pilih permainan untuk murid atau kumpulan. Tetapkan hadiah dan lihat keputusan selepas pusingan terakhir.</p><div class="row highlights"><span>${ic('Gamepad2')} ${games.length} permainan</span><span>${ic('BookOpen')} ${games.reduce((s,g)=>s+g[4].length,0).toLocaleString('en-MY')} soalan</span><span>${ic('Users')} 1–6 peserta</span></div></div><div class="grid arcade">${games.map(([id,title,ico,topic,qs],i)=>link('game/'+id,`<div class="cover color${i%6}">${picture('',ico,i)}</div><div class="inside"><small>${topic} · ${qs.length} soalan</small><h2>${title}</h2><span class="textlink">Main sekarang ${ic('ArrowRight')}</span></div>`,'pack')).join('')}</div></section>`
}
export function game(main,id){
 const game=games.find(x=>x[0]===id)
 if(!game){location.hash='games';return}
 const [,title,icon,,bank]=game
 let scores,queue,index,choices,answered,prize,unit,selected
 const sequence=id==='ingat'||id==='susun'
 const label=x=>id==='ingat'?ic(x,36)+'<span>'+symbolNames[symbols.indexOf(x)]+'</span>':e(x)
 main.className='arena'
 const button=(key,label,cls='btn')=>`<button type="button" class="${cls}" data-do="${key}">${label}</button>`
 main.innerHTML=`<div class="toolhead noprint">${link('games',ic('ArrowLeft')+' Kembali','btn light')}<h2>${title}</h2>${button('full',ic('Maximize')+'<span>Skrin penuh</span>','btn light')}</div><section class="arenaBody"></section>`
 const panel=main.querySelector('section')
 function setup(){
 panel.innerHTML=`<form class="paper duel"><div>${picture('',icon)}<h1>${title}</h1><p>${bank.length} soalan tersedia</p></div><label>Cara bermain<select name="unit">${options(['Kumpulan','Murid'])}</select></label><div class="two"><label><span id="playerCount">Bilangan peserta</span><select name="teams">${options(range(6),2)}</select></label><label><span id="playerQuestions">Soalan setiap peserta</span><select name="total">${options([1,3,5,6,10,15,20],5)}</select></label></div><label>Hadiah pemenang (pilihan)<input name="prize" maxlength="60" placeholder="Contoh: Pelekat bintang"></label><small>Setiap jawapan betul mendapat 10 mata. Semua peserta menjawab jumlah soalan yang sama. Cetak keputusan sebelum keluar.</small><button class="btn">Mula bermain</button></form>`
 const form=panel.querySelector('form'),f=form.elements
 form.onchange=()=>{
  const n=+f.teams.value
  const unitLabel=f.unit.value.toLowerCase()
  form.querySelector('#playerCount').textContent='Bilangan '+unitLabel
  form.querySelector('#playerQuestions').textContent='Soalan setiap '+unitLabel
  for(const o of f.total.options)o.disabled=n*+o.value>bank.length
  if(n*f.total.value>bank.length)f.total.value=5
  form.querySelector('button').textContent='Mula bermain · '+n*f.total.value+' soalan'
 }
 form.onchange()
 form.onsubmit=ev=>{ev.preventDefault();unit=f.unit.value;prize=f.prize.value.trim();scores=Array(+f.teams.value).fill(0);queue=mix(bank).slice(0,scores.length*f.total.value);index=0;round()}
 }
 function round(){
 answered=false
 const turn=index%scores.length,q=queue[index]
 selected=[]
 choices=mix(q.choices)
 if(sequence&&choices.join('-')===q.q)choices.reverse()
 panel.innerHTML=`<div class="round stack"><div class="row spread"><strong>Soalan ${index+1} / ${queue.length}</strong><b>Giliran ${unit} ${turn+1}</b></div><progress max="${queue.length}" value="${index+1}"></progress><div class="row standings">${scores.map((s,i)=>`<span class="tag ${i===turn?'now':''}">${unit} ${i+1} · ${s}</span>`).join('')}</div><div class="paper challenge"><p>${q.instruction}</p><h1>${sequence?'':e(q.q)}</h1><div class="two">${choices.map((x,i)=>button(i,label(x),'btn light answer')).join('')}</div><div class="feedback row" role="status"></div></div></div>`
 if(sequence){
 const title=panel.querySelector('h1')
 if(id==='ingat'){
 panel.querySelector('.two').hidden=true
 title.innerHTML=q.a.map(x=>ic(x,54)).join(' ')+'<br>'+button('hide','Saya sedia')
 }else title.textContent='—  —  —  —'
 }
 }
 function result(){
 const best=Math.max(...scores),champ=scores.flatMap((s,i)=>s===best? [unit+' '+(i+1)]:[])
 panel.innerHTML=`<div class="paper award stack">${best?'<div class="celebrate" aria-hidden="true">'+range(18).map(i=>'<i style="--n:'+i+';--x:'+(i*37%98)+'%"></i>').join('')+'</div>':''}${picture('stars')}<h2>${best?champ.length>1?'Juara bersama':'Tahniah, juara!':'Teruskan mencuba!'}</h2><h1>${best?champ.join(' & '):'Tiada mata kali ini'}</h1>${best&&prize?`<h2 class="notice">${ic('Trophy')} Hadiah · ${e(prize)}</h2>`:''}<p>${title} · ${queue.length} soalan · ${new Date().toLocaleDateString('ms-MY')}</p>${scores.map((s,i)=>[s,i]).sort((a,b)=>b[0]-a[0]).map(([s,i])=>`<div class="row spread"><b>${unit} ${i+1}</b>${s/10} / ${queue.length/scores.length} betul<strong>${s} mata</strong></div>`).join('')}<div class="row noprint">${button('print',ic('Printer')+' Cetak keputusan')}${button('restart','Main lagi','btn light')}</div></div>`
 }
 main.onclick=ev=>{
 const key=ev.target.closest('[data-do]')?.dataset.do
 if(key===undefined)return
 if(key==='full')return document.fullscreenElement?document.exitFullscreen():main.requestFullscreen?.()
 if(key==='hide'){
 panel.querySelector('h1').textContent='—  —  —'
 panel.querySelector('.challenge p').textContent='Tekan simbol mengikut urutan tadi.'
 panel.querySelector('.two').hidden=false
 return
 }
 if(key==='restart')return setup()
 if(key==='print')return window.print()
 if(key==='next'&&answered)return ++index===queue.length?result():round()
 if(answered||!choices?.[key]&&choices?.[key]!==0)return
 const turn=index%scores.length,a=queue[index].a
 if(sequence){
 if(selected.includes(choices[key]))return
 selected.push(choices[key])
 panel.querySelectorAll('.answer')[+key].disabled=true
 panel.querySelector('h1').innerHTML=selected.map(label).join(' → ')
 if(selected.length<a.length)return
 }
 answered=true
 const hit=sequence?selected.join('-')===queue[index].q:choices[key]===a
 if(hit)scores[turn]+=10
 panel.querySelector('.now').textContent=unit+' '+(turn+1)+' · '+scores[turn]
 panel.querySelectorAll('.answer').forEach((b,i)=>{b.disabled=true;b.classList.add(sequence?(selected.includes(choices[i])?(hit?'correct':'wrong'):'dim'):choices[i]===a?'correct':i===+key?'wrong':'dim')})
 panel.querySelector('.feedback').innerHTML=`<strong class="${hit?'hit':'miss'}">${ic(hit?'CircleCheck':'Lightbulb',22)} ${hit?'Tepat! +10 mata':'Jawapan betul · '+(sequence?a.map(label).join(' → '):e(a))}</strong>${button('next',(index+1===queue.length?'Lihat keputusan':'Seterusnya')+ic('ArrowRight'))}`
 }
 setup()
 return ()=>{main.onclick=null}
}
