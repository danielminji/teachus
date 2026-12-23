import {pending,loading,$,e,ic,link,btn,field,options,toast,modal,money,date,subjects,years,language,artwork} from './ui.js'
import {play} from './player.js'
import {admin} from './admin.js'
import {arcade,game} from './games.js'
import {tools,launch,tiles} from './tools.js'
import {shop,auth,purchase,payment,account,help,policies,editor} from './store.js'
const root=$('#shell'), dialog=$('#modal')
let S,offline=false,dispose,route,id,gen=0,limit=16,filters={},current,english=localStorage.gkLang==='en'
const t=(m,en)=>english?en:m
const logo=link('home','<img src="/logo.svg" alt=""><span>Giliran <b>Kita</b></span>','logo')
const local=(key)=>JSON.parse(localStorage.getItem('gk.'+key)||'null')
const put=(k,v)=>localStorage.setItem('gk.'+k,JSON.stringify(v))
const packs=()=>local('packs')||{}
const accessible=p=>p&&p.saved>Date.now()-7*86400000&&(!p.until||p.until>Date.now())
const fail=err=>{if(dialog.open)dialog.querySelector('[role=alert]').textContent=err.message;else toast(err.message)}
async function api(action,b){
 const res=await fetch('/api/'+action,b===undefined?{cache:'no-store',signal:AbortSignal.timeout(15000)}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
 const out=await res.json()
 if(!res.ok)throw Error(out.error||'Permintaan gagal.')
 return out
}
async function sync(){
 try{S=await api('state');offline=false}
 catch(err){
 if(!(err instanceof TypeError))throw err
 offline=true;S=local('cache')||{user:null,lessons:[],data:{},plans:[],orders:[],announcements:[]}
 S.lessons=S.lessons.filter(p=>accessible(packs()[p.id]))
 return
 }
 if(S.user){
 const mine=local('cache')?.user?.id===S.user.id, saved=mine?packs():{}
 for(const key in saved)if(!S.lessons.some(p=>p.id===key&&p.access&&p.revision===saved[key].revision)||!accessible(saved[key]))delete saved[key]
 put('packs',saved)
 cache()
 if(mine)for(const item of local('queue')||[])api('event',item).catch(()=>{})
 put('queue',[])
 }else clear()
}
function clear(){for(const k of ['cache','packs','queue'])localStorage.removeItem('gk.'+k)}
function cache(){put('cache',{user:{id:S.user.id,name:S.user.name,role:'teacher'},lessons:S.lessons.filter(p=>packs()[p.id]),plans:[],orders:[],data:S.data,announcements:[]})}
async function refresh(){await sync();await render()}
function go(where){if(location.hash==='#'+where)render();else location.hash=where}
function need(){if(S.user)return true;sessionStorage.after=location.hash.slice(1)||'library';go('login');return false}
async function save(changes){
 if(!need())return
 const data={...S.data,...changes}
 if(!offline)await api('save',{data})
 S.data=data;cache()
}
function event(lesson,type){
 if(lesson.startsWith('own-'))return
 if(offline)put('queue',[...(local('queue')||[]),{lesson,type}].slice(-200))
 else api('event',{lesson,type}).catch(()=>{})
}
const all=()=>[...(S.data.custom||[]),...S.lessons]
const get=k=>all().find(p=>p.id===k)
async function full(k){
 if(k.startsWith('own-'))return get(k)
 if(!offline)return api('lesson/'+encodeURIComponent(k))
 const p=packs()[k]
 if(accessible(p))return p
 throw Error('Sambung ke internet untuk memuatkan semula.')
}
function header(){
 const nav=[['home','Utama','Home'],['catalog','Aktiviti','Activities'],['games','Permainan','Games'],['tools','Alat kelas','Class tools'],[S.user?'library':'plans',S.user?'Bahan saya':'Harga',S.user?'My library':'Pricing']]
 if(S.user&&S.user.role!=='teacher')nav.push(['admin','Pentadbiran','Admin'])
 return `<header class="bar"><div class="wrap row spread">${logo}<nav class="nav">${nav.map(([r,m,en])=>link(r,t(m,en),route===r?'active':'')).join('')}${link(S.user?'plans':'login',S.user?t('Harga','Plans'):t('Log masuk','Sign in'),'mobile')}</nav><div class="row">${btn('lang',ic('Globe',16)+' '+(english?'BM':'EN'),'textlink')}${S.user?link('account',ic('CircleUserRound')+' '+t('Akaun','Account'),'btn light'):link('login',t('Log masuk','Sign in'),'textlink')+link('register',t('Daftar percuma','Join free'))}${btn('menu',ic('Menu'),'icon mobile')}</div></div></header>${offline?'<div class="notice">Luar talian · Permainan, alat kelas dan bahan yang disimpan masih tersedia.</div>':''}`
}
function footer(){return `<footer><div class="wrap stack"><div class="row spread">${logo}<div class="row">${link('help','Bantuan','')} ${link('terms','Terma & privasi','')} ${link('plans','Harga','')}${btn('lang',english?'Bahasa Melayu':'English','textlink')}</div></div><small>${t('Giliran Kita · Aktiviti interaktif untuk sekolah rendah Malaysia','Giliran Kita · Interactive activities for Malaysian primary schools')}</small></div></footer>`}
const fav=k=>(S.data.favs||[]).includes(k)
function card(p){
 return `<article class="pack">${link('lesson/'+p.id,artwork(p)+`<span class="tag">Tahun ${p.year}</span><div class="inside"><div class="sub">${e(p.subject)}</div><h3>${e(p.title)}</h3><div class="row spread muted"><span>${ic('Clock',15)} ${p.minutes} min</span>${p.free?'<span style="color:#087352">Percuma</span>':p.access?ic('Play',16):ic('LockKeyhole',16)}</div></div>`,'')}<button class="icon ${fav(p.id)?'liked':''}" aria-label="Kegemaran ${e(p.title)}" aria-pressed="${fav(p.id)}" data-act="fav" data-id="${p.id}">${ic('Heart',17)}</button></article>`
}
const grid=a=>`<div class="grid">${a.length?a.map(card).join(''):`<div class="empty stack paper">${ic('Search',38)}<h2>Tiada aktiviti yang sepadan</h2><p>Cuba kata kunci lain atau ubah pilihan tahun dan mata pelajaran.</p>${btn('reset','Lihat semua aktiviti')}</div>`}</div>`
function home(){
 const ls=S.lessons
 const feature=[get('math-13'),get('science-27'),ls.find(p=>p.free&&p.subject==='Bahasa Melayu'),ls.find(p=>p.free&&p.language==='en')].filter(Boolean)
 const cta=ls.length?'catalog':'games'
 return `<div class="hero"><div class="herocopy"><span class="tag">${ic('GraduationCap',19)} ${t('Sekolah rendah Malaysia · Tahun 1–6','Malaysian primary · Years 1–6')}</span>
 <h1>${t('Murid terlibat,<br><span>kelas lebih ceria!</span>','Their turn to<br><span>bring class alive!</span>')}</h1>
 <p>${t('Pilih aktiviti, paparkan pada skrin dan jemput murid menjawab secara bergilir.','One screen for the whole class. Invite pupils up to play, earn points and celebrate together.')}</p>
 <div class="row">${link(cta,(ls.length?t('Teroka aktiviti','Explore activities'):t('Pilih permainan','Play games'))+ic('ArrowRight'))}${link(ls.length?'games':'tool/wheel',ic('CirclePlay',21)+(ls.length?t('Main sekarang','Play games'):t('Putar roda','Spin wheel')),'btn light')}</div></div><img src="/kiki.png" alt="Rara, burung kenyalang dan buku ajaib" fetchpriority="high"></div>
 <section class="block"><div class="row spread"><h2>${t('Alat kelas pilihan','Classroom favourites')}</h2>${link('tools',t('Semua alat','All tools')+ic('ArrowRight'),'textlink')}</div>${tiles(true)}</section>
 <section class="challengeAd row spread"><div class="row"><img src="/kiki.png" alt="" loading="lazy"><div><span class="kicker">${ic('Medal')} ${t('Cabaran kelas','Class challenge')}</span><h2>${t('Siapa juara hari ini?','Who will win today?')}</h2><p>${t('Pilih hadiah untuk pemenang. Markah dikira secara automatik untuk setiap murid atau kumpulan.','Choose a prize. Scores are added automatically for each player or team.')}</p></div></div>${link('games',ic('Gamepad2')+t('Pilih permainan','Choose a game'))}</section>
 ${ls.length?`<section class="block"><div class="row spread"><h2>${t('Cuba bersama kelas','Try with your class')}</h2>${link('catalog/free',t('Lihat semua','View all')+ic('ArrowRight'),'textlink')}</div>${grid(feature.length?feature:ls.slice(0,4))}</section><section class="block"><h2>${t('Pilih mata pelajaran','Browse by subject')}</h2><div class="chips">${years.map(y=>link('catalog/'+y,'Tahun '+y,'btn light')).join('')}</div><div class="row">${subjects(ls).map(s=>link('catalog/'+encodeURIComponent(s),e(s),'btn soft mini')).join('')}</div></section>`:''}`
}
function catalog(){
 const f=filters,ls=S.lessons
 if(!ls.length)return '<div class="notice">'+(offline?'Tiada bahan luar talian.':'Mulakan dengan permainan percuma ini sementara bahan mengikut mata pelajaran disediakan.')+'</div>'+arcade()
 const select=(k,label,arr)=>`<select aria-label="${label}" name="${k}">${options([['',label],...arr],f[k])}</select>`
 return `<section class="stack"><div class="row spread catalogTitle"><h1 class="title">${t('Teroka aktiviti','Explore activities')}</h1>${link('catalog/free',ic('Sparkles')+' Aktiviti percuma','btn soft')}</div>
 <form id="filters"><div class="searchbox">${ic('Search')}<input type="search" aria-label="Cari aktiviti" placeholder="Cari topik seperti pecahan, wang, kata nama…" name="q" value="${e(f.q)}"></div>
 <div class="filters">${select('year','Tahun',years.map(y=>[y,'Tahun '+y]))}${select('subject','Mata pelajaran',subjects(ls))}${select('free','Akses',[['1','Percuma'],['2','Boleh digunakan']])}<button type="button" class="btn light" data-act="advanced" aria-controls="advanced" aria-expanded="${!!(f.stream||f.curriculum||f.language||f.minutes)}">${ic('SlidersHorizontal',17)} Pilihan lain</button></div><div id="advanced" class="filters" ${f.stream||f.curriculum||f.language||f.minutes?'':'hidden'}>${select('stream','Sekolah',['SK','SJKC','SJKT'])}${select('curriculum','Kurikulum',['KSSR','KP2027'])}${select('language','Bahasa',[...new Set(ls.map(p=>p.language))].map(k=>[k,language[k]||k]))}${select('minutes','Masa',[...new Set(ls.map(p=>p.minutes))].sort((a,b)=>a-b).map(m=>[m,m+' min']))}</div></form>
 <div id="results" class="stack"></div></section>`
}
function search(){
 const f=filters,ls=S.lessons.filter(p=>Object.entries(f).every(([k,v])=>!v||(k==='q'?[p.title,p.objective,p.subject,p.topic].join(' ').toLowerCase().includes(v.toLowerCase().trim()):k==='stream'?p.stream.split(',').includes(v):k==='free'?v==='1'?p.free:p.access:String(p[k])===String(v))))
 $('#results').innerHTML=`<div class="row spread"><b>${ls.length} aktiviti</b>${btn('reset','Kosongkan pilihan','textlink')}</div>${grid(ls.slice(0,limit))}${ls.length>limit?btn('more','Lihat lebih banyak aktiviti'):''}`
}
function library(){
 const d=S.data,tab=id||'favs',lists=d.lists||[],n=Number(tab.slice(1))
 const items=tab==='all'?all().filter(p=>p.access):tab==='offline'?Object.values(packs()).filter(accessible):tab==='own'?d.custom||[]:(tab.startsWith('p')?lists[n]?.ids||[]:d[tab]||[]).map(get).filter(Boolean)
 return `<section class="stack shelf"><div class="pagehead row spread"><div><span class="kicker">${ic('Library')} Koleksi pengajaran</span><h1 class="title">${t('Bahan saya','My library')}</h1></div><div class="row">${link('edit',ic('Plus')+' Bina aktiviti')}${btn('newlist',ic('ListVideo')+' Senarai baharu')}</div></div>
 ${S.announcements.map(a=>`<div class="notice">${e(a.title)} · ${e(a.body)}</div>`).join('')}
 ${!id&&get(d.recent?.[0])?`<div class="continue row spread"><div><small>Aktiviti terakhir</small><h3>${e(get(d.recent[0]).title)}</h3></div>${link('lesson/'+d.recent[0],ic('CirclePlay')+' Buka semula','btn light')}</div>`:''}
 <div class="chips">${[['favs','Kegemaran'],['recent','Terkini'],['offline','Luar talian'],['own','Ciptaan saya'],['all','Semua bahan'],...lists.map((l,i)=>['p'+i,l.name])].map(([k,l])=>link('library/'+k,e(l),tab===k?'btn':'btn light')).join('')}</div>
 ${tab==='offline'?'<p>Bahan disimpan pada peranti ini sehingga tujuh hari atau sehingga lesen tamat. Salinan akan dipadam apabila anda log keluar atau mengosongkan data pelayar.</p>':''}
 ${tab.startsWith('p')?btn('dellist','Padam senarai','btn light',n):''}
 ${items.length?items.map((p,i)=>`<div class="paper row spread lessonRow"><div class="row">${artwork(p)}<div><b>${e(p.title)}</b><p class="muted">${e(p.subject)} · Tahun ${p.year} ${p.saved?'· Disimpan '+date(p.saved):''}</p></div></div><div class="row">${link('lesson/'+p.id,'Butiran','textlink')}${p.access?link('play/'+p.id,ic('Play')+' Main','btn mini'):''}${tab.startsWith('p')?btn('unlist','Buang','btn light mini',p.id):''}${tab==='offline'?btn('remove','Buang salinan','btn light mini',p.id):''}</div></div>`).join(''):`<div class="paper empty stack">${ic('FolderHeart',54)}<h2>${({favs:'Simpan aktiviti kegemaran',own:'Bina soalan untuk kelas anda',recent:'Aktiviti terakhir akan muncul di sini',offline:'Bawa bahan ke kelas tanpa internet'})[tab]||'Belum ada aktiviti'}</h2><p>${tab==='offline'?'Pilih Simpan luar talian pada halaman aktiviti.':tab==='favs'?'Tekan ikon hati pada aktiviti untuk membukanya semula dengan cepat.':tab.startsWith('p')?'Buka aktiviti dan pilih Tambah ke senarai.':''}</p>${link(tab==='own'?'edit':'catalog',tab==='own'?'Bina aktiviti':'Teroka katalog','btn soft')}</div>`}</section>`
}
function lesson(p){
 let mine=id.startsWith('own-')
 return `<div class="split lesson"><div class="stack"><div class="row">${link('catalog',ic('ArrowLeft')+' Katalog','textlink')}<span class="tag">Tahun ${p.year}</span><span class="tag">${e(p.subject)}</span></div>
 <h1 class="title">${e(p.title)}</h1>${artwork(p)}<h2>Objektif pembelajaran</h2><p>${e(p.objective)}</p><div class="row muted">${e(p.curriculum)} · ${e(p.stream)} · ${e(language[p.language]||p.language)} · ${p.minutes} min</div>
 <div class="notice">${p.status==='published'&&p.standard?e(p.standard):'Bahan untuk semakan guru. Sesuaikan dengan rancangan pengajaran kelas anda.'} ${e(p.source)} ${e(p.page)}</div>
 ${p.access?`<h2>Panduan guru</h2>${[['Pengetahuan sedia ada',p.prior],['Bahan',p.materials],['Langkah pengajaran',p.teacher],['Contoh soalan dan jawapan',p.rounds[0].q+' → '+p.rounds[0].a],['Petunjuk',p.hint],['Pemulihan',p.easier],['Pengayaan',p.stretch],['Panduan pentaksiran','Catat secara berasingan sama ada murid boleh menunjukkan kemahiran ini secara kendiri, dengan bimbingan atau belum lagi. '+p.objective],['Soalan penutup',p.exit.q]].filter(x=>x[1]).map(([a,b])=>`<div><h3>${a}</h3><p dir="auto">${e(b)}</p></div>`).join('')}`:''}</div>
 <aside class="stack paper"><h2>${p.free?'Aktiviti percuma':p.access?'Sedia untuk kelas':'Pilihan lesen'}</h2>
 ${p.access?`<label>Cara bermain<select id="mode">${options([['class','Satu kelas'],['solo','Individu'],...[2,3,4,5,6].map(i=>[i,i+' kumpulan'])])}</select></label>${btn('start',ic('Play')+' Mula aktiviti','btn')}<small>Skrin dikongsi • Tutup panduan sebelum menayang.</small>
 ${link('sheet/'+id,ic('Printer')+' Lembaran murid','btn light')}${link('key/'+id,ic('BookOpen')+' Skema guru','btn light')}
 ${mine?link('edit/'+id,'Sunting','btn light')+btn('delown','Padam aktiviti'):btn('download',ic('Download')+' Simpan luar talian','btn soft',id)}`:`<p>Lihat objektif dan pilih lesen yang sesuai untuk mula bermain.</p>${link('plans/'+id,'Lihat harga')}`}
 ${btn('fav',ic('Heart')+(fav(id)?' Buang kegemaran':' Simpan kegemaran'),'btn light',id)}
 ${btn('list',ic('Plus')+' Tambah ke senarai','btn light',id)}
 ${link('help/'+id,'Laporkan masalah','textlink')}</aside></div>`
}
function sheet(p,key){
 return `<div class="sheet paper stack"><div class="row noprint">${link('lesson/'+id,'Kembali','textlink')}${btn('print','Cetak / PDF','btn')}</div><b>Giliran Kita · ${key?'SKEMA GURU':'LEMBARAN MURID'} · Tahun ${p.year} · ${e(p.subject)}</b><h2>${e(p.title)}</h2>${key?'':'Nama ______________________ Tarikh ______________'}<ol>${[...p.rounds,p.exit].map((r,i)=>`<li dir="auto">${i===p.rounds.length?'<b>Soalan penutup · </b>':''}${e(r.q)}${key?`<p><strong>${e(r.a)}</strong> ${e(r.why)}</p>`:`<p>${e([...(r.options||r.order||[])].sort().join(' • '))}</p><div class="blank"></div>`}</li>`).join('')}</ol></div>`
}
async function render(){
 const g=++gen
 dispose?.();dispose=null;dialog.close();current=null
 ;[route,id='']=(location.hash.slice(1)||'home').split('/');try{id=decodeURIComponent(id)}catch{id=''}
 if(!S)return
 if(['library','account','checkout','order','edit','admin'].includes(route)&&!need())return
 const project=['play','tool','game'].includes(route)
 root.className=project?'project':''
 root.innerHTML=project?'<main></main>':header()+`<main class="wrap ${route==='home'?'':'page'}"></main>`+footer()
 root.dataset.route=route
 const main=root.querySelector('main')
 const active=root.querySelector('.nav .active')
 active?.setAttribute('aria-current','page')
 document.title=(active?.textContent||({login:'Log masuk',register:'Daftar',edit:'Bina aktiviti',help:'Bantuan',terms:'Terma dan privasi',account:'Akaun',order:'Pesanan',checkout:'Pembelian',forgot:'Pemulihan akaun',reset:'Kata laluan baharu'})[route]||get(id)?.title||'Aktiviti kelas')+' · Giliran Kita'
 main.innerHTML=loading('Menyediakan aktiviti…')
 root.querySelector('[data-act=menu]')?.setAttribute('aria-label','Menu')
 let html=''
 scrollTo(0,0)
 try{
 if(route==='admin'){if(S.user.role==='teacher')throw Error('Tiada akses.');return await admin(main,api,S,refresh)}
 if(route==='game'){dispose=game(main,id);return}
 if(route==='tool'){dispose=launch(main,id,()=>go('tools'));return}
 if(['lesson','key','sheet','play'].includes(route)){
 const meta=get(id)
 if(!meta)throw Error('Aktiviti tidak dijumpai.')
 const p=meta.access?await full(id):meta
 if(g!==gen)return
 current=p
 if(route==='lesson'||!p.access){if(route!=='lesson')return go('lesson/'+id);html=lesson(p)}
 else if(route==='play'){
 const mode=sessionStorage.mode||'class'
 if(S.user)save({recent:[id,...(S.data.recent||[]).filter(k=>k!==id)].slice(0,20)}).catch(fail)
 event(id,'start')
 dispose=play(main,p,()=>go('lesson/'+p.id),()=>event(p.id,'complete'),{mode:+mode?'team':mode,teams:+mode||2})
 return
 }else html=sheet(p,route==='key')
 }else switch(route){
 case 'catalog':if(!id)filters={};else filters=id==='free'?{free:'1'}:+id?{year:id}:{subject:id};limit=16;html=catalog();break
 case 'library':html=library();break
 case 'plans':html=shop(S,id);break
 case 'checkout':html=purchase(S,id);break
 case 'order':html=payment(S,id);break
 case 'account':html=account(S);break
 case 'register':case 'login':case 'forgot':case 'reset':html=auth(route);break
 case 'games':html=arcade();break
 case 'tools':html=tools();break
 case 'edit':html=editor(S,get(id));break
 case 'help':html=help(id);break
 case 'terms':html=policies();break
 default:html=home()
 }
 main.innerHTML=html
 if(route==='catalog'&&$('#results'))search()
 }catch(err){main.innerHTML=`<div class="paper center stack">${ic('CloudOff',40)}<h2>Halaman tidak dapat dibuka</h2>${e(err.message)}${btn('retry','Cuba lagi','btn')}${link('home','Utama','textlink')}</div>`}
}
document.addEventListener('input',ev=>{
 if(ev.target.form?.id==='filters'){filters=Object.fromEntries(new FormData(ev.target.form));limit=16;search()}
})
async function action(act,k,b){
 switch(act){
 case 'advanced':$('#advanced').hidden=!$('#advanced').hidden;b.setAttribute('aria-expanded',!$('#advanced').hidden);break
 case 'menu':b.setAttribute('aria-expanded',$('.bar').classList.toggle('open'));break
 case 'retry':await refresh();break
 case 'showpass':{const input=b.closest('form').querySelector('[name=password]');input.type=input.type==='password'?'text':'password';b.textContent=input.type==='password'?'Papar':'Sorok';break}
 case 'removeRound':if($('#rounds').children.length>3)b.closest('.paper').remove();else toast('Minimum tiga soalan.');break
 case 'lang':english=!english;localStorage.gkLang=english?'en':'ms';render();break
 case 'close':dialog.close();break
 case 'logout':await api('logout',{});clear();await sync();go('home');break
 case 'reset':filters={};if(id)go('catalog');else render();break
 case 'more':limit+=24;search();break
 case 'start':sessionStorage.mode=$('#mode').value;go('play/'+id);break
 case 'fav':if(!need())return;await save({favs:fav(k)?S.data.favs.filter(x=>x!==k):[k,...S.data.favs||[]]});if(route==='catalog'||route==='home'){b.classList.toggle('liked',fav(k));b.setAttribute('aria-pressed',fav(k))}else render();toast('Kegemaran dikemas kini');break
 case 'newlist':case 'list':if(!need())return;modal('Senarai pengajaran',`<form id="list">${k?'<label>Senarai<select name="index">'+options([['','Baharu'],...(S.data.lists||[]).map((l,i)=>[i,l.name])])+'</select></label>':''}${field('name','Nama senarai baharu','text','','maxlength="60"')}<button class="btn">Simpan</button></form>`);break
 case 'dellist':if(confirm('Padam senarai ini?')){await save({lists:S.data.lists.filter((_,i)=>i!==+k)});go('library')}break
 case 'unlist':{const lists=structuredClone(S.data.lists);lists[+id.slice(1)].ids=lists[+id.slice(1)].ids.filter(x=>x!==k);await save({lists});render();break}
 case 'delown':if(confirm('Padam aktiviti ini?')){await save({custom:S.data.custom.filter(p=>p.id!==id)});go('library/own')}break
 case 'download':if(!need())return;if(!navigator.serviceWorker||offline)throw Error('Gunakan HTTPS atau localhost dengan sambungan internet.')
 await navigator.serviceWorker.ready;put('packs',{...packs(),[k]:{...current,saved:Date.now()}});cache();event(k,'download');toast('Disimpan untuk pelayar ini selama maksimum 7 hari.');break
 case 'remove':{const ps=packs();delete ps[k];put('packs',ps);cache();render();break}
 case 'print':window.print();break
 case 'paid':case 'failed':await api('pay',{id:+k,success:act==='paid'});await refresh();break
 case 'hosted':location.href=(await api('hosted',{id:+k})).url;break
 case 'unseat':await api('seat',{id:+id,email:k,remove:true});await refresh();break
 case 'addround':$('#rounds').append($('#rounds').firstElementChild.cloneNode(true));for(const el of $('#rounds').lastElementChild.querySelectorAll('input'))el.value='';break
 }
}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-act]')
 if(!b||b.disabled||b.closest('.project,.gk-admin'))return
 pending(b,()=>action(b.dataset.act,b.dataset.id,b)).catch(fail)
})
async function submit(form){
 const v=new FormData(form),b=Object.fromEntries(v)
 switch(form.id){
 case 'filters':return
 case 'register':case 'login':if((await api(form.id,b)).confirm){go('login');toast('Sahkan e-mel anda sebelum log masuk.');break}await sync();go(sessionStorage.after|| (S.user.role==='teacher'?'library':'admin'));delete sessionStorage.after;break
 case 'forgot':{const r=await api('forgot',b);if(r.cloud){sessionStorage.recoveryEmail=b.email;go('reset');toast('Semak kod dalam e-mel.');break}if(r.token){sessionStorage.token=r.token;go('reset')}else toast('Hubungi pentadbir untuk bantuan tetapan semula.');break}
 case 'reset':await api('reset',{...b,email:sessionStorage.recoveryEmail});delete sessionStorage.recoveryEmail;delete sessionStorage.token;go('login');toast('Kata laluan dikemas kini.');break
 case 'checkout':{const r=await api('order',{...b,plan:id});await sync();go('order/'+r.order.id);break}
 case 'seat':await api('seat',{id:+id,email:b.email});await refresh();break
 case 'support':if(!need())return;await api('report',{message:b.message,lesson:id});form.reset();toast('Laporan dihantar.');break
 case 'list':{
 const lists=structuredClone(S.data.lists||[])
 if(!b.index){if(!b.name.trim())throw Error('Masukkan nama.');lists.push({name:b.name,ids:route==='lesson'&&id?[id]:[]})}
 else if(!lists[b.index].ids.includes(id))lists[b.index].ids.push(id)
 await save({lists});dialog.close();toast('Senarai disimpan.');break}
 case 'create':{
 const rounds=v.getAll('q').map((q,i)=>{const a=v.getAll('a')[i].trim(),opts=[a,...v.getAll('d')[i].split('|').map(x=>x.trim()).filter(Boolean)]
 if(new Set(opts).size!==opts.length)throw Error('Pilihan berulang.')
 return {q,a,...(opts.length===1?{open:true}:{options:opts})}})
 const k=id.startsWith('own-')?id:'own-'+crypto.randomUUID()
 const p={id:k,subject:b.subject,year:+b.year,objective:b.objective,title:b.title,hint:b.hint,stream:'Kelas saya',language:'ms',minutes:10,curriculum:'Sendiri',access:true,rounds,exit:{q:b.exit,a:b.key}}
 await save({custom:[p,...(S.data.custom||[]).filter(x=>x.id!==k)]});go('lesson/'+k);break}
 }
}
document.addEventListener('submit',ev=>{
 if(!ev.target.id||ev.target.closest('.project,.gk-admin'))return
 ev.preventDefault();pending(ev.submitter,()=>submit(ev.target)).catch(fail)
})
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&$('.bar.open')){$('.bar').classList.remove('open');const button=$('[data-act=menu]');button.setAttribute('aria-expanded','false');button.focus()}})
window.addEventListener('hashchange',()=>{
 const panel=root.querySelector('main')
 const [path,section]=location.hash.slice(1).split('/')
 if(path==='admin'&&route==='admin'&&panel?.switchSection){
  panel.switchSection(section)
  scrollTo(0,0)
  return
 }
 render().catch(fail)
})
window.addEventListener('online',()=>{if(offline&&route!=='play')refresh().catch(fail)})
window.addEventListener('offline',()=>{offline=true})
if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(fail)
refresh().catch(()=>{S={lessons:[],plans:[],orders:[],data:{},announcements:[]};offline=true;render();toast('Sambungan terganggu. Permainan dan alat kelas masih boleh digunakan.')})
