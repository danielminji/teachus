const out=[]
let idx=0,subject='Matematik',prefix='math'
const text = x => String(x)
const choice=(q,a,...others)=>({q,a:text(a),options:[a,...others].map(text)})
const order=(q, ...parts)=>({q,a:parts.join(' → '),order:parts})
const visual=(engine,q,a,data,why)=>({q,a:text(a),engine,data,why})
function add(title,objective,hint,items,change=x=>x){
 const rounds=items.map(change)
 const exit=rounds.pop()
 const id=prefix+'-'+String(++idx).padStart(2,'0')
 out.push({id,subject,title,year:Math.ceil(idx/6),objective,hint,rounds,exit:{q:exit.q,a:exit.a}})
}
function digits(title,objective,hint,numbers,fn){
 add(title,objective,hint,numbers,n=>{
   let [q,a]=fn(n)
   return visual('abacus',q,a,[String(a).length],hint)
 })
}
function cash(title,objective,hint,items){
 add(title,objective,hint,items,([q,n])=>visual('cash',q,rm(n),[n],hint))
}
function clock(title,objective,hint,items){
 add(title,objective,hint,items,([q,h,m])=>visual('clock',q,h+':'+String(m).padStart(2,'0'),[h,m],'Jarum pendek untuk jam, jarum panjang untuk minit.'))
}
function plot(title,objective,hint,items,labels){
 add(title,objective,hint,items,row=>visual('chart','Bina graf bar. '+labels.map((l,i)=>l+' = '+row[i]).join(', '),row.join(', '),[labels,row],hint))
}
function strip(title,objective,hint,items){
 add(title,objective,hint,items,([q,n,d])=>visual('fraction',q,n+'/'+d,[n,d],hint))
}
const rm=n=>'RM'+(n/100).toFixed(2)
// Tahun 1
digits('Bina nombor','Mewakilkan puluh dan sa.','Sepuluh sa membentuk satu puluh.',[12,30,46,95],n=>['Bina nombor daripada '+Math.floor(n/10)+' puluh dan '+n%10+' sa.',n])
digits('Bakau bertambah','Menambah nombor dalam lingkungan 100.','Tambah sa dahulu. Kumpulkan sepuluh sa sebagai satu puluh.',[[6,3],[11,5],[17,8],[38,24]],([a,b])=>['Ada '+a+' pokok bakau. Kami tanam '+b+' lagi. Berapa semuanya?',a+b])
add('Kecil ke besar','Menyusun nombor menaik.','Banding puluh dahulu, kemudian sa.',[[2,4,9],[13,20,22],[35,53,55],[70,76,87]],row=>order('Susun menaik: '+[row[1],row[2],row[0]].join(', '),...row.map(text)))
clock('Jam di sekolah','Menunjukkan waktu tepat dan setengah jam.','Setengah jam bersamaan 30 minit.',[['Sesi bermula pukul lapan pagi. Tunjukkan.',8,0],['Rehat pukul sepuluh setengah. Tunjukkan.',10,30],['Balik pukul satu setengah. Tunjukkan.',1,30],['Tunjuk pukul sembilan tepat.',9,0]])
cash('Tabung sen','Menggabungkan duit syiling untuk nilai tertentu.','100 sen sama nilai dengan satu ringgit.',[['Bina nilai 25 sen.',25],['Bina nilai 40 sen.',40],['Bina nilai 75 sen.',75],['Bina nilai 95 sen.',95]])
add('Pemburu bentuk','Membezakan bentuk rata melalui sisi dan bucu.','Kira sisi lurus dan tempat dua sisi bertemu.',[
choice('Apakah bentuk muka jam bulat?','Bulatan','Segi tiga','Segi empat sama'),
choice('Bentuk rata manakah ada tiga sisi lurus?','Segi tiga','Bulatan','Segi empat sama'),
choice('Berapa bucu sebuah segi empat sama?',4,3,2),
choice('Bentuk manakah tiada bucu?','Bulatan','Segi tiga','Segi empat tepat')])
// Tahun 2
digits('Jejak pola','Melengkapkan pola nombor.','Bandingkan beza dua nombor berturutan.',[[20,10],[135,5],[802,2],[530,-10]],([a,b])=>['Lengkapkan pola: '+[a,a+b,a+2*b,'?'].join(', '),a+3*b])
digits('Kembali ke sarang','Menolak nombor tiga digit.','Tolak mengikut nilai tempat. Kumpul semula jika perlu.',[[154,32],[261,47],[403,85],[900,125]],([a,b])=>[a+' burung di pantai. '+b+' terbang pulang. Berapa masih di pantai?',a-b])
digits('Dulang karipap','Mendarab melalui kumpulan yang sama banyak.','Tambah bilangan karipap dalam setiap dulang berulang kali.',[[2,3],[5,4],[3,6],[10,8]],([a,b])=>[a+' dulang, '+b+' karipap setiap dulang. Berapa karipap?',a*b])
strip('Satu bahagian','Mewakilkan pecahan unit dengan jalur sama besar.','Pecahan unit mempunyai pengangka satu.',[2,3,4,5].map(d=>['Warnakan satu perdua.'.replace('perdua','per'+['','','dua','tiga','empat','lima'][d]),1,d]))
cash('Bayar tepat','Menentukan jumlah wang daripada dua harga.','Gabungkan sen, kemudian ringgit.',[[120,50],[230,165],[950,120],[440,585]].map(([a,b])=>['Pensel '+rm(a)+', buku '+rm(b)+'. Bayar jumlahnya.',a+b]))
add('Ukur dengan bijak','Memilih unit ukuran panjang, jisim atau isi padu.','Adakah kita mengukur jarak, berat atau cecair?',[
choice('Unit sesuai untuk panjang pemadam?','cm','kg','ml'),choice('Unit sesuai untuk jisim sebungkus beras?','kg','m','l'),
choice('Unit sesuai untuk isi padu setitis ubat dalam picagari kecil?','ml','cm','g'),choice('Unit sesuai untuk tinggi tiang bendera?','m','kg','l')])
// Tahun 3
add('Gerai Kuih','Membahagi sama rata tanpa baki.','Isi satu biji pada setiap pinggan secara bergilir.',[[12,3],[16,4],[15,3],[18,3]],([n,d])=>visual('share','Ada '+n+' biji kuih. Bahagikan sama rata kepada '+d+' pinggan. Berapa biji setiap pinggan?',n/d,[n,d],Array(d).fill(n/d).join(' + ')+' = '+n+'  •  '+n+' ÷ '+d+' = '+n/d))
cash('Kedai Runcit','Mengira baki selepas pembelian.','Jumlah harga dahulu. Tolak jumlah itu daripada wang bayaran.',[[350,420,1000],[220,65,500],[1300,575,2000],[675,855,2000]].map(([a,b,c])=>['Roti '+rm(a)+' dan susu '+rm(b)+'. Bayar '+rm(c)+'. Berapa baki?',c-a-b]))
clock('Masa perjalanan','Menentukan waktu tiba selepas tempoh tertentu.','Gerak jarum panjang ke hadapan. Cukup 60 minit, tambah sejam.',[['Bertolak 8:10. Naik bas 15 minit. Bila tiba?',8,25],['9:45 ditambah 25 minit?',10,10],['11:50 ditambah 40 minit?',12,30],['12:55 ditambah 15 minit?',1,10]])
strip('Pengangka dan penyebut','Mewakilkan pecahan wajar pada jalur.','Penyebut menunjukkan jumlah bahagian sama besar.',[[2,3],[3,5],[5,8],[7,10]].map(([n,d])=>['Warnakan '+n+' daripada '+d+' petak. Tulis pecahan.',n,d]))
digits('Botol air','Menukar liter dan mililiter kepada mililiter.','1 liter = 1 000 mililiter.',[[1,250],[3,500],[5,75],[7,8]],([a,b])=>[a+' l '+b+' ml bersamaan berapa ml?',a*1000+b])
plot('Undian buah','Mewakilkan bilangan undi menggunakan graf bar.','Satu aras mewakili satu undi.',[[3,2,1],[5,4,6],[0,6,3],[4,3,4]],['Betik','Nanas','Mangga'])
// Tahun 4
digits('Bundar ratus','Membundarkan nombor kepada ratus terdekat.','Periksa digit puluh. Lima atau lebih, naik satu ratus.',[3421,5670,10950,79319],n=>['Bundarkan '+n+' kepada ratus terdekat.',Math.round(n/100)*100])
digits('Operasi kantin','Menilai gabungan darab dan tambah.','Kira hasil darab dahulu.',[[3,4,5],[20,7,8],[163,12,9],[108,25,6]],([a,b,c])=>[a+' + '+b+' × '+c+' = ?',a+b*c])
strip('Pecahan setara','Membina pecahan setara melalui pembahagian baharu.','Darab kedua-dua pengangka dan penyebut dengan nombor yang sama.',[[1,2,2],[2,3,2],[3,4,2],[2,5,2]].map(([n,d,k])=>['Tunjuk '+n+'/'+d+' pada jalur '+d*k+' petak. Nyatakan pecahan baharu.',n*k,d*k]))
add('Lumba perpuluhan','Membandingkan perpuluhan sehingga tiga tempat.','Selaraskan titik perpuluhan dan tambah sifar di hujung jika perlu.',[['0.1','0.25','0.4'],['1.05','1.15','1.5'],['3.045','3.054','3.45'],['2.008','2.08','2.8']],r=>order('Susun menaik: '+[r[2],r[0],r[1]].join(', '),...r))
digits('Pagar kebun','Mengira perimeter segi empat tepat.','Jumlahkan dua panjang dan dua lebar.',[[6,3],[15,8],[28,12],[35,21]],([a,b])=>['Kebun segi empat tepat '+a+' m × '+b+' m. Berapa meter pagar untuk seluruh sempadan?',2*(a+b)])
add('Detektif sudut','Mengelaskan sudut.','Bandingkan bukaan dengan sudut tegak 90°.',[45,90,130,12],d=>choice('Kelaskan sudut '+d+'°.',...([d<90?'Tirus':d===90?'Tegak':'Cakah',...['Tirus','Tegak','Cakah'].filter(t=>t!==(d<90?'Tirus':d===90?'Tegak':'Cakah'))])))
// Tahun 5
digits('Faktor tersembunyi','Menentukan nilai yang hilang dalam ayat darab.','Bahagi hasil darab dengan faktor yang diberi.',[[8,7],[12,15],[25,56],[45,120]],([a,b])=>[a+' × □ = '+a*b+'. Berapakah nilai □?',b])
strip('Tambah pecahan','Menambah dua pecahan berlainan penyebut.','Samakan penyebut dahulu, kemudian tambah pengangka.',[['1/2 + 1/4',3,4],['1/3 + 1/2',5,6],['2/5 + 3/10',7,10],['1/4 + 5/8',7,8]].map(([s,n,d])=>['Warnakan hasil '+s+' dan tulis pecahan.',n,d]))
digits('Pesta peratus','Menentukan peratus daripada kuantiti.','Bahagikan kuantiti dengan 100 dan darab dengan peratus.',[[50,60],[25,120],[15,300],[35,80]],([a,b])=>['Cari '+a+'% daripada '+b+' tiket.',a*b/100])
cash('Harga selepas diskaun','Mengira harga bersih selepas potongan.','Cari nilai diskaun. Tolak daripada harga asal.',[[1000,10],[1800,50],[2600,25],[5000,40]].map(([a,b])=>['Harga '+rm(a)+'. Diskaun '+b+'%. Berapa perlu dibayar?',a*(100-b)/100]))
digits('Lantai mozek','Mengira luas gabungan dua segi empat tepat.','Jumlahkan dua luas yang tidak bertindih.',[[3,2,4,2],[8,6,5,3],[15,9,12,4],[7,5,8,3]],([a,b,c,d])=>['Dua ruang berasingan '+a+' m × '+b+' m dan '+c+' m × '+d+' m. Jumlah luas dalam m²?',a*b+c*d])
digits('Purata jaringan','Mencari min satu set data.','Jumlahkan semua data dan bahagi dengan bilangan data.',[[2,3,4],[5,4,7,8],[3,1,0,6,5],[20,12,17,23]],row=>['Jaringan: '+row.join(', ')+'. Cari min.',row.reduce((a,b)=>a+b)/row.length])
// Tahun 6
digits('Nombor perdana','Mengenal pasti nombor perdana.','Cari nombor dengan tepat dua faktor, iaitu 1 dan dirinya sendiri.',[[4,5,6],[21,23,25],[49,53,57],[87,89,91]],row=>['Cari nombor perdana antara '+row.join(', ')+'.',row[1]])
digits('Kilang bungkusan','Menyelesaikan operasi dengan tanda kurung.','Lakukan operasi dalam kurungan dahulu.',[[12,8,4],[75,33,6],[270,130,16],[315,35,14]],([a,b,c])=>['('+a+' + '+b+') ÷ '+c+' = ?',(a+b)/c])
digits('Nisbah jus','Mengira kuantiti mengikut nisbah.','Tentukan satu bahagian air dahulu.',[[2,1,6],[3,2,15],[5,3,35],[4,3,28]],([a,b,n])=>['Nisbah air kepada jus ialah '+a+' : '+b+'. Jika air '+n+' l, berapa liter jus?',n/a*b])
digits('Perjalanan purata','Mengira kadar jarak bagi setiap jam.','Bahagikan jumlah jarak dengan bilangan jam.',[[120,2],[195,3],[348,4],[390,5]],([n,t])=>['Bas bergerak '+n+' km dalam '+t+' jam. Purata berapa km sejam?',n/t])
digits('Kotak simpanan','Mengira isi padu kuboid.','Darab panjang, lebar dan tinggi.',[[3,2,4],[8,5,3],[15,12,5],[20,14,7]],row=>['Kotak kuboid '+row.join(' cm × ')+' cm. Isi padu dalam cm³?',row[0]*row[1]*row[2]])
add('Kebolehjadian','Memerihalkan peluang cabutan rawak.','Bandingkan bilangan guli merah dengan jumlah guli.',[[4,0,'Pasti'],[0,5,'Mustahil'],[2,2,'Sama kemungkinan'],[1,5,'Kecil kemungkinan']],([r,b,a])=>choice('Beg ada '+r+' guli merah dan '+b+' biru. Peluang memilih merah secara rawak?',a,...['Pasti','Mustahil','Sama kemungkinan','Kecil kemungkinan'].filter(x=>x!==a)))

if(idx!==36)throw Error('Bilangan Matematik salah')
subject='Sains';prefix='science';idx=0
function lab(title,objective,hint,script) {
 add(title,objective,hint,script.trim().split('\n'),s=>{
 const [q,a,...others]=s.split('|')
 if(a.startsWith('>'))return order(q,a.slice(1),...others)
 if(!others.length)return {q,a,open:true}
 return choice(q,a,...others)
 })
}
// Tahun 1
lab('Pancaindera','Mengaitkan deria dengan bahagian badan.','Padankan jenis maklumat dengan alat deria.',`
Apakah yang membantu kita mendengar bunyi kompang?|Telinga|Mata|Hidung
Deria manakah membezakan bau pandan dan serai?|Bau|Sentuhan|Penglihatan
Kenal permukaan licin tanpa melihat. Bahagian apa digunakan?|Kulit|Lidah|Mata
Bahagian badan untuk membezakan rasa manis dan masin?|Lidah|Hidung|Telinga`)
lab('Hidup atau tidak','Membezakan benda hidup daripada benda bukan hidup.','Benda hidup membesar dan memerlukan air.',`
Pilih benda hidup.|Pokok padi|Batu|Gasing
Yang manakah boleh membiak?|Ayam|Anak patung|Robot mainan
Kereta bergerak. Adakah kereta hidup?|Tidak|Ya
Mengapa pokok hidup walaupun tidak berjalan?|Pokok membesar dan memerlukan air.`)
lab('Jejak haiwan','Mengenal bahagian luar haiwan.','Bayangkan cara haiwan bergerak dan mendapatkan makanan.',`
Bahagian yang digunakan ikan untuk mengawal arah renangan?|Sirip|Sayap|Paruh
Ayam mematuk jagung menggunakan apa?|Paruh|Tanduk|Ekor
Bahagian manakah melindungi kura-kura?|Cangkerang|Bulu pelepah|Sesungut
Apakah yang dikembangkan rama-rama semasa terbang?|Sayap|Sisik|Kuku`)
lab('Kebun mini','Mengenal pasti bahagian asas tumbuhan.','Jejaki pokok dari bawah tanah hingga ke pucuk.',`
Bahagian biasanya di dalam tanah?|Akar|Daun|Bunga
Penyokong utama daun pada pokok bunga raya?|Batang|Akar|Biji
Apakah bahagian leper dan biasanya hijau?|Daun|Buah|Akar
Bahagian yang berwarna merah pada bunga raya merah?|Ranggi bunga|Akar|Batang`)
lab('Magnet di meja','Meramal objek yang ditarik magnet.','Besi biasa ditarik magnet. Tidak semua logam ditarik.',`
Pilih objek yang ditarik oleh magnet.|Paku besi|Pembaris kayu|Gelang getah
Pilih objek yang tidak ditarik magnet.|Botol plastik|Skru besi|Klip besi
Adakah semua logam ditarik magnet?|Tidak|Ya
Cadangkan dua bahan untuk dibandingkan dengan magnet.|Contohnya besi dan plastik. Uji pada jarak yang sama.`)
lab('Serap atau kalis','Membandingkan kebolehan bahan menyerap air.','Air boleh meresap ke dalam sesetengah bahan.',`
Pilih bahan untuk mengelap tumpahan air.|Kain kapas|Kaca|Plastik
Pilih lapisan sesuai untuk baju hujan.|Plastik kalis air|Tisu|Kapas
Apa yang berlaku pada air di atas jubin berglazur?|Bertakung di permukaan|Semua diserap serta-merta
Bagaimana membandingkan dua jenis tisu dengan adil?|Gunakan saiz tisu dan kuantiti air yang sama.`)
// Tahun 2
lab('Besar bersama','Menghuraikan pertumbuhan manusia.','Cari perubahan yang boleh diukur.',`
Susun daripada paling muda: remaja, bayi, dewasa, kanak-kanak.|>Bayi|Kanak-kanak|Remaja|Dewasa
Tinggi Ali berubah daripada 110 cm kepada 116 cm. Apa berlaku?|Bertambah tinggi|Semakin rendah|Tiada perubahan
Alat yang sesuai untuk membandingkan jisim dua orang?|Penimbang|Jam|Termometer
Adakah semua kanak-kanak sebaya sama tinggi?|Tidak|Ya`)
lab('Anak siapa','Membezakan cara pembiakan haiwan.','Cari contoh haiwan yang bertelur dan melahirkan anak.',`
Haiwan yang melahirkan anak?|Kucing|Ayam|Penyu
Haiwan yang bertelur?|Buaya|Kambing|Lembu
Haiwan yang menjaga anak dengan menyusukannya?|Ikan lumba-lumba|Belalang|Burung pipit
Namakan dua haiwan bertelur.|Contohnya ayam dan itik.`)
lab('Roda kehidupan','Menyusun peringkat tumbesaran haiwan.','Mulakan dengan telur dan berakhir dengan haiwan dewasa.',`
Susun kitar rama-rama: pupa, rama-rama, telur, ulat beluncas.|>Telur|Ulat beluncas|Pupa|Rama-rama
Susun kitar katak: berudu, katak dewasa, telur, anak katak.|>Telur|Berudu|Anak katak|Katak dewasa
Susun tumbesaran ayam: anak ayam, ayam dewasa, telur.|>Telur|Anak ayam|Ayam dewasa
Apakah peringkat selepas ulat beluncas?|Pupa|Telur|Rama-rama dewasa`)
lab('Benih bangun','Mengenal pasti syarat percambahan.','Benih hidup memerlukan air, udara dan suhu yang sesuai.',`
Benih di atas kapas kering kekurangan apa?|Air|Tanah|Daun
Yang mana membekalkan air dan udara dengan baik?|Kapas lembap|Kapas kering|Minyak
Apa yang mungkin kurang apabila benih tenggelam sepenuhnya lama dalam air?|Udara|Air|Ruang cahaya
Perlukah tanah untuk benih kacang hijau bercambah pada kapas lembap?|Tidak|Ya`)
lab('Bilik terang','Mengenal sumber cahaya dan kegunaannya.','Sumber cahaya mengeluarkan cahaya sendiri.',`
Pilih sumber cahaya pada waktu siang.|Matahari|Awan|Pokok
Cermin memantulkan cahaya. Adakah ia menghasilkan cahaya sendiri?|Tidak|Ya
Apa diperlukan untuk melihat buku dalam bilik gelap?|Lampu menyala|Jam dinding|Beg
Sumber cahaya tanpa soket elektrik ketika bekalan terputus?|Lampu suluh berbateri|Cermin|Bantal`)
lab('Makmal campuran','Memilih cara mengasingkan bahan dalam campuran.','Perhatikan saiz, sifat magnet dan keadaan bahan.',`
Beras dan batu kerikil besar yang sedikit?|Mengutip|Melarutkan beras|Menggunakan magnet
Klip besi bercampur pasir kering?|Menggunakan magnet|Meniup|Menambah minyak
Daun teh dalam air?|Menuras|Menggunakan magnet|Membekukan
Apakah alat untuk mengasingkan pasir halus daripada batu kecil?|Ayak|Magnet|Span`)
// Tahun 3
lab('Gigi kuat','Mengaitkan jenis gigi dengan fungsi.','Perhatikan bentuk tepi gigi.',`
Gigi hadapan untuk memotong makanan?|Kacip|Taring|Geraham
Gigi runcing untuk mengoyak?|Taring|Kacip|Geraham
Gigi lebar untuk melumatkan?|Geraham|Taring|Kacip
Apakah dua jenis gigi yang berbeza fungsinya semasa makan?|Contohnya kacip memotong dan geraham melumatkan.`)
lab('Jejak makanan','Menjejaki laluan makanan dalam badan.','Makanan bermula di mulut dan bergerak melalui salur pencernaan.',`
Pencernaan bermula di mana?|Mulut|Perut|Usus
Makanan sampai ke perut melalui apa?|Esofagus|Trakea|Hidung
Susun laluan: perut, usus, mulut, esofagus.|>Mulut|Esofagus|Perut|Usus
Mengapa makanan dikunyah?|Memecahkan makanan menjadi bahagian lebih kecil untuk memudahkan pencernaan.`)
lab('Menu rimba','Mengelaskan haiwan mengikut tabiat pemakanan.','Herbivor makan tumbuhan. Karnivor makan haiwan. Omnivor makan kedua-duanya.',`
Arnab makan rumput dan sayur. Kumpulannya?|Herbivor|Karnivor|Omnivor
Harimau makan rusa. Kumpulannya?|Karnivor|Omnivor|Herbivor
Ayam makan bijirin dan cacing. Kumpulannya?|Omnivor|Herbivor|Karnivor
Beri satu contoh herbivor lain.|Contohnya lembu yang makan rumput.`)
lab('Taman pembiakan','Mengenal cara pembiakan tumbuhan.','Perhatikan bahagian yang boleh tumbuh menjadi pokok baharu.',`
Anak pokok mangga biasanya bercambah daripada apa?|Biji benih|Spora|Daun
Paku pakis membiak dengan apa?|Spora|Biji benih|Sulur
Ubi kayu biasa ditanam menggunakan apa?|Keratan batang|Spora|Daun
Cara biasa untuk menanam pisang tanpa biji di kebun?|Anak pokok atau sulur|Spora|Keratan daun`)
digits('Petak permukaan','Mengukur luas menggunakan petak unit.','Susun petak menutupi seluruh permukaan tanpa bertindih.',[[3,2],[4,3],[6,5],[7,4]],([a,b])=>['Kad ditutup '+a+' baris, '+b+' petak unit setiap baris. Luas dalam unit persegi?',a*b])
lab('Misteri ketumpatan','Menghubungkan ketumpatan dengan timbul atau tenggelam.','Bandingkan ketumpatan purata objek dengan air.',`
Gabung timbul di air. Ketumpatannya berbanding air?|Lebih rendah|Lebih tinggi
Guli kaca tenggelam. Ketumpatannya berbanding air?|Lebih tinggi|Lebih rendah
Minyak masak terapung di atas air. Lapisan manakah kurang tumpat?|Minyak masak|Air
Apa berlaku pada objek yang lebih tumpat daripada air apabila dilepaskan di dalam air?|Tenggelam|Naik ke permukaan`)
// Tahun 4
lab('Laluan nafas','Menunjukkan perubahan semasa pernafasan.','Perhatikan arah udara dan pergerakan dada.',`
Susun laluan udara masuk: peparu, hidung, trakea.|>Hidung|Trakea|Peparu
Apabila menarik nafas, dada biasanya bergerak ke mana?|Naik dan mengembang|Turun dan mengecil
Gas manakah lebih banyak dalam udara hembusan berbanding udara sedutan?|Karbon dioksida|Oksigen
Apakah perubahan kadar pernafasan sejurus selepas berlari?|Bertambah|Berkurang|Kekal`)
lab('Haiwan bernafas','Mengaitkan haiwan dengan organ pernafasan.','Persekitaran sahaja belum cukup untuk menentukan organ haiwan.',`
Ikan emas mengambil oksigen terlarut melalui apa?|Insang|Peparu|Spirakel
Belalang bernafas melalui liang yang dinamakan apa?|Spirakel|Insang|Mulut
Paus naik ke permukaan untuk bernafas menggunakan apa?|Peparu|Insang|Spirakel
Katak dewasa menggunakan peparu dan apa lagi?|Kulit lembap|Sisik|Sirip`)
lab('Dapur daun','Menjelaskan keperluan dan hasil fotosintesis.','Akar membekalkan air dan daun hijau menangkap cahaya.',`
Gas yang digunakan semasa fotosintesis?|Karbon dioksida|Oksigen|Hidrogen
Bahagian hijau daun mengandungi pigmen apa?|Klorofil|Protein|Kanji
Sumber tenaga utama untuk fotosintesis di kebun?|Cahaya matahari|Bunyi|Tanah
Gas yang dibebaskan semasa fotosintesis?|Oksigen|Hidrogen|Nitrogen`)
add('Teater bayang','Menguji perubahan saiz bayang pada skrin tetap.','Dalam model ini, lampu titik dan skrin kekal pada jarak 60 cm. Semakin dekat objek dengan lampu, semakin besar bayang.',[30,20,15,10],d=>visual('shadow','Objek tinggi 2 cm. Lampu ke skrin 60 cm. Pada jarak objek '+d+' cm dari lampu, berapa cm tinggi bayang?',120/d,[d],'Tinggi bayang = 2 × 60 ÷ '+d+' cm.'))
lab('Gema gua','Menghubungkan bunyi dengan getaran dan pantulan.','Bayangkan gelombang bunyi bergerak ke permukaan dan kembali.',`
Apakah yang menghasilkan bunyi tali gitar?|Getaran tali|Warna tali|Panjang tangan
Apakah yang menyebabkan gema di gua?|Pantulan bunyi|Penyerapan penuh bunyi|Pembiasan cahaya
Lapisan manakah membantu mengurangkan gema di bilik kosong?|Langsir tebal|Kaca rata|Dinding jubin
Mengapa bunyi kompang berhenti apabila getarannya dihentikan?|Sumber tidak lagi bergetar.`)
lab('Tenaga berubah','Menerangkan perubahan bentuk tenaga.','Mula dengan tenaga masuk, kemudian hasil berguna.',`
Kipas elektrik menghasilkan tenaga utama yang mana pada bilah?|Kinetik|Kimia|Nuklear
Sel suria menukar cahaya kepada tenaga apa?|Elektrik|Kimia|Bunyi
Susun perubahan utama lampu suluh bateri: cahaya, kimia, elektrik.|>Kimia|Elektrik|Cahaya
Seterika elektrik menghasilkan tenaga utama apa untuk melicinkan pakaian?|Haba|Cahaya|Bunyi`)
// Tahun 5
lab('Pengangkutan darah','Mengenal fungsi bahagian sistem peredaran darah.','Fikirkan pam, saluran dan bahan yang diangkut.',`
Apakah organ yang mengepam darah?|Jantung|Perut|Tulang
Di manakah darah mengambil oksigen daripada udara sedutan?|Peparu|Ginjal|Perut
Darah mengalir melalui apa?|Salur darah|Esofagus|Trakea
Namakan satu bahan yang dihantar darah ke sel badan.|Oksigen atau nutrien.`)
lab('Benih mengembara','Mengaitkan ciri buah dan biji dengan cara pencaran.','Perhatikan bulu halus, rongga udara atau cangkuk.',`
Buah kelapa terapung. Agen pencaran utama?|Air|Api|Tanah
Biji ringan berbulu halus mudah dibawa oleh apa?|Angin|Batu|Haba
Buah bercangkuk boleh melekat pada apa untuk berpindah?|Bulu haiwan|Sinar matahari|Awan
Buah getah pecah lalu melontar biji. Cara pencaran?|Mekanisme letupan|Air|Haiwan`)
add('Litar mini','Membina litar tertutup dan memilih bahan penghubung.','Bateri, suis tertutup, penghubung logam dan mentol perlu membentuk laluan lengkap.',[['Kuprum','Kayu'],['Besi','Kertas kering'],['Aluminium','Getah'],['Keluli','Plastik']],([m,n])=>visual('circuit','Pilih antara '+m+' dan '+n+'. Pasang penghubung dan nyalakan mentol. Apakah bahan dan keadaan suis?',m+' · suis tertutup',[m,n],'Logam ini mengalirkan arus. Suis tertutup melengkapkan litar.'))
lab('Perubahan haba','Meramal pengembangan dan pengecutan apabila suhu berubah.','Kebanyakan bahan mengembang apabila dipanaskan.',`
Apa berlaku pada panjang rel besi apabila suhu meningkat?|Bertambah sedikit|Berkurang|Menjadi sifar
Mengapa ada ruang pengembangan pada jambatan?|Memberi ruang apabila bahan mengembang|Menambah jisim jambatan|Menyerap cahaya
Udara dalam belon fleksibel disejukkan pada tekanan hampir tetap. Saiz belon?|Mengecil|Membesar
Apakah fungsi termometer?|Mengukur suhu|Mengukur jisim|Mengukur masa`)
lab('Perubahan jirim','Menamakan proses perubahan keadaan air.','Kenal pasti keadaan awal dan akhir air.',`
Ais menjadi air. Proses apa?|Peleburan|Kondensasi|Pembekuan
Wap air membentuk titisan pada permukaan sejuk. Proses apa?|Kondensasi|Pendidihan|Peleburan
Lopak air mengecil pada hari panas. Proses apa?|Penyejatan|Pembekuan|Kondensasi
Air cecair menjadi ais. Proses apa?|Pembekuan|Penyejatan|Kondensasi`)
lab('Bumi berputar','Menjelaskan kejadian siang dan malam.','Bahagian Bumi yang menghadap Matahari menerima cahaya.',`
Apakah gerakan utama yang menyebabkan siang dan malam?|Putaran Bumi pada paksinya|Peredaran Bulan|Pergerakan awan
Satu putaran Bumi mengambil masa kira-kira berapa jam?|24|12|48
Bahagian Bumi membelakangi Matahari mengalami apa?|Malam|Siang
Bumi berputar dari arah mana ke mana?|Barat ke timur|Timur ke barat`)
// Tahun 6
lab('Mikroorganisma','Membezakan kesan tindakan mikroorganisma.','Ada yang berguna dan ada yang menyebabkan kerosakan.',`
Organisma apakah membantu doh roti mengembang?|Yis|Ikan|Cacing
Apakah yang menyebabkan roti lembap berkulat?|Pertumbuhan kulat|Pantulan cahaya|Tarikan magnet
Adakah semua bakteria memudaratkan?|Tidak|Ya
Berikan satu contoh makanan yang dibuat dengan bantuan bakteria baik.|Contohnya yogurt.`)
lab('Rangkaian tenaga','Menyusun pemindahan tenaga dalam rantai makanan.','Mulakan dengan pengeluar. Anak panah menunjuk ke arah pemakan.',`
Susun di sawah: ular, katak, padi, belalang.|>Padi|Belalang|Katak|Ular
Susun di padang: harimau, rumput, rusa.|>Rumput|Rusa|Harimau
Susun di laut: ikan kecil, fitoplankton, tuna, zooplankton.|>Fitoplankton|Zooplankton|Ikan kecil|Tuna
Apakah peranan rumput dalam rantai makanan?|Pengeluar|Pengguna`)
lab('Daya geseran','Memilih cara mengawal geseran.','Geseran menentang pergerakan relatif permukaan yang bersentuhan.',`
Cara mengurangkan geseran pada engsel pintu?|Letak pelincir|Tambah pasir|Kasarkan permukaan
Tapak kasut beralur bertujuan meningkatkan apa?|Cengkaman|Tarikan magnet|Keapungan
Permukaan manakah biasanya lebih menghalang blok kayu yang menggelongsor?|Kertas pasir|Kaca licin
Adakah brek basikal menggunakan geseran untuk memperlahankan roda?|Ya|Tidak`)
lab('Simpan lebih lama','Memadankan kaedah pengawetan makanan dengan mekanisme.','Mikroorganisma memerlukan keadaan yang sesuai untuk tumbuh.',`
Mengurangkan kandungan air dalam ikan dengan menjemur ialah kaedah apa?|Pengeringan|Penyejukbekuan|Pengetinan
Kaedah apakah memperlahankan pertumbuhan mikroorganisma melalui suhu rendah?|Pendinginan|Pengasinan|Pembungkusan vakum
Jeruk buah sering diawet dalam larutan apa?|Cuka atau gula|Minyak enjin|Air kosong sahaja
Adakah pembekuan semestinya membunuh semua mikroorganisma?|Tidak|Ya`)
lab('Gerhana di langit','Menjelaskan kedudukan relatif semasa gerhana.','Mulakan susunan dari Matahari. Jasad di tengah menghalang cahaya.',`
Gerhana Matahari. Susun dari Matahari: Bumi, Bulan, Matahari.|>Matahari|Bulan|Bumi
Gerhana Bulan. Susun dari Matahari: Bulan, Bumi, Matahari.|>Matahari|Bumi|Bulan
Semasa gerhana Bulan, bayang jasad manakah jatuh pada Bulan?|Bumi|Matahari|Marikh
Gerhana manakah boleh berlaku ketika fasa bulan purnama?|Gerhana Bulan|Gerhana Matahari`)
lab('Bangunan kukuh','Meramal kestabilan struktur berdasarkan tapak dan ketinggian.','Ubah satu ciri sahaja semasa membuat perbandingan.',`
Dua menara sama tinggi dan jisim. Tapak mana lebih stabil?|Lebih lebar|Lebih sempit
Dua bongkah seragam bertapak sama besar. Pilih yang lebih stabil.|Lebih rendah|Lebih tinggi
Uji kesan lebar tapak terhadap kestabilan. Apakah yang diubah?|Lebar tapak|Ketinggian|Jenis bahan
Cadangkan satu perubahan untuk menjadikan rak tinggi lebih stabil.|Lebarkan tapak atau rendahkan pusat graviti dengan meletakkan beban di bawah.`)
if(idx!==36)throw Error('Bilangan Sains salah')
export default out

