import {e,ic,link,btn,field,options,money,date,subjects,years} from './ui.js'
const describe={subject:'Satu mata pelajaran untuk satu tahun persekolahan.',year:'Semua subjek untuk satu tahun persekolahan.',all:'Semua subjek dan semua tahun untuk seorang guru.',pro:'Semua bahan dan pembina aktiviti peribadi.',school:'Akses semua tahun untuk pasukan guru sekolah.'}
const password=field('password','Kata laluan','password','','required minlength="8" maxlength="256" placeholder="Minimum 8 aksara"')
export function auth(type){
 const entry=type==='register',login=type==='login',title=({register:'Daftar akaun guru',login:'Log masuk',forgot:'Lupa kata laluan',reset:'Tetapkan kata laluan'})[type]
 return `<div class="center paper stack"><h1>${title}</h1><form id="${type}">${entry?field('name','Nama panggilan guru','text','','required maxlength="80"'):''}${type==='reset'?field('token','Kod tetapan semula • demo tempatan','text',sessionStorage.token):field('email','Alamat e-mel','email')}${type==='forgot'?'<p>Dalam demo tempatan, kod akaun guru dipaparkan di sini. Untuk akaun sebenar hubungi pentadbir.</p>':password}${entry?'<small>Dengan mendaftar, anda menerima '+link('terms','terma dan dasar privasi','')+'.</small>':''}<button class="btn">${type==='forgot'?'Semak akaun':title}</button></form><div class="row spread">${login?link('register','Daftar percuma','')+link('forgot','Lupa kata laluan?',''):link('login','Log masuk','')}</div></div>`
}
export function shop(s,id){
 const lesson=s.lessons.find(x=>x.id===id)
 return `<section class="stack"><span class="kicker">Lesen Giliran Kita</span><h1 class="title">Pilih akses untuk kelas anda</h1><p>${lesson?'Untuk '+e(lesson.title)+' · ':''}Bayar sekali untuk tempoh yang dipilih. Tiada pembaharuan automatik.</p>
 ${s.demo?'<div class="notice">Kedai demo · Harga percubaan, tiada caj sebenar. Bahan belum disemak untuk jualan.</div>':''}
 <div class="grid plans">${s.plans.map(p=>`<div class="plan ${p.id==='all'?'best':''}"><h3>${e(p.name)}</h3><div><b>${money(p.price)}</b><br>${p.days} hari · ${p.seats} guru</div><p>${describe[p.id]}</p>${link('checkout/'+p.id+(lesson?'/'+lesson.id:''),'Pilih lesen '+ic('ArrowRight',16),p.id==='all'?'btn':'btn light')}</div>`).join('')}</div>
 <div class="paper row spread"><h3>Cuba dahulu tanpa bayaran</h3>${link('catalog/free','Aktiviti percuma','btn soft')}</div>${link('terms','Terma lesen & dasar bayaran balik','textlink')}</section>`
}
export function purchase(s,id){
 const p=s.plans.find(x=>x.id===id),lesson=s.lessons.find(x=>x.id===location.hash.split('/')[2])
 if(!p)throw Error('Tiada pelan.')
 return `<div class="center paper stack"><h2>${e(p.name)} · ${money(p.price)}</h2><p>${describe[id]} ${p.days} hari.</p><form id="checkout">
 ${id==='subject'?'<label>Mata pelajaran<select name="subject">'+options(subjects(s.lessons),lesson?.subject)+'</select></label>':''}
 ${['year','subject'].includes(id)?'<label>Tahun<select name="year">'+options(years,lesson?.year)+'</select></label>':''}
 ${field('voucher','Baucar (pilihan)','text','','maxlength="40"')}
 <label>Bayaran<select name="method">${options([...(s.demo?[['demo','Simulasi · Tiada caj']]:[]),...(s.billplz?[['billplz','Billplz']]:[]),['manual','Semakan manual pentadbir']])}</select></label>
 <button class="btn">Cipta pesanan</button><small>Semak jumlah akhir sebelum membayar. ${link('terms','Terma pembelian','')}</small></form></div>`
}
export function payment(s,id){
 const p=s.orders.find(x=>x.id===+id)
 if(!p)throw Error('Pesanan tidak ditemui.')
 const paid=p.status==='paid'
 return `<div class="paper center stack"><small>Giliran Kita · ${p.method==='demo'?'SIMULASI • BUKAN RESIT RASMI':e(p.method)}</small><h2>${paid?'Resit':'Pesanan'} #${p.id}</h2><p>${e(s.user.email)} · ${date(p.at)}</p><h3>${e(p.name)} ${e(p.subject)} ${p.year?'Tahun '+p.year:''} · ${money(p.price)}</h3><p>${p.days} hari · ${p.seats} guru</p>
 <div class="notice">${({paid:'Dibayar · Tamat '+date(p.until),pending:'Menunggu bayaran',failed:'Bayaran gagal',refunded:'Bayaran dipulangkan'})[p.status]}</div>
 ${p.status==='pending'?p.method==='demo'?btn('paid','Simulasi berjaya','btn',id)+btn('failed','Simulasi gagal','btn light',id):p.method==='billplz'?btn('hosted','Bayar melalui Billplz','btn',id):'<p>Hubungi pentadbir sekolah untuk pengesahan. Sertakan nombor pesanan.</p>'+link('help','Hubungi sokongan'):paid?`<div class="row noprint">${link('library/all','Buka bahan')}${btn('print','Cetak resit')}</div>`:link('plans','Pilih lesen lain')}
 ${p.plan==='school'&&paid&&p.until>Date.now()?`<div class="stack noprint"><h3>Guru sekolah</h3>${p.members.map(m=>`<div>${e(m)} ${btn('unseat','Buang','textlink',m)}</div>`).join('')}<form id="seat">${field('email','E-mel guru','email')}<button class="btn">Tambah guru</button></form></div>`:''}
 ${link('account','Semua pesanan','textlink noprint')}</div>`
}
export function account(s){
 return `<div class="stack"><div class="row spread"><h1 class="title">${e(s.user.name)}</h1>${btn('logout',ic('LogOut')+' Log keluar')}</div><p>${e(s.user.email)} · ${e(s.user.role)}</p>
 <h2>Lesen aktif</h2>${(s.grants||[]).map(g=>`<div class="notice">${e(s.plans.find(p=>p.id===g.plan)?.name)} ${e(g.subject)} ${g.year||''} · Tamat ${date(g.until)}</div>`).join('')||link('plans','Lihat pilihan lesen','btn')}
 <h2>Pesanan & resit</h2>${s.orders.map(p=>link('order/'+p.id,`#${p.id} · ${e(p.name)} · ${money(p.price)} · ${e(p.status)} ${ic('ChevronRight')}`,'paper row spread')).join('')||'<p>Belum ada pesanan.</p>'}${link('help','Bantuan','textlink')}</div>`
}
export function help(id){
 return `<div class="stack"><h1 class="title">Bantuan guru</h1><div class="paper">${[['Perlukah murid mempunyai telefon?','Tidak. Sambungkan komputer kepada projektor. Gunakan tetikus atau papan kekunci di hadapan kelas.'],['Boleh guna tanpa internet?','Log masuk dan simpan pek semasa dalam talian. Gunakan pelayar dan alamat sama pada komputer sendiri. Buka Bahan saya → Luar talian. Jangan log keluar. Salinan boleh hilang jika storan pelayar dikosongkan.'],['Bagaimana saya mencetak bahan?','Buka aktiviti, pilih Lembaran murid atau Skema guru, kemudian Cetak / PDF.'],['Adakah bahan ini diluluskan KPM?','Tidak. Semak kandungan dan kesesuaian tahun dengan dokumen sekolah sebelum mengajar.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
 <form class="paper" id="support"><h2>Hubungi pentadbir</h2><label>Mesej ${e(id)}<textarea required maxlength="2000" name="message" placeholder="Jangan sertakan nama murid."></textarea></label><button class="btn">Hantar laporan</button></form></div>`
}
export function policies(){return `<article class="paper stack"><h1>Terma & privasi · Draf</h1><h2>Lesen</h2><p>Untuk kegunaan pengajaran guru berdaftar dan murid di kelasnya. Cetakan untuk kelas dibenarkan. Jangan jual semula atau kongsi akaun. Setiap guru sekolah menggunakan akaun sendiri.</p><h2>Data</h2><p>Akaun, pembelian, laporan, aktiviti simpanan dan rekod penggunaan disimpan untuk memberi akses serta menambah baik bahan. Jangan masukkan butiran peribadi murid. Pek luar talian disimpan pada pelayar. Log keluar sebelum berkongsi komputer.</p><h2>Bayaran & bantuan</h2><p>Lesen bermula selepas pengesahan bayaran. Hubungi pentadbir melalui Bantuan dengan nombor pesanan untuk memohon pembetulan, pemadaman data atau bayaran balik. Bayaran simulasi tidak melibatkan wang sebenar.</p>${link('help','Bantuan')}</article>`}
export function editor(s,p){
 if(!s.demo&&!s.grants.some(g=>['school','pro'].includes(g.plan)))return shop(s)
 if(!p?.id.startsWith('own-'))p=null
 return `<form id="create" class="paper"><h2>Bina aktiviti sendiri</h2><small>Peribadi · ${s.demo?'Pembina Premium dibuka dalam demo.':''} Gunakan soalan objektif atau rubrik perbincangan.</small>
 ${field('title','Tajuk','text',p?.title)}<div class="two"><label>Subjek<select name="subject">${options(subjects(s.lessons),p?.subject)}</select></label><label>Tahun<select name="year">${options(years,p?.year)}</select></label></div>
 ${field('objective','Objektif','text',p?.objective)}${field('hint','Petunjuk','text',p?.hint)}
 <div id="rounds" class="stack">${(p?.rounds||[{},{},{}]).map(r=>`<div class="paper stack">${field('q','Soalan','text',r.q)}${field('a','Jawapan atau rubrik','text',r.a)}${field('d','Pilihan salah dipisahkan dengan | (kosongkan untuk soalan terbuka)','text',r.options?.filter(x=>x!==r.a).join('|'),'')}</div>`).join('')}</div>${btn('addround','Tambah soalan')}${field('exit','Soalan tiket keluar','text',p?.exit.q)}${field('key','Jawapan tiket','text',p?.exit.a)}<button class="btn">Simpan & pratonton</button></form>`
}
