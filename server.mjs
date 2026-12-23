import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {homedir} from 'node:os'
import {join, extname} from 'node:path'
import {mkdirSync, readFileSync, statSync} from 'node:fs'
import {randomBytes, createHash, scryptSync, timingSafeEqual} from 'node:crypto'
import seed from './content/index.mjs'
import {fileURLToPath} from 'node:url'

const {env}=process, port=Number(env.PORT||4317), demo=env.GK_DEMO!=='0'
const home=env.GK_HOME||join(env.LOCALAPPDATA||homedir(),'GiliranKita')
const billplz=!!(!demo&&env.BILLPLZ_KEY&&env.BILLPLZ_COLLECTION&&env.GK_ORIGIN?.startsWith('https://'))
mkdirSync(home,{recursive:true,mode:0o700})
const db=new DatabaseSync(join(home,demo?'sandbox.sqlite':'live.sqlite'))
const run=(q,...args)=>db.prepare(q).run(...args)
const one=(q,...args)=>db.prepare(q).get(...args)
const all=(q,...args)=>db.prepare(q).all(...args)
const tx=f=>{
 db.exec('BEGIN IMMEDIATE')
 try{const result=f();db.exec('COMMIT');return result}
 catch(e){db.exec('ROLLBACK');throw e}
}
const json=JSON.stringify, now=Date.now, day=86400000
const uid=()=>randomBytes(24).toString('hex')
const digest=t=>createHash('sha256').update(t).digest('hex')
function check(test,message='Maklumat tidak sah.',status=400){
 if(!test)throw Object.assign(new Error(message),{status})
}
function str(x,max=120,min=1){
 check(typeof x==='string'&&x.trim().length>=min&&x.length<=max,'Sila semak medan dan panjang teks.')
 return x.trim()
}
function mail(x){
 const email=str(x,240).toLowerCase()
 check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),'E-mel tidak sah.')
 return email
}
function validPassword(p){
 check(typeof p==='string'&&p.length>=8&&p.length<=256,'Kata laluan perlu 8 hingga 256 aksara.')
 return p
}
function hash(password,salt=uid()){
 return salt+':'+scryptSync(validPassword(password),salt,64).toString('hex')
}
function integer(n,min,max){
 check(Number.isSafeInteger(n)&&n>=min&&n<=max,'Nilai angka tidak sah.')
 return n
}
function audit(user,action,target=''){
 run('INSERT INTO log(actor,action,target,at) VALUES (?,?,?,?)',user?.email||'system',action,String(target),now())
}
db.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000')
if(one('PRAGMA user_version').user_version<1)tx(()=>db.exec(`
CREATE TABLE users(id INTEGER PRIMARY KEY,name TEXT,email TEXT NOT NULL UNIQUE,role TEXT NOT NULL DEFAULT 'teacher',
 pass TEXT NOT NULL, disabled INTEGER DEFAULT 0, data TEXT NOT NULL DEFAULT '{}', at INTEGER);
CREATE TABLE tokens(hash TEXT PRIMARY KEY,user INTEGER REFERENCES users,kind TEXT,expires INTEGER);
CREATE TABLE plans(id TEXT PRIMARY KEY,name TEXT,price INTEGER,days INTEGER,seats INTEGER,version INTEGER DEFAULT 1);
CREATE TABLE vouchers(code TEXT PRIMARY KEY, percent INTEGER, expires INTEGER);
CREATE TABLE orders(id INTEGER PRIMARY KEY,user INTEGER NOT NULL REFERENCES users,plan TEXT REFERENCES plans,name TEXT,version INTEGER,
 subject TEXT,year INTEGER,price INTEGER,days INTEGER,seats INTEGER,voucher TEXT,method TEXT,
 at INTEGER,paidAt INTEGER,until INTEGER,status TEXT DEFAULT 'pending',bill TEXT UNIQUE,url TEXT);
CREATE TABLE seats(id INTEGER REFERENCES orders,email TEXT, PRIMARY KEY(id,email));
CREATE TABLE packs(id TEXT NOT NULL,revision INTEGER NOT NULL,body TEXT,status TEXT,author TEXT,reviewer TEXT,at INTEGER,publishAt INTEGER,PRIMARY KEY(id,revision));
CREATE TABLE issues(id INTEGER PRIMARY KEY,user INTEGER REFERENCES users,lesson TEXT,message TEXT,at INTEGER,closed INTEGER DEFAULT 0);
CREATE TABLE news(id INTEGER PRIMARY KEY,title TEXT,body TEXT,at INTEGER);
CREATE TABLE log(id INTEGER PRIMARY KEY, actor TEXT,action TEXT,target TEXT,at INTEGER);
CREATE TABLE events(user INTEGER REFERENCES users,lesson TEXT,type TEXT,at INTEGER);
CREATE TABLE files(id INTEGER PRIMARY KEY,name TEXT,mime TEXT,size INTEGER,bytes BLOB);
CREATE INDEX orders_by_user ON orders(user);
CREATE INDEX sessions ON tokens(user);
PRAGMA user_version=1;
`))
tx(()=>{
 for(const [id,name,price,seats] of [
  ['subject','Satu subjek',1900,1],['year','Satu tahun',3900,1],
  ['all','Semua tahun',7900,1],['pro','Cikgu Premium',11900,1],['school','Sekolah',49900,30]
 ])run('INSERT OR IGNORE INTO plans(id,name,price,days,seats) VALUES (?,?,?,365,?)',id,name,price,seats)
 const add=db.prepare("INSERT OR IGNORE INTO packs(id,revision,body,status,author,at) VALUES (?,1,?,'draft','seed',?)")
 for(const item of seed)add.run(String(item.id),json({...item,id:String(item.id)}),now())
})

if(process.argv[2]==='owner'){
 const email=mail(process.argv[3]),pass=hash(env.GK_PASSWORD)
 tx(()=>{
   run("INSERT INTO users(email,name,pass,role,at) VALUES (?,'Pemilik',?,'owner',?) ON CONFLICT(email) DO UPDATE SET pass=excluded.pass, role='owner',disabled=0",email,pass,now())
   run('DELETE FROM tokens WHERE user=(SELECT id FROM users WHERE email=?)',email)
   audit(null,'owner-cli',email)
 })
 console.log('Pemilik dikemas kini.',demo?'Demo':'Live')
 process.exit(0)
}
if(process.argv[2]==='backup'){
 const dest=join(home,'backup-'+now()+'.sqlite')
 run('VACUUM INTO ?',dest);console.log(dest);process.exit(0)
}
if(process.argv[2]==='seed'){
 console.log(one('SELECT count(*) AS total FROM packs'));process.exit(0)
}

function members(id){return all('SELECT email FROM seats WHERE id=?',id).map(x=>x.email)}
function ordersFor(u){
 if(!u)return []
 return all('SELECT * FROM orders WHERE user=? ORDER BY id DESC',u.id).map(o=>({...o,members:members(o.id)}))
}
function rights(u){
 if(!u)return []
 return all("SELECT o.* FROM orders o WHERE (o.user=? OR o.id IN (SELECT id FROM seats WHERE email=?)) AND status='paid' AND until>?",u.id,u.email,now())
}
function access(p,u,licenses){
 if(p.free||['owner','editor','reviewer'].includes(u?.role))return {access:true,until:null}
 const until=Math.max(0,...licenses.filter(o=>(!o.year||o.year===p.year)&&(!o.subject||o.subject===p.subject)).map(o=>o.until))
 return {access:!!until,until:until||null}
}
function publish(id,revision){
 run("UPDATE packs SET status='archived' WHERE id=? AND status='published'",id)
 run("UPDATE packs SET status='published',publishAt=NULL WHERE id=? AND revision=?",id,revision)
}
function schedule(){
 const due=all("SELECT id,revision FROM packs WHERE status='approved' AND publishAt<=? ORDER BY publishAt",now())
 if(due.length)tx(()=>{for(const p of due){publish(p.id,p.revision);audit(null,'scheduled',p.id+' v'+p.revision)}})
}
function unpack(row){
 const {body,...fields}=row
 return {...JSON.parse(body),...fields}
}
function catalogue(id){
 const where=demo?"status!='archived'":"status='published'"
 const rows=all('SELECT * FROM packs WHERE '+where+(id?' AND id=?':'')+' ORDER BY revision',...(id?[id]:[]))
 const items=new Map()
 for(const row of rows)items.set(row.id,unpack(row))
 return [...items.values()]
}
function visible(p,u,licenses){
 const {rounds,exit,author,reviewer,hint,...meta}=p
 // Expose only indexed catalogue fields before a grant.
 return Object.fromEntries([...Object.entries(meta).filter(([k])=>[
 'id','revision','status','title','year','stream','streams','subject','objective','language','medium','curriculum','topic','minutes','free','engine','level','skill','tags','duration','standard','source','page','icon','image','category','type','description'
 ].includes(k)),...Object.entries(access(p,u,licenses))])
}
function findPack(id){
 const p=catalogue(str(id))[0]
 check(p,'Aktiviti tiada.',404);return p
}
function getOrder(id){
 const o=one('SELECT * FROM orders WHERE id=?',Number(id))
 check(o,'Pesanan tiada.',404);return o
}
function settle(o,success,user){
 const status=success?'paid':'failed'
 if(o.status===status)return
 check(o.status==='pending','Status pesanan telah berubah.',409)
 const at=now()
 run('UPDATE orders SET status=?,paidAt=?,until=? WHERE id=?',status,success?at:null,success?at+o.days*day:null,o.id)
 audit(user,o.method+'-'+status,o.id)
}
function order(u,b){
 const p=one('SELECT * FROM plans WHERE id=?',str(b.plan))
 check(p,'Pelan tidak sah.')
 const method=b.method||(demo?'demo':'manual')
 check(method==='manual'||(method==='demo'&&demo)||(method==='billplz'&&billplz),'Kaedah tidak tersedia.')
 const year=['subject','year'].includes(p.id)?integer(Number(b.year),1,6):null
 const subject=p.id==='subject'?str(b.subject):null
 if(year)check(catalogue().some(x=>x.year===year&&(!subject||x.subject===subject)),'Tiada bahan untuk pilihan ini.')
 const voucher=str(b.voucher||'',40,0).toUpperCase()
 const v=voucher&&one('SELECT * FROM vouchers WHERE code=? AND expires>?',voucher,now())
 check(!voucher||v,'Baucar tidak sah atau tamat tempoh.')
 const price=Math.round(p.price*(100-(v?.percent||0))/100)
 check(method!=='billplz'||price>=100,'Bayaran minimum RM1.')
 const id=run('INSERT INTO orders(user,plan,name,version,subject,year,price,days,seats,voucher,method,at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',u.id,p.id,p.name,p.version,subject,year,price,p.days,p.seats,voucher,method,now()).lastInsertRowid
 audit(u,'order',id)
 return {order:{...getOrder(id),members:[]}}
}
async function provider(path='',body){
 check(billplz,'Tiada konfigurasi pembayaran.',503)
 const response=await fetch('https://www.billplz.com/api/v3/bills'+path,{
  method:body?'POST':'GET',redirect:'error',signal:AbortSignal.timeout(10000),
  headers:{Authorization:'Basic '+Buffer.from(env.BILLPLZ_KEY+':').toString('base64')},
  body:body?new URLSearchParams(body):undefined
 })
 check(response.ok,'Gerbang bayaran tidak tersedia.',502)
 return response.json()
}
const inflight=new Set()
async function hosted(o,u){
 check(o.user===u.id&&o.method==='billplz'&&o.status==='pending'&&billplz)
 if(o.url)return {url:o.url}
 check(!inflight.has(o.id),'Bil sedang diproses.',409)
 inflight.add(o.id)
 try{
  const bill=await provider('',{collection_id:env.BILLPLZ_COLLECTION,email:u.email,name:u.name,amount:String(o.price),
   description:'Giliran Kita '+o.id,callback_url:env.GK_ORIGIN+'/api/billplz',redirect_url:env.GK_ORIGIN+'/'})
  check(bill.id&&/^https:\/\/([\w-]+\.)*billplz\.com\//.test(bill.url),'Bil tidak sah.',502)
  run('UPDATE orders SET bill=?,url=? WHERE id=?',bill.id,bill.url,o.id)
  return {url:bill.url}
 }finally{inflight.delete(o.id)}
}
async function callback(raw){
 check(billplz,'Tiada konfigurasi.',404)
 const id=str(new URLSearchParams(raw).get('id'))
 const o=one("SELECT * FROM orders WHERE bill=? AND method='billplz'",id)
 check(o,'Pesanan tiada.',404)
 if(o.status!=='pending')return
 // Treat notification only as a wakeup. Verify authoritative payment with server credentials.
 const b=await provider('/'+encodeURIComponent(id))
 check(b.id===id&&b.collection_id===env.BILLPLZ_COLLECTION&&Number(b.amount)===o.price)
 if(b.paid===true&&b.state==='paid'&&Number(b.paid_amount)===o.price)tx(()=>settle(getOrder(o.id),true,null))
}

if(process.argv[2]==='reset'){
 const email=mail(process.argv[3]),pass=hash(env.GK_PASSWORD)
 tx(()=>{
   check(run('UPDATE users SET pass=? WHERE email=?',pass,email).changes)
   run('DELETE FROM tokens WHERE user=(SELECT id FROM users WHERE email=?)',email)
   audit(null,'reset-cli',email)
 })
 console.log('Kata laluan dikemas kini.');process.exit(0)
}

function validate(p){
 check(p&&typeof p==='object'&&!Array.isArray(p))
 check(/^[\w-]{1,90}$/.test(p.id),'ID aktiviti tidak sah.')
 for(const k of ['subject','title','objective','hint','language','stream','curriculum'])str(p[k],3000)
 integer(p.year,1,6);integer(p.minutes,1,180);check(typeof p.free==='boolean')
 check(Array.isArray(p.rounds)&&p.rounds.length>=3,'Perlu tiga pusingan.')
 for(const r of [...p.rounds,p.exit]){
  check(r,'Soalan penutup diperlukan.');str(r.q,4000);str(r.a,4000)
  if(r===p.exit)continue
  if(r.options)check(Array.isArray(r.options)&&r.options.length>1&&r.options.includes(r.a)&&r.options.every(x=>typeof x==='string'&&x.trim()),'Pilihan atau kunci tidak sah.')
  if(r.order)check(Array.isArray(r.order)&&r.order.length>1&&r.order.every(x=>typeof x==='string'&&x.trim()),'Urutan tidak sah.')
  if(!r.options&&!r.order&&!r.open)check(p.engine||r.kind||r.type,'Tentukan jenis aktiviti.')
 }
 const body=json(p)
 check(!/(?:<\s*[/!a-z]|javascript\s*:|__proto__)/i.test(body),'HTML atau skrip tidak dibenarkan.')
 check(body.length<150000)
}
function draft(p,u,expected){
 validate(p)
 const v=one('SELECT max(revision) n FROM packs WHERE id=?',p.id).n||0
 check(v===expected,'ID sudah digunakan atau versi baharu wujud. Muat semula.',409)
 run("INSERT INTO packs(id,revision,body,status,author,at) VALUES (?,?,?,'draft',?,?)",p.id,v+1,json(p),u.email,now())
 audit(u,'draft',p.id+' v'+(v+1))
}
function adminApi(u,b){
 const owner=u.role==='owner',can=(...roles)=>check(owner||roles.includes(u.role),'Akses terhad.',403)
 can('editor','reviewer','support')
 const editorial=owner||['editor','reviewer'].includes(u.role)
 switch(b.op){
 case undefined:{
  return {
   users:owner?all('SELECT id,name,email,role,disabled,at FROM users ORDER BY id DESC'):[],
   orders:owner?all('SELECT o.*,u.email FROM orders o JOIN users u ON o.user=u.id ORDER BY o.id DESC').map(o=>({...o,members:members(o.id)})):[],
   vouchers:owner?all('SELECT * FROM vouchers'):[],
   issues:owner||u.role==='support'?all('SELECT i.*,u.email FROM issues i JOIN users u ON i.user=u.id ORDER BY i.id DESC'):[],
   log:owner?all('SELECT * FROM log ORDER BY id DESC LIMIT 500'):[],
   packs:editorial?all("SELECT id,revision,status,author,reviewer,at,publishAt,json_extract(body,'$.title') title,json_extract(body,'$.subject') subject,json_extract(body,'$.year') year FROM packs ORDER BY at DESC,id,revision DESC"):[],
   stats:all("SELECT lesson, SUM(type='start') starts, SUM(type='complete') completions,SUM(type='download') downloads,count(distinct user) teachers FROM events GROUP BY lesson ORDER BY starts DESC"),
   repeat:one("SELECT count(*) n FROM (SELECT user FROM events WHERE user IS NOT NULL AND type='start' GROUP BY user HAVING count(distinct date(at/1000,'unixepoch','+8 hours'))>1)").n,
   media:editorial?all('SELECT id,name,mime,size FROM files'):[],
   plans:all('SELECT * FROM plans'),announcements:all('SELECT * FROM news ORDER BY id DESC')
  }
 }
 case 'user':{
  can()
  check(['teacher','editor','reviewer','support'].includes(b.role))
  check(run("UPDATE users SET role=?,disabled=? WHERE id=? AND role!='owner'",b.role,Number(!!b.disabled),b.id).changes)
  run('DELETE FROM tokens WHERE user=?',b.id);break
 }
 case 'plan':
  can()
  check(run("UPDATE plans SET name=?,price=?,days=?,seats=?,version=version+1 WHERE id=?",str(b.name),integer(b.price,100,99999999),integer(b.days,1,3650),b.id==='school'?integer(b.seats,2,999):1,b.id).changes);break
 case 'voucher':
  can()
  if(b.remove)run('DELETE FROM vouchers WHERE code=?',b.code)
  else run('INSERT OR REPLACE INTO vouchers VALUES (?,?,?)',str(b.code,40).toUpperCase(),integer(b.percent,1,99),integer(b.expires,now(),Number.MAX_SAFE_INTEGER))
  break
 case 'payment':{
  can()
  const o=getOrder(b.id)
  if(b.action==='refund'){
   check(o.status==='paid')
   run("UPDATE orders SET status='refunded',until=? WHERE id=?",now(),o.id)
  }else if(b.action==='extend'){
   check(o.status==='paid')
   run('UPDATE orders SET until=? WHERE id=?',Math.max(now(),o.until)+integer(b.days,1,3650)*day,o.id)
  }else{
   check(o.method==='manual'&&['accept','decline'].includes(b.action))
   settle(o,b.action==='accept',u)
  }
  break
 }
 case 'news':
  can()
  if(b.remove)run('DELETE FROM news WHERE id=?',b.id)
  else run('INSERT INTO news(title,body,at) VALUES(?,?,?)',str(b.title),str(b.body,1500),now());break
 case 'issue':
  can('support')
  run('UPDATE issues SET closed=? WHERE id=?',Number(b.closed===true),b.id);break
 case 'media':{
  can('editor')
  if(b.remove){run('DELETE FROM files WHERE id=?',b.id);break}
  check(['image/png','image/jpeg','image/webp','audio/mpeg','audio/wav'].includes(b.mime))
  const bytes=Buffer.from(str(b.base64,2700000),'base64')
  check(bytes.length&&bytes.length<=2000000,'Fail melebihi 2 MB.')
  run('INSERT INTO files(name,mime,size,bytes) VALUES(?,?,?,?)',str(b.name),b.mime,bytes.length,bytes)
  break
 }
 case 'read':{
  can('editor','reviewer')
  const p=one('SELECT * FROM packs WHERE id=? AND revision=?',b.id,b.revision)
  check(p);return {pack:JSON.parse(p.body)}
 }
 case 'export':
  can('editor','reviewer')
  return {packs:all('SELECT body FROM packs p WHERE revision=(SELECT max(revision) FROM packs q WHERE q.id=p.id)').map(r=>JSON.parse(r.body))}
 case 'draft':
  can('editor')
  draft(b.pack,u,b.expected||0);return {}
 case 'import':{
  can('editor')
  check(Array.isArray(b.packs)&&b.packs.length>0&&b.packs.length<=500)
  const seen=new Set()
  for(const p of b.packs){
    validate(p)
    check(!seen.has(p.id)&&!one('SELECT 1 FROM packs WHERE id=?',p.id),'ID berulang: '+p.id)
    seen.add(p.id)
    if(!b.dry)draft(p,u,0)
  }
  return {total:b.packs.length}
 }
 case 'transition':{
  const p=one('SELECT * FROM packs WHERE id=? AND revision=?',b.id,b.revision)
  const next=b.status
  check(p&&({draft:['review','archived'],review:['approved','draft'],approved:['published','archived'],published:['archived']}[p.status]||[]).includes(next),'Peralihan tidak sah.')
  let reviewer=p.reviewer,at=null
  if(next==='approved'||next==='draft'){
    can('reviewer')
    if(next==='approved'){
     const pack=JSON.parse(p.body)
     validate(pack)
     check(p.author!==u.email||demo,'Perlu penyemak lain.')
     check(pack.standard&&/^https:\/\//.test(pack.source)&&pack.page&&b.checked===true,'Semak kandungan, standard, halaman dan URL sumber.')
     reviewer=u.email
    }
  }else if(next==='review')can('editor')
  else can()
  if(next==='published'&&b.publishAt){
   at=integer(b.publishAt,now(),Number.MAX_SAFE_INTEGER)
  }else if(next==='published')publish(p.id,p.revision)
  run('UPDATE packs SET status=?,reviewer=?,publishAt=? WHERE id=? AND revision=?',at?'approved':next,reviewer,at,p.id,p.revision)
  break
 }
 default:check(false)
 }
 audit(u,b.op+' '+(b.action||b.status||(b.remove?'remove':'save')),b.id||b.code||b.name||b.title||'')
 return {}
}
function session(user,res){
 const secret=uid()
 run('INSERT INTO tokens VALUES (?,?,?,?)',digest(secret),user.id,'session',now()+14*day)
 res.setHeader('Set-Cookie','gk='+secret+'; HttpOnly; Path=/; SameSite=Lax; Max-Age=1209600'+(env.GK_ORIGIN?.startsWith('https://')?'; Secure':''))
 return {user:{id:user.id,name:user.name,email:user.email,role:user.role}}
}
function post(u,key,res,action,b){
 switch(action){
 case 'register':{
   const email=mail(b.email)
   check(!one('SELECT 1 FROM users WHERE email=?',email),'Alamat e-mel telah didaftarkan.',409)
   run('INSERT INTO users(name,email,pass,at) VALUES(?,?,?,?)',str(b.name,80),email,hash(b.password),now())
   return session(one('SELECT * FROM users WHERE email=?',email),res)
 }
 case 'login':{
   const row=one('SELECT * FROM users WHERE email=?',mail(b.email))
   const match=hash(b.password,row?.pass.split(':')[0])
   check(row&&!row.disabled&&timingSafeEqual(Buffer.from(match),Buffer.from(row.pass)),'E-mel atau kata laluan salah.',401)
   return session(row,res)
 }
 case 'logout':
   run('DELETE FROM tokens WHERE hash=?',key)
   res.setHeader('Set-Cookie','gk=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax')
   return {}
 case 'forgot':{
   const row=one("SELECT id FROM users WHERE email=? AND role='teacher' AND disabled=0",mail(b.email))
   if(!row||!demo||env.GK_ORIGIN)return {}
   const token=uid()
   run("DELETE FROM tokens WHERE user=? AND kind='reset'",row.id)
   run('INSERT INTO tokens VALUES(?,?,?,?)',digest(token),row.id,'reset',now()+900000)
   return {token}
 }
 case 'reset':{
   const row=one("SELECT user FROM tokens WHERE hash=? AND kind='reset' AND expires>?",digest(str(b.token)),now())
   check(row,'Kod tidak sah atau tamat tempoh.')
   run('UPDATE users SET pass=? WHERE id=?',hash(b.password),row.user)
   run('DELETE FROM tokens WHERE user=?',row.user)
   return {}
 }
 case 'event':{
   check(['start','complete','download'].includes(b.type))
   const p=findPack(b.lesson)
   check(access(p,u,rights(u)).access,'Tiada akses.',403)
   run('INSERT INTO events VALUES(?,?,?,?)',u?.id||null,p.id,b.type,now());return {}
 }
 }
 check(u,'Sila log masuk.',401)
 switch(action){
 case 'save':
   check(b.data&&typeof b.data==='object'&&!Array.isArray(b.data)&&json(b.data).length<=1000000)
   run('UPDATE users SET data=? WHERE id=?',json(b.data),u.id);return {}
 case 'order':return order(u,b)
 case 'pay':{
   const o=getOrder(b.id)
   check(o.user===u.id&&o.method==='demo'&&demo&&typeof b.success==='boolean','Bayaran tidak dibenarkan.',403)
   settle(o,b.success,u);return {order:getOrder(o.id)}
 }
 case 'seat':{
   const o=getOrder(b.id), email=mail(b.email)
   check((o.user===u.id||u.role==='owner')&&o.status==='paid'&&o.until>now()&&o.plan==='school','Lesen tidak sah.',403)
   const teacher=one('SELECT * FROM users WHERE email=?',email)
   check(teacher?.id!==o.user)
   if(b.remove)run('DELETE FROM seats WHERE id=? AND email=?',o.id,email)
   else{
    check(teacher&&!teacher.disabled,'Sila daftar akaun guru dahulu.')
    check(!members(o.id).includes(email)&&members(o.id).length<o.seats-1,'E-mel berulang atau tempat penuh.')
    run('INSERT INTO seats VALUES(?,?)',o.id,email)
   }
   audit(u,b.remove?'seat-remove':'seat-add',o.id);return {}
 }
 case 'report':
   run('INSERT INTO issues(user,lesson,message,at) VALUES (?,?,?,?)',u.id,str(b.lesson||'',120,0),str(b.message,2000),now());return {}
 case 'admin':return adminApi(u,b)
 default:check(false,'Tiada laluan.',404)
 }
}


const dir=fileURLToPath(new URL('./public/',import.meta.url))
const mimes={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff','.webmanifest':'application/manifest+json','.json':'application/json','.webp':'image/webp','.ico':'image/x-icon','.mp3':'audio/mpeg','.wav':'audio/wav','.ttf':'font/ttf'}
const attempts=new Map()
const http=createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','same-origin')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")
 res.setHeader('Cache-Control','no-store')
 const reply=(x={},status=200)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(json({ok:status===200,...x}))}
 try{
  const host=req.headers.host
  check(['localhost:'+port,'127.0.0.1:'+port,'[::1]:'+port,env.GK_ORIGIN&&new URL(env.GK_ORIGIN).host].filter(Boolean).includes(host),'Alamat pelayan tidak sah.',403)
  const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
  if(!path.startsWith('/api/')){
    check(req.method==='GET'||req.method==='HEAD')
    check(/^\/[\w./-]*$/.test(path)&&!path.includes('..'))
    const suffix=extname(path).toLowerCase()
    const asset=suffix?path:'/index.html'
    const type=mimes[extname(asset)]
    check(type&&statSync(join(dir,asset),{throwIfNoEntry:false})?.isFile(),'Fail tidak dijumpai.',404)
    res.setHeader('Content-Type',type)
    res.setHeader('Cache-Control','no-cache')
    return res.end(readFileSync(join(dir,asset)))
  }
  const action=path.slice(5)
  let raw=''
  if(req.method==='POST'){
   if(action!=='billplz'){
    check(!req.headers.origin||[env.GK_ORIGIN,'http://'+host].includes(req.headers.origin),'Asal tidak sah.',403)
    check(req.headers['content-type']?.split(';')[0]==='application/json','Format JSON diperlukan.',415)
   }
   const chunks=[];let bytes=0
   for await(const c of req){bytes+=c.length;check(bytes<3200000,'Fail terlalu besar.',413);chunks.push(c)}
   raw=Buffer.concat(chunks).toString()
   if(action==='billplz'){await callback(raw);return reply()}
   if(['login','register','reset','forgot'].includes(action)){
    const key=(env.GK_ORIGIN?req.headers['x-real-ip']:null)||req.socket.remoteAddress
    const times=(attempts.get(key)||[]).filter(t=>t>now()-60000)
    check(times.length<20,'Sila cuba semula sebentar lagi.',429)
    attempts.set(key,[...times,now()])
   }
  }
  schedule()
  const key=digest(req.headers.cookie?.match(/(?:^|;\s*)gk=([a-f0-9]{48})(?:;|$)/)?.[1]||'')
  const u=one("SELECT u.* FROM users u INNER JOIN tokens t ON u.id=t.user WHERE t.hash=? AND t.expires>? AND t.kind='session' AND u.disabled=0",key,now())
  if(req.method==='GET'){
    if(action==='state'){
      const grants=rights(u)
      return reply({user:u?{id:u.id,name:u.name,email:u.email,role:u.role}:null,lessons:catalogue().map(p=>visible(p,u,grants)),
       plans:all('SELECT * FROM plans'),orders:ordersFor(u),data:u?JSON.parse(u.data):{},announcements:all('SELECT * FROM news ORDER BY id DESC'),demo,billplz,
       grants:grants.map(({plan,year,subject,until})=>({plan,year,subject,until}))})
    }
    if(action.startsWith('lesson/')){
      const p=findPack(action.slice(7))
      const entitlement=access(p,u,rights(u))
      check(entitlement.access,'Lesen diperlukan.',403)
      const {author,reviewer,...pack}=p
      return reply({...pack,...entitlement})
    }
    if(action.startsWith('media/')){
      const f=one('SELECT mime,bytes FROM files WHERE id=?',Number(action.slice(6)))
      check(f,'Fail tidak dijumpai.',404)
      res.setHeader('Content-Type',f.mime)
      res.setHeader('Content-Security-Policy',"default-src 'none'; sandbox")
      return res.end(f.bytes)
    }
    check(false,'Tiada laluan.',404)
  }
  check(req.method==='POST','Kaedah tidak sah.',405)
  let b
  try{b=JSON.parse(raw||'{}')}catch{check(false)}
  check(b&&typeof b==='object')
  if(action==='hosted'){check(u,'Sila log masuk.',401);return reply(await hosted(getOrder(b.id),u))}
  return reply(tx(()=>post(u,key,res,action,b)))
 }catch(e){
  if(!e.status)console.error(e.message)
  reply({error:e.status?e.message:'Ralat pelayan.'},e.status||500)
 }
})
http.listen(port,'127.0.0.1',()=>console.log('Giliran Kita http://127.0.0.1:'+port+' '+(demo?'demo':'live')))

