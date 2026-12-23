import {ic,roleName,pending,loading} from './ui.js'
// The server independently enforces each capability.
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const date=t=>t?new Date(t).toLocaleString('ms-MY',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kuala_Lumpur'}):'—'
const money=c=>'RM '+(c/100).toFixed(2)
const option=(v,label,sel)=>'<option '+(v===sel?'selected':'')+' value="'+esc(v)+'">'+esc(label)+'</option>'
const label=(text,s)=>'<label>'+text+s+'</label>'
const field=(k,text,v='',type='text',attrs='required')=>label(text,'<input type="'+type+'" name="'+k+'" value="'+esc(v)+'" '+attrs+'>')
const btn=(act,text,i='')=>'<button type="button" data-op="'+act+'" data-i="'+i+'">'+text+'</button>'
const submit=text=>'<button class="ga-primary">'+text+'</button>'
const table=(head,rows)=>'<div class="ga-scroll"><table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(cells=>'<tr>'+cells.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+(rows.length?'':'<p class="ga-empty">'+ic('Clipboard',23)+' Tiada rekod untuk dipaparkan.</p>')+'</div>'
const status=s=>'<span class="ga-status ga-'+s+'">'+({approved:'Diluluskan',review:'Semakan',draft:'Draf',published:'Terbit',archived:'Arkib',pending:'Menunggu',paid:'Dibayar',refunded:'Dipulangkan',failed:'Gagal'}[s]||esc(s))+'</span>'
const sample={id:'',year:1,title:'',subject:'Matematik',topic:'',language:'ms',stream:'SK',curriculum:'KSSR',objective:'',minutes:10,hint:'',free:false,standard:'',source:'',page:'',rounds:Array.from({length:3},()=>({q:'',options:['','',''],a:'',why:''})),exit:{q:'',a:''}}
function csv(name,rows){
 const data=rows.map(row=>row.map(v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv'}));a.download=name+'.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function parse(text){
 const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
 if(lines.shift()?.replaceAll('"','')!=='id,pack')throw Error('Gunakan format eksport id,pack.')
 return lines.map((l,i)=>{
 const match=l.match(/^"?([\w-]+)"?,"(.*)"$/)
 if(!match)throw Error('Baris '+(i+2)+' tidak sah.')
 const pack=JSON.parse(match[2].replaceAll('""','"'))
 if(pack.id!==match[1])throw Error('ID tidak sepadan pada baris '+(i+2))
 return pack
 })
}
const labels={summary:'Ringkasan',packs:'Bahan',media:'Media',users:'Pengguna',orders:'Pesanan',plans:'Harga dan baucar',issues:'Sokongan',news:'Pengumuman',log:'Rekod tindakan'}
export async function admin(root,api,state,refresh){
 const role=state.user.role,owner=role==='owner',editor=owner||role==='editor',reviewer=owner||role==='reviewer'
 const tabs=Object.keys(labels).filter(k=>owner||k==='summary'||(k==='issues'?role==='support':['packs','media'].includes(k)&&(editor||reviewer)))
 let tab=tabs.includes(location.hash.split('/')[1])?location.hash.split('/')[1]:'summary',d,query='',preview=[],batch
 const call=(op,args={})=>api('admin',{op,...args})
 const post=async(op,args)=>{await call(op,args);await load('Perubahan disimpan.')}
 let loadedAt=0
 const load=async(message='')=>{d=await call();loadedAt=Date.now();draw();report(message)}
 const shell=document.createElement('section')
 shell.className='gk-admin'
 shell.innerHTML=loading('Menyediakan ringkasan…')
 root.replaceChildren(shell)
 const report=(msg,bad=false)=>{const n=shell.querySelector('.ga-msg');if(n){n.textContent=msg;n.classList.toggle('ga-bad',bad)}}
 const panel=()=>shell.querySelector('.ga-main')
 const stats=()=>table(['Aktiviti','Mula','Selesai','Muat turun','Bilangan guru','Ulangan guru*'],d.stats.map(s=>[esc(d.packs.find(p=>p.id===s.lesson)?.title||s.lesson),s.starts,s.completions,s.downloads,s.teachers,Math.max(0,s.starts-s.teachers)]))
 function draw(){
 shell.innerHTML='<div class="ga-heading"><div><small>GILIRAN KITA · '+roleName(role)+'</small><h1>Pengurusan</h1></div>'+btn('refresh',ic('RefreshCw',16)+' Muat semula')+'</div><nav>'+tabs.map(k=>'<button type="button" aria-pressed="'+(k===tab)+'" data-op="tab" data-i="'+k+'">'+ic(({summary:'LayoutDashboard',packs:'BookOpen',media:'Palette',orders:'ShoppingBag',users:'Users',plans:'Coins',issues:'CircleHelp',news:'BellRing',log:'History'})[k],16)+' '+labels[k]+'</button>').join('')+'</nav><div class="ga-msg" role="status"></div><div class="ga-main"></div>'
 const descriptions={packs:'Sediakan aktiviti, semak kandungan dan urus penerbitan.',media:'Simpan gambar dan rakaman audio untuk aktiviti.',users:'Urus peranan dan akses setiap pengguna.',orders:'Semak bayaran, tempoh lesen dan tempat yang tersedia.',plans:'Tetapkan harga lesen dan tawaran untuk guru.',issues:'Semak pertanyaan guru dan tandakan laporan yang selesai.',news:'Kongsi makluman dengan guru melalui halaman Bahan saya.',log:'Semak perubahan yang dibuat oleh pentadbir.'}
 let html=''
 if(tab==='summary'){
 const settled=d.orders.filter(o=>o.status==='paid')
 const metrics=[...(owner?[[state.demo?'Nilai percubaan':'Jumlah bayaran',money(settled.reduce((t,o)=>t+o.price,0))],['Lesen aktif',settled.filter(o=>o.until>Date.now()).length],['Pesanan menunggu',d.orders.filter(o=>o.status==='pending').length]]:[]),['Guru aktif semula',d.repeat],['Jumlah sesi',d.stats.reduce((t,x)=>t+x.starts,0)]]
 html='<div class="ga-metrics">'+metrics.map(([k,v],i)=>'<div>'+ic(['Coins','BadgeCheck','ShoppingBag','Users','MonitorPlay'][i],24)+k+'<strong>'+v+'</strong></div>').join('')+'</div><h2>Penggunaan bahan</h2>'+stats()+'<p>* Anggaran ulangan termasuk sesi tetamu. Guru aktif semula dikira pada sekurang-kurangnya dua hari berbeza. Semua masa mengikut Malaysia.</p>'
 }
 if(tab==='packs')html='<div class="ga-line">'+(editor?btn('new','+ Aktiviti baharu')+btn('import','Import CSV'):'')+btn('export','Eksport CSV')+'<input type="search" placeholder="Cari tajuk, subjek, status…" aria-label="Cari bahan" value="'+esc(query)+'"></div><div class="ga-results"></div>'
 if(tab==='orders'){
 html=btn('sales','Eksport pesanan')+table(['Pesanan','Pembeli','Butiran lesen','Bayaran','Tempoh','Tindakan'],d.orders.map((o,i)=>[
 '#'+o.id+'<br>'+date(o.at),esc(o.email),esc(o.name)+' v'+o.version+'<br>'+esc(o.subject)+(o.year?' T'+o.year:'')+' '+esc(o.voucher),money(o.price)+' · '+o.method+'<br>'+status(o.status),date(o.until),
 o.status==='pending'&&o.method==='manual'?btn('accept','Sahkan terima',i)+btn('decline','Tolak',i):o.status==='paid'?btn('extend','Lanjutkan',i)+btn('refund','Rekod pulangan',i)+(o.plan==='school'?btn('seats','Tempat ('+(1+o.members.length)+'/'+o.seats+')',i):''):'—'
 ]))
 }
 if(tab==='users')html=table(['Nama','E-mel','Daftar','Peranan','Akaun'],d.users.map((u,i)=>[esc(u.name),esc(u.email),date(u.at),u.role==='owner'?'Pemilik':'<select aria-label="Peranan" data-user="'+i+'">'+['teacher','editor','reviewer','support'].map(r=>option(r,roleName(r),u.role)).join('')+'</select>',u.role==='owner'?'—':btn('role','Simpan peranan',i)+btn('block',u.disabled?'Aktifkan':'Gantung',i)]))
 if(tab==='plans'){
 html='<h2>Pelan tahunan</h2><p>Harga dalam sen. Perubahan terpakai untuk pesanan baharu.</p>'+d.plans.map(p=>'<form data-form="plan" data-id="'+p.id+'"><strong>'+p.id+'</strong>'+field('name','Nama',p.name)+field('price','Harga (sen)',p.price,'number','required min="100"')+field('days','Hari',p.days,'number')+(p.id==='school'?field('seats','Tempat termasuk pembeli',p.seats,'number'):'')+submit('Kemas kini')+'</form>').join('')+'<h2>Baucar</h2><form data-form="voucher">'+field('code','Kod')+field('percent','Diskaun (%)',10,'number','min="1" max="99" required')+field('expires','Tamat (masa peranti)','','datetime-local')+submit('Simpan baucar')+'</form>'+table(['Kod','Potongan','Tamat',''],d.vouchers.map((v,i)=>[esc(v.code),v.percent+'%',date(v.expires),btn('removeVoucher','Padam',i)]))
 }
 if(tab==='issues')html=table(['Tarikh','E-mel','Aktiviti','Laporan','Status'],d.issues.map((x,i)=>[date(x.at),'<a href="mailto:'+encodeURIComponent(x.email)+'">'+esc(x.email)+'</a>',esc(x.lesson),esc(x.message),btn('issue',x.closed?'Buka semula':'Tutup laporan',i)]))
 if(tab==='news')html='<form data-form="news">'+field('title','Tajuk')+label('Mesej','<textarea name="body" required></textarea>')+submit('Terbitkan')+'</form>'+table(['Tarikh','Tajuk','Mesej',''],d.announcements.map((n,i)=>[date(n.at),esc(n.title),esc(n.body),btn('removeNews','Padam',i)]))
 if(tab==='log')html='<p>500 rekod terakhir</p>'+table(['Masa','Pengguna','Tindakan','Sasaran'],d.log.map(x=>[date(x.at),esc(x.actor),esc(x.action),esc(x.target)]))
 if(tab==='media')html=(editor?'<form data-form="media">'+label('PNG, JPEG, WEBP, MP3, WAV · 2 MB','<input name="file" type="file" accept="image/png,image/jpeg,image/webp,audio/mpeg,audio/wav" required>')+submit('Muat naik')+'</form><p>Media awam. Jangan muat naik maklumat murid.</p>':'')+table(['Nama','Saiz','Pautan',''],d.media.map((f,i)=>[esc(f.name),Math.ceil(f.size/1024)+' KB','<a target="_blank" rel="noopener" href="/api/media/'+f.id+'">/api/media/'+f.id+'</a>',editor?btn('removeMedia','Padam',i):'']))
 const tasks=[['packs','Bahan untuk disemak',d.packs.filter(p=>p.status==='review').length],['orders','Pesanan menunggu bayaran',d.orders.filter(o=>o.status==='pending').length],['issues','Laporan terbuka',d.issues.filter(x=>!x.closed).length]].filter(([k])=>tabs.includes(k))
 const links=tasks.map(([k,title,count])=>`<a href="#admin/${k}"><b>${count}</b> ${title} ${ic('ChevronRight',17)}</a>`).join('')
 const intro=tab==='summary'?(links?'<section class="ga-work"><h2>Untuk perhatian anda</h2><div>'+links+'</div></section>':''):`<div class="ga-title"><h2>${labels[tab]}</h2><p>${descriptions[tab]}</p></div>`
 panel().innerHTML=intro+html
 const current=shell.querySelector('nav [aria-pressed=true]')
 if(current&&current.parentElement.scrollWidth>current.parentElement.clientWidth)current.parentElement.scrollLeft=current.offsetLeft-current.parentElement.offsetLeft-10
 if(tab==='packs')showPacks()
 }
 function showPacks(){
 const q=query.toLowerCase()
 shell.querySelector('.ga-results').innerHTML=table(['Bahan','Mata pelajaran','Versi','Status','Tindakan'],d.packs.flatMap((p,i)=>{
 if(![p.id,p.title,p.subject,p.status,p.year].join(' ').toLowerCase().includes(q))return []
 let actions=btn('read','Lihat',i)+(editor?btn('edit','Sunting',i)+btn('copy','Salin',i):'')
 if(p.status==='draft'&&editor)actions+=btn('review','Hantar semakan',i)
 if(p.status==='review'&&reviewer)actions+=btn('approved','Lulus',i)+btn('draft','Kembali ke draf',i)
 if(p.status==='approved'&&owner)actions+=btn('published','Terbit',i)+btn('schedule','Jadual',i)
 if(owner&&!['archived','review'].includes(p.status))actions+=btn('archived','Arkib',i)
 return [[esc(p.title)+'<br><small>'+esc(p.id)+'</small>',esc(p.subject)+' · T'+p.year,'v'+p.revision+'<br>'+esc(p.author),status(p.status)+'<br>'+esc(p.reviewer||'')+(p.publishAt?'<br>'+date(p.publishAt):''),actions]]
 }))
 }
 function form(p,expected){
 const props={id:'ID unik',title:'Tajuk',subject:'Subjek',topic:'Topik',year:'Tahun',minutes:'Minit',curriculum:'Kurikulum',stream:'Aliran (SK,SJKC,SJKT)',language:'Bahasa',objective:'Objektif',hint:'Petunjuk',standard:'Standard',source:'URL sumber',page:'Halaman'}
 const extra=Object.fromEntries(Object.entries(p).filter(([k])=>!(k in props)&&k!=='free'&&k!=='streams'))
 panel().innerHTML=btn('back','← Kembali')+'<h2>Draf baharu</h2><form data-form="draft" data-v="'+expected+'">'+Object.entries(props).map(([k,t])=>field(k,t,p[k]||'',['year','minutes'].includes(k)?'number':'text',(['source','page','standard','topic'].includes(k)?'':'required')+(k==='id'&&expected?' readonly':''))).join('')+label('Akses','<select name="free">'+option('no','Berlesen',p.free?'yes':'no')+option('yes','Percuma',p.free?'yes':'no')+'</select>')+label('Soalan dan jawapan dalam format JSON','<textarea class="ga-code" name="extra" rows="15" required>'+esc(JSON.stringify(extra,null,2))+'</textarea>')+submit('Simpan draf')+'</form><p>Untuk soalan perbincangan, gantikan options dengan "open": true dan isi a dengan rubrik. Draf baharu tidak menggantikan versi terbit sehingga diluluskan dan diterbitkan.</p>'
 }
 function seatPanel(i){
 const o=d.orders[i]
 panel().innerHTML=btn('back','← Kembali')+'<h2>'+esc(o.name)+' #'+o.id+'</h2><p>'+esc(o.email)+' · '+(1+o.members.length)+'/'+o.seats+' tempat</p><form data-form="seat" data-id="'+o.id+'">'+field('email','E-mel guru','','email')+submit('Tambah guru')+'</form>'+table(['Ahli',''],o.members.map((email,j)=>[esc(email),btn('removeSeat','Keluarkan',i+'-'+j)]))
 }
 async function mutation(evt){
 const el=evt.target.closest('[data-op]')
 if(!el)return
 const {op,i}=el.dataset,p=d.packs[i],o=d.orders[i],u=d.users[i]
 report('')
 if(op==='tab'){if(tab===i)draw();else location.hash='admin/'+i;return}
 if(op==='refresh'){await load();return}
 if(op==='back'){draw();return}
 if(op==='new'){form(sample,0);return}
 if(['read','edit','copy'].includes(op)){
 const {pack}=await call('read',p)
 if(op==='read'){
 preview=pack
 panel().innerHTML=btn('back','← Kembali')+btn('play','Mainkan pratonton')+'<h2>'+esc(pack.title)+'</h2><p>'+esc(pack.objective)+'</p>'+pack.rounds.map((r,j)=>'<div class="paper"><b>'+(j+1)+'. '+esc(r.q)+'</b><p>'+esc(r.a)+'</p><small>'+esc(r.why)+'</small></div>').join('')+'<details><summary>Data penuh (JSON)</summary><pre>'+esc(JSON.stringify(pack,null,2))+'</pre></details>'
 }else form(op==='copy'?{...pack,id:'',title:pack.title+' (salinan)'}:pack,op==='copy'?0:Math.max(...d.packs.filter(x=>x.id===p.id).map(x=>x.revision)))
 return
 }
 if(op==='play'){
 const {play}=await import('./player.js')
 const layer=document.createElement('div');document.body.append(layer)
 layer.style.cssText='position:fixed;inset:0;background:white;z-index:9999;overflow:auto'
 try{play(layer,preview,()=>layer.remove(),()=>{})}catch(e){layer.remove();throw e}
 return
 }
 if(['draft','review','approved','published','schedule','archived'].includes(op)){
 const at=op==='schedule'?prompt('Masa peranti, contoh 2028-01-31T09:00'):''
 if(op==='schedule'&&!at)return
 if(at&&!(Date.parse(at)>Date.now()))throw Error('Pilih masa akan datang.')
 if(!confirm(op==='approved'?'Kandungan, sumber, bahasa dan sukatan telah disemak oleh penyemak berkelayakan?':'Sahkan perubahan untuk '+p.title+' v'+p.revision+'?'))return
 await post('transition',{id:p.id,revision:p.revision,status:at?'published':op,publishAt:at?Date.parse(at):null,checked:true})
 return
 }
 if(op==='seats')return seatPanel(i)
 if(op==='removeSeat'){
 const [j,k]=i.split('-'),row=d.orders[j]
 if(confirm('Keluarkan guru?')){await api('seat',{id:row.id,email:row.members[k],remove:true});await load()}return
 }
 if(['refund','accept','decline','extend'].includes(op)){
 const days=op==='extend'?Number(prompt('Tambah berapa hari?',30)):0
 if(op==='extend'&&!days)return
 if(confirm(op==='refund'?'Wang telah dipulangkan di luar sistem? Ini hanya merekod pulangan dan menghentikan akses.':'Sahkan perubahan pesanan #'+o.id+'?'))await post('payment',{action:op,id:o.id,days})
 return
 }
 if(op==='role'||op==='block'){
 if(confirm('Kemas kini '+u.email+' dan tamatkan sesi aktifnya?'))await post('user',{id:u.id,disabled:op==='block'?!u.disabled:!!u.disabled,role:op==='role'?shell.querySelector('[data-user="'+i+'"]').value:u.role})
 return
 }
 if(op==='sales'){csv('pesanan',[['id','email','sen','plan','method','status','date'],...d.orders.map(o=>[o.id,o.email,o.price,o.plan,o.method,o.status,date(o.at)])]);return}
 if(op==='issue'){await post('issue',{id:d.issues[i].id,closed:!d.issues[i].closed});return}
 if(op==='export'){const {packs}=await call('export');csv('bahan',[['id','pack'],...packs.map(p=>[p.id,JSON.stringify(p)])]);return}
 if(op==='import'){
 batch=null
 panel().innerHTML=btn('back','← Kembali')+'<form data-form="import">'+label('CSV · Aktiviti dengan ID baharu sahaja','<input name="file" type="file" required accept=".csv">')+submit('Semak dahulu')+'</form><div class="ga-batch"></div>';return
 }
 if(op==='commit'&&batch){await post('import',{packs:batch});batch=null;return}
 if(op.startsWith('remove')&&confirm('Padam rekod ini?')){
 if(op==='removeNews')await post('news',{id:d.announcements[i].id,remove:true})
 if(op==='removeMedia')await post('media',{id:d.media[i].id,remove:true})
 if(op==='removeVoucher')await post('voucher',{code:d.vouchers[i].code,remove:true})
 }
 }
 async function save(form){
 const args=Object.fromEntries(new FormData(form)),{form:op,id,v}=form.dataset
 if(op==='draft'){
 const {extra,...p}=args
 const pack={...JSON.parse(extra),...p,year:+p.year,minutes:+p.minutes,streams:p.stream.split(',').map(x=>x.trim()),free:p.free==='yes'}
 await post(op,{pack,expected:+v});return
 }
 if(op==='media'){
 const f=args.file
 if(f.size>2000000)throw Error('Maksimum 2 MB.')
 const url=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Ralat fail'));r.readAsDataURL(f)})
 await post(op,{name:f.name,mime:f.type,base64:url.split(',')[1]});return
 }
 if(op==='import'){
 batch=null
 const packs=parse(await args.file.text())
 const {total}=await call(op,{packs,dry:true});batch=packs
 shell.querySelector('.ga-batch').innerHTML=total+' rekod sah. '+btn('commit','Sahkan import');return
 }
 if(op==='seat'){await api('seat',{id:+id,email:args.email});await load('Tempat diberikan.');return}
 if(op==='voucher'){args.percent=+args.percent;args.expires=Date.parse(args.expires)}
 if(op==='plan'){Object.assign(args,{id,price:+args.price,days:+args.days,seats:+args.seats||1})}
 await post(op,args)
 }
 const handle=e=>{report(e.message,true);shell.querySelector('.ga-msg')?.scrollIntoView({block:'center'})}
 shell.addEventListener('input',e=>{if(e.target.type==='search'){query=e.target.value;showPacks()}})
 shell.addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b&&!b.disabled)pending(b,()=>mutation(e)).catch(handle)})
 shell.addEventListener('submit',e=>{e.preventDefault();pending(e.submitter,()=>save(e.target)).catch(handle)})
 await load()
 // Reuse this dashboard snapshot only while the same user stays in the admin area.
 root.switchSection=section=>{
  tab=tabs.includes(section)?section:'summary'
  draw()
  if(Date.now()-loadedAt>30000)load().catch(handle)
 }
}
