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
function integer(n,min,max){
 check(Number.isSafeInteger(n)&&n>=min&&n<=max,'Nilai angka tidak sah.')
 return n
}
async function audit(user,action,target=''){
 await run('INSERT INTO log(actor,action,target,at) VALUES (?,?,?,?)',user?.email||'system',action,String(target),now())
}
async function members(id){return (await all('SELECT email FROM seats WHERE id=?',id)).map(x=>x.email)}
async function ordersFor(u){
 if(!u)return []
 return await withSeats(await all('SELECT * FROM orders WHERE user=? ORDER BY id DESC',u.id))
}
async function rights(u){
 if(!u)return []
 return await all("SELECT o.* FROM orders o WHERE (o.user=? OR o.id IN (SELECT id FROM seats WHERE email=?)) AND status='paid' AND until>?",u.id,u.email,now())
}
function access(p,u,licenses){
 if(p.free||['owner','editor','reviewer'].includes(u?.role))return {access:true,until:null}
 const until=Math.max(0,...licenses.filter(o=>(!o.year||o.year===p.year)&&(!o.subject||o.subject===p.subject)).map(o=>o.until))
 return {access:!!until,until:until||null}
}
async function publish(id,revision){
 await run("UPDATE packs SET status='archived' WHERE id=? AND status='published'",id)
 await run("UPDATE packs SET status='published',publishAt=NULL WHERE id=? AND revision=?",id,revision)
}
async function schedule(){
 const due=await all("SELECT id,revision FROM packs WHERE status='approved' AND publishAt<=? ORDER BY publishAt",now())
 if(due.length){for(const p of due){await publish(p.id,p.revision);await audit(null,'scheduled',p.id+' v'+p.revision)}}
}
function unpack(row){
 const {body,...fields}=row
 return {...JSON.parse(body),...fields}
}
async function catalogue(id){
 const where=demo?"status!='archived'":"status='published'"
 const rows=await all('SELECT * FROM packs WHERE '+where+(id?' AND id=?':'')+' ORDER BY revision',...(id?[id]:[]))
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
async function findPack(id){
 const p=(await catalogue(str(id)))[0]
 check(p,'Aktiviti tiada.',404);return p
}
async function getOrder(id){
 const o=await one('SELECT * FROM orders WHERE id=?',Number(id))
 check(o,'Pesanan tiada.',404);return o
}
async function settle(o,success,user){
 const status=success?'paid':'failed'
 if(o.status===status)return
 check(o.status==='pending','Status pesanan telah berubah.',409)
 const at=now()
 await run('UPDATE orders SET status=?,paidAt=?,until=? WHERE id=?',status,success?at:null,success?at+o.days*day:null,o.id)
 await audit(user,o.method+'-'+status,o.id)
}
async function order(u,b){
 const p=await one('SELECT * FROM plans WHERE id=?',str(b.plan))
 check(p,'Pelan tidak sah.')
 const method=b.method||(demo?'demo':'manual')
 check(method==='manual'||(method==='demo'&&demo)||(method==='billplz'&&billplz),'Kaedah tidak tersedia.')
 const year=['subject','year'].includes(p.id)?integer(Number(b.year),1,6):null
 const subject=p.id==='subject'?str(b.subject):null
 if(year)check((await catalogue()).some(x=>x.year===year&&(!subject||x.subject===subject)),'Tiada bahan untuk pilihan ini.')
 const voucher=str(b.voucher||'',40,0).toUpperCase()
 const v=voucher&&await one('SELECT * FROM vouchers WHERE code=? AND expires>?',voucher,now())
 check(!voucher||v,'Baucar tidak sah atau tamat tempoh.')
 const price=Math.round(p.price*(100-(v?.percent||0))/100)
 check(method!=='billplz'||price>=100,'Bayaran minimum RM1.')
 const id=(await run('INSERT INTO orders(user,plan,name,version,subject,year,price,days,seats,voucher,method,at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',u.id,p.id,p.name,p.version,subject,year,price,p.days,p.seats,voucher,method,now())).lastInsertRowid
 await audit(u,'order',id)
 return {order:{...await getOrder(id),members:[]}}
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
  await run('UPDATE orders SET bill=?,url=? WHERE id=?',bill.id,bill.url,o.id)
  return {url:bill.url}
 }finally{inflight.delete(o.id)}
}
async function callback(raw){
 check(billplz,'Tiada konfigurasi.',404)
 const id=str(new URLSearchParams(raw).get('id'))
 const o=await one("SELECT * FROM orders WHERE bill=? AND method='billplz'",id)
 check(o,'Pesanan tiada.',404)
 if(o.status!=='pending')return
 // Treat notification only as a wakeup. Verify authoritative payment with server credentials.
 const b=await provider('/'+encodeURIComponent(id))
 check(b.id===id&&b.collection_id===env.BILLPLZ_COLLECTION&&Number(b.amount)===o.price)
 if(b.paid===true&&b.state==='paid'&&Number(b.paid_amount)===o.price)await settle(await getOrder(o.id),true,null)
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
async function draft(p,u,expected){
 validate(p)
 const v=(await one('SELECT max(revision) n FROM packs WHERE id=?',p.id)).n||0
 check(v===expected,'ID sudah digunakan atau versi baharu wujud. Muat semula.',409)
 await run("INSERT INTO packs(id,revision,body,status,author,at) VALUES (?,?,?,'draft',?,?)",p.id,v+1,json(p),u.email,now())
 await audit(u,'draft',p.id+' v'+(v+1))
}
async function adminApi(u,b){
 const owner=u.role==='owner',can=(...roles)=>check(owner||roles.includes(u.role),'Akses terhad.',403)
 can('editor','reviewer','support')
 const editorial=owner||['editor','reviewer'].includes(u.role)
 switch(b.op){
 case undefined:{
  return {
   users:owner?await all('SELECT id,name,email,role,disabled,at FROM users ORDER BY id DESC'):[],
   orders:owner?await withSeats(await all('SELECT o.*,u.email FROM orders o JOIN users u ON o.user=u.id ORDER BY o.id DESC')):[],
   vouchers:owner?await all('SELECT * FROM vouchers'):[],
   issues:owner||u.role==='support'?await all('SELECT i.*,u.email FROM issues i JOIN users u ON i.user=u.id ORDER BY i.id DESC'):[],
   log:owner?await all('SELECT * FROM log ORDER BY id DESC LIMIT 500'):[],
   packs:editorial?await all("SELECT id,revision,status,author,reviewer,at,publishAt,json_extract(body,'$.title') title,json_extract(body,'$.subject') subject,json_extract(body,'$.year') AS year FROM packs ORDER BY at DESC,id,revision DESC"):[],
   stats:await all("SELECT lesson, SUM(type='start') starts, SUM(type='complete') completions,SUM(type='download') downloads,count(distinct user) teachers FROM events GROUP BY lesson ORDER BY starts DESC"),
   repeat:(await one("SELECT count(*) n FROM (SELECT user FROM events WHERE user IS NOT NULL AND type='start' GROUP BY user HAVING count(distinct date(at/1000,'unixepoch','+8 hours'))>1)")).n,
   media:editorial?await all('SELECT id,name,mime,size FROM files'):[],
   plans:await all('SELECT * FROM plans'),announcements:await all('SELECT * FROM news ORDER BY id DESC')
  }
 }
 case 'user':{
  can()
  check(['teacher','editor','reviewer','support'].includes(b.role))
  check((await run("UPDATE users SET role=?,disabled=? WHERE id=? AND role!='owner'",b.role,Number(!!b.disabled),b.id)).changes)
  await run('DELETE FROM tokens WHERE user=?',b.id);break
 }
 case 'plan':
  can()
  check((await run("UPDATE plans SET name=?,price=?,days=?,seats=?,version=version+1 WHERE id=?",str(b.name),integer(b.price,100,99999999),integer(b.days,1,3650),b.id==='school'?integer(b.seats,2,999):1,b.id)).changes);break
 case 'voucher':
  can()
  if(b.remove)await run('DELETE FROM vouchers WHERE code=?',b.code)
  else await run('INSERT OR REPLACE INTO vouchers VALUES (?,?,?)',str(b.code,40).toUpperCase(),integer(b.percent,1,99),integer(b.expires,now(),Number.MAX_SAFE_INTEGER))
  break
 case 'payment':{
  can()
  const o=await getOrder(b.id)
  if(b.action==='refund'){
   check(o.status==='paid')
   await run("UPDATE orders SET status='refunded',until=? WHERE id=?",now(),o.id)
  }else if(b.action==='extend'){
   check(o.status==='paid')
   await run('UPDATE orders SET until=? WHERE id=?',Math.max(now(),o.until)+integer(b.days,1,3650)*day,o.id)
  }else{
   check(o.method==='manual'&&['accept','decline'].includes(b.action))
   await settle(o,b.action==='accept',u)
  }
  break
 }
 case 'news':
  can()
  if(b.remove)await run('DELETE FROM news WHERE id=?',b.id)
  else await run('INSERT INTO news(title,body,at) VALUES(?,?,?)',str(b.title),str(b.body,1500),now());break
 case 'issue':
  can('support')
  await run('UPDATE issues SET closed=? WHERE id=?',Number(b.closed===true),b.id);break
 case 'media':{
  can('editor')
  if(b.remove){await run('DELETE FROM files WHERE id=?',b.id);break}
  check(['image/png','image/jpeg','image/webp','audio/mpeg','audio/wav'].includes(b.mime))
  const bytes=Buffer.from(str(b.base64,2700000),'base64')
  check(bytes.length&&bytes.length<=2000000,'Fail melebihi 2 MB.')
  await run('INSERT INTO files(name,mime,size,bytes) VALUES(?,?,?,?)',str(b.name),b.mime,bytes.length,bytes)
  break
 }
 case 'read':{
  can('editor','reviewer')
  const p=await one('SELECT * FROM packs WHERE id=? AND revision=?',b.id,b.revision)
  check(p);return {pack:JSON.parse(p.body)}
 }
 case 'export':
  can('editor','reviewer')
  return {packs:(await all('SELECT body FROM packs p WHERE revision=(SELECT max(revision) FROM packs q WHERE q.id=p.id)')).map(r=>JSON.parse(r.body))}
 case 'draft':
  can('editor')
  await draft(b.pack,u,b.expected||0);return {}
 case 'import':{
  can('editor')
  check(Array.isArray(b.packs)&&b.packs.length>0&&b.packs.length<=500)
  const seen=new Set()
  for(const p of b.packs){
    validate(p)
    check(!seen.has(p.id)&&!await one('SELECT 1 FROM packs WHERE id=?',p.id),'ID berulang: '+p.id)
    seen.add(p.id)
    if(!b.dry)await draft(p,u,0)
  }
  return {total:b.packs.length}
 }
 case 'transition':{
  const p=await one('SELECT * FROM packs WHERE id=? AND revision=?',b.id,b.revision)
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
  }else if(next==='published')await publish(p.id,p.revision)
  await run('UPDATE packs SET status=?,reviewer=?,publishAt=? WHERE id=? AND revision=?',at?'approved':next,reviewer,at,p.id,p.revision)
  break
 }
 default:check(false)
 }
 await audit(u,b.op+' '+(b.action||b.status||(b.remove?'remove':'save')),b.id||b.code||b.name||b.title||'')
 return {}
}
async function session(user,res){
 const secret=uid()
 await run('INSERT INTO tokens VALUES (?,?,?,?)',digest(secret),user.id,'session',now()+14*day)
 res.setHeader('Set-Cookie','gk='+secret+'; HttpOnly; Path=/; SameSite=Lax; Max-Age=1209600'+(env.GK_ORIGIN?.startsWith('https://')?'; Secure':''))
 return {user:{id:user.id,name:user.name,email:user.email,role:user.role}}
}
async function post(u,key,res,action,b){switch(action){
 case 'logout':
   await run('DELETE FROM tokens WHERE hash=?',key)
   res.setHeader('Set-Cookie','gk=; Path=/; HttpOnly; Max-Age=0; SameSite=Lax')
   return {}
 case 'event':{
   check(['start','complete','download'].includes(b.type))
   const p=await findPack(b.lesson)
   check(access(p,u,await rights(u)).access,'Tiada akses.',403)
   await run('INSERT INTO events VALUES(?,?,?,?)',u?.id||null,p.id,b.type,now());return {}
 }
 }
 check(u,'Sila log masuk.',401)
 switch(action){
 case 'save':
   check(b.data&&typeof b.data==='object'&&!Array.isArray(b.data)&&json(b.data).length<=1000000)
   await run('UPDATE users SET data=? WHERE id=?',json(b.data),u.id);return {}
 case 'order':return await order(u,b)
 case 'pay':{
   const o=await getOrder(b.id)
   check(o.user===u.id&&o.method==='demo'&&demo&&typeof b.success==='boolean','Bayaran tidak dibenarkan.',403)
   await settle(o,b.success,u);return {order:await getOrder(o.id)}
 }
 case 'seat':{
   const o=await getOrder(b.id), email=mail(b.email)
   check((o.user===u.id||u.role==='owner')&&o.status==='paid'&&o.until>now()&&o.plan==='school','Lesen tidak sah.',403)
   const teacher=await one('SELECT * FROM users WHERE email=?',email)
   check(teacher?.id!==o.user)
   if(b.remove)await run('DELETE FROM seats WHERE id=? AND email=?',o.id,email)
   else{
    check(teacher&&!teacher.disabled,'Sila daftar akaun guru dahulu.')
    check(!(await members(o.id)).includes(email)&&(await members(o.id)).length<o.seats-1,'E-mel berulang atau tempat penuh.')
    await run('INSERT INTO seats VALUES(?,?)',o.id,email)
   }
   await audit(u,b.remove?'seat-remove':'seat-add',o.id);return {}
 }
 case 'report':
   await run('INSERT INTO issues(user,lesson,message,at) VALUES (?,?,?,?)',u.id,str(b.lesson||'',120,0),str(b.message,2000),now());return {}
 case 'admin':return await adminApi(u,b)
 default:check(false,'Tiada laluan.',404)
 }
}
import pg from 'pg'
import {createHash,randomBytes} from 'node:crypto'
import {AsyncLocalStorage} from 'node:async_hooks'
const env=process.env, demo=env.GK_DEMO==='1',now=Date.now,day=86400000,json=JSON.stringify
const billplz=!!(!demo&&env.BILLPLZ_KEY&&env.BILLPLZ_COLLECTION&&env.GK_ORIGIN?.startsWith('https://'))
const uid=()=>randomBytes(24).toString('hex'),digest=t=>createHash('sha256').update(t).digest('hex')
pg.types.setTypeParser(20,Number)
const supabaseCa="-----BEGIN CERTIFICATE-----\nMIIDxDCCAqygAwIBAgIUbLxMod62P2ktCiAkxnKJwtE9VPYwDQYJKoZIhvcNAQEL\nBQAwazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5l\ndyBDYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJh\nc2UgUm9vdCAyMDIxIENBMB4XDTIxMDQyODEwNTY1M1oXDTMxMDQyNjEwNTY1M1ow\nazELMAkGA1UEBhMCVVMxEDAOBgNVBAgMB0RlbHdhcmUxEzARBgNVBAcMCk5ldyBD\nYXN0bGUxFTATBgNVBAoMDFN1cGFiYXNlIEluYzEeMBwGA1UEAwwVU3VwYWJhc2Ug\nUm9vdCAyMDIxIENBMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqQXW\nQyHOB+qR2GJobCq/CBmQ40G0oDmCC3mzVnn8sv4XNeWtE5XcEL0uVih7Jo4Dkx1Q\nDmGHBH1zDfgs2qXiLb6xpw/CKQPypZW1JssOTMIfQppNQ87K75Ya0p25Y3ePS2t2\nGtvHxNjUV6kjOZjEn2yWEcBdpOVCUYBVFBNMB4YBHkNRDa/+S4uywAoaTWnCJLUi\ncvTlHmMw6xSQQn1UfRQHk50DMCEJ7Cy1RxrZJrkXXRP3LqQL2ijJ6F4yMfh+Gyb4\nO4XajoVj/+R4GwywKYrrS8PrSNtwxr5StlQO8zIQUSMiq26wM8mgELFlS/32Uclt\nNaQ1xBRizkzpZct9DwIDAQABo2AwXjALBgNVHQ8EBAMCAQYwHQYDVR0OBBYEFKjX\nuXY32CztkhImng4yJNUtaUYsMB8GA1UdIwQYMBaAFKjXuXY32CztkhImng4yJNUt\naUYsMA8GA1UdEwEB/wQFMAMBAf8wDQYJKoZIhvcNAQELBQADggEBAB8spzNn+4VU\ntVxbdMaX+39Z50sc7uATmus16jmmHjhIHz+l/9GlJ5KqAMOx26mPZgfzG7oneL2b\nVW+WgYUkTT3XEPFWnTp2RJwQao8/tYPXWEJDc0WVQHrpmnWOFKU/d3MqBgBm5y+6\njB81TU/RG2rVerPDWP+1MMcNNy0491CTL5XQZ7JfDJJ9CCmXSdtTl4uUQnSuv/Qx\nCea13BX2ZgJc7Au30vihLhub52De4P/4gonKsNHYdbWjg7OWKwNv/zitGDVDB9Y2\nCMTyZKG3XEu5Ghl1LEnI3QmEKsqaCLv12BnVjbkSeZsMnevJPs1Ye6TjjJwdik5P\no/bKiIz+Fq8=\n-----END CERTIFICATE-----\n"
const pool=new pg.Pool({connectionString:env.DATABASE_URL,ssl:{ca:supabaseCa,rejectUnauthorized:true},max:2,connectionTimeoutMillis:6000})
const context=new AsyncLocalStorage()
async function query(sql,values){
 let n=0
 sql=sql.replace(/\?/g,()=>'$'+(++n)).replace(/\buser\b/g,'"user"')
 .replace(/json_extract\(body,'\$\.(\w+)'\)/g,"(body::jsonb->>'$1')")
 .replace(/SUM\((type='\w+')\)/g,'count(*) filter (where $1)')
 .replace("date(at/1000,'unixepoch','+8 hours')","(to_timestamp(at/1000) at time zone 'Asia/Kuala_Lumpur')::date")
 .replace('>1)', '>1) as repeated')
 if(sql.startsWith('INSERT OR REPLACE'))sql=sql.replace('OR REPLACE ','')+' on conflict(code) do update set percent=excluded.percent,expires=excluded.expires'
 if(sql.startsWith('INSERT INTO orders'))sql+=' returning id'
 const result=await context.getStore().query(sql,values)
 for(const row of result.rows)for(const k of ['paidAt','publishAt'])if(k.toLowerCase() in row)row[k]=row[k.toLowerCase()]
 return result
}
const all=async(s,...v)=>(await query(s,v)).rows
const one=async(s,...v)=>(await all(s,...v))[0]
async function run(s,...v){const r=await query(s,v);return {changes:r.rowCount,lastInsertRowid:r.rows[0]?.id}}
async function withSeats(os){const ss=await all('select * from seats where id=any(?::bigint[])',os.map(o=>o.id));return os.map(o=>({...o,members:ss.filter(s=>s.id===o.id).map(s=>s.email)}))}
async function auth(path,body,token){
 const response=await fetch(env.SUPABASE_URL+'/auth/v1/'+path,{method:token?'PUT':'POST',headers:{apikey:env.SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:json(body)})
 const data=await response.json()
 check(response.ok,data.msg||data.message||'Semak e-mel dan kata laluan.',400)
 return data
}
async function dispatch(req,action,headers){
 const res={setHeader:(k,v)=>headers.set(k,v)}
 const key=digest(req.headers.get('cookie')?.match(/(?:^|;\s*)gk=([a-f0-9]{48})(?:;|$)/)?.[1]||'')
 const u=await one("select u.* from users u join tokens t on u.id=t.user where t.hash=? and t.expires>? and u.disabled=0",key,now())
 if(req.method==='GET'){
 if(action==='state'){
 await schedule()
 const grants=await rights(u)
 return {user:u?{id:u.id,name:u.name,email:u.email,role:u.role}:null,lessons:(await catalogue()).map(p=>visible(p,u,grants)),plans:await all('select * from plans order by price'),orders:await ordersFor(u),data:u?JSON.parse(u.data):{},announcements:await all('select * from news order by id desc'),demo,billplz,grants:grants.map(({plan,year,subject,until})=>({plan,year,subject,until}))}
 }
 if(action.startsWith('lesson/')){
 const p=await findPack(action.slice(7)),rightsInfo=access(p,u,await rights(u))
 check(rightsInfo.access,'Lesen diperlukan.',403)
 delete p.author;delete p.reviewer
 return {...p,...rightsInfo}
 }
 if(action.startsWith('media/')){
 const f=await one('select mime,bytes from files where id=?',Number(action.slice(6)))
 check(f,'Tiada fail',404)
 return new Response(f.bytes,{headers:{'Content-Type':f.mime,'Content-Security-Policy':"default-src 'none'; sandbox"}})
 }
 check(false,'Tiada laluan.',404)
 }
 check(req.method==='POST')
 if(action==='billplz'){await callback(await req.text());return {}}
 check(req.headers.get('origin')===env.GK_ORIGIN&&req.headers.get('content-type')?.startsWith('application/json'),'Asal tidak sah.',403)
 const b=await req.json()
 if(action==='forgot'){await auth('recover',{email:mail(b.email)});return {cloud:true}}
 if(action==='reset'){
 const x=await auth('verify',{email:mail(b.email),token:str(b.token),type:'recovery'})
 await auth('user',{password:validPassword(b.password)},x.access_token)
 await run('delete from tokens where user in (select id from users where auth_id=?)',x.user.id)
 return {}
 }
 if(action==='login'||action==='register'){
 const email=mail(b.email),password=validPassword(b.password)
 const x=action==='login'?await auth('token?grant_type=password',{email,password}):await auth('signup',{email,password,data:{name:str(b.name,80)}})
 if(!x.access_token)return {confirm:true}
 check(x.user.email_confirmed_at,'Sahkan e-mel dahulu.',403)
 const row=await one("insert into users(auth_id,name,email,at) values(?,?,?,?) on conflict(auth_id) do update set email=excluded.email returning *",x.user.id,String(x.user.user_metadata?.name||email).slice(0,80),x.user.email.toLowerCase(),now())
 check(!row.disabled,'Akaun disekat.',403)
 return session(row,res)
 }
 if(action==='hosted'){check(u);return hosted(await getOrder(b.id),u)}
 return post(u,key,res,action,b)
}
export default async function handler(req){
 const headers=new Headers({'Cache-Control':'private, no-store'})
 let c
 try{
 check(env.DATABASE_URL&&env.SUPABASE_URL&&env.SUPABASE_PUBLISHABLE_KEY&&env.GK_ORIGIN,'Tetapan pelayan belum lengkap.',503)
 c=await pool.connect()
 await c.query('begin')
 await c.query('set local search_path=gk,pg_catalog')
 if(req.method==='POST')await c.query('select pg_advisory_xact_lock(4317001)')
 const result=await context.run(c,()=>dispatch(req,new URL(req.url).pathname.slice(5),headers))
 await c.query('commit')
 return result instanceof Response?result:Response.json({ok:true,...result},{headers})
 }catch(err){
 if(c)await c.query('rollback').catch(()=>{})
 if(!err.status)console.error('Teachus',err.code||err.name)
 return Response.json({error:err.status?err.message:'Ralat pelayan.'},{status:err.status||500,headers:{'Cache-Control':'no-store'}})
 }finally{c?.release()}
}

