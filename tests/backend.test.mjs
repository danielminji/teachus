import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawn,execFileSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createServer} from 'node:net'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {DatabaseSync} from 'node:sqlite'

const file=fileURLToPath(new URL('../server.mjs',import.meta.url))
const password=randomBytes(18).toString('hex')
const ownerEmail='owner@example.org'

async function start(t,demo){
  const dir=mkdtempSync(join(tmpdir(),'gk-test-'))
  const probe=createServer().listen(0,'127.0.0.1')
  await once(probe,'listening')
  const port=probe.address().port
  await new Promise(done=>probe.close(done))
  const env={...process.env,GK_HOME:dir,GK_PASSWORD:password,GK_DEMO:demo?'1':'0',PORT:String(port),
    GK_ORIGIN:'',BILLPLZ_KEY:'',BILLPLZ_COLLECTION:''}
  execFileSync(process.execPath,[file,'owner',ownerEmail],{env,stdio:'pipe'})
  const child=spawn(process.execPath,[file],{env,stdio:['ignore','pipe','inherit'],windowsHide:true})
  t.after(async()=>{
    if(child.exitCode===null&&child.signalCode===null){
      const done=once(child,'exit')
      child.kill()
      await done
    }
    rmSync(dir,{recursive:true,force:true,maxRetries:4})
  })
  await Promise.race([
    once(child.stdout,'data',{signal:AbortSignal.timeout(10000)}),
    once(child,'exit').then(()=>{throw Error('Server exited before startup')})
  ])
  function client(){
    let cookie=''
    return async (route,body,expected=200)=>{
      const res=await fetch('http://127.0.0.1:'+port+'/api/'+route,{
        method:body===undefined?'GET':'POST',headers:{cookie,'content-type':'application/json'},
        body:JSON.stringify(body)})
      const data=await res.json()
      assert.equal(res.status,expected,route+' '+(body?.op||'')+' '+(data.error||''))
      if(res.headers.has('set-cookie'))cookie=res.headers.get('set-cookie').split(';')[0]
      return data
    }
  }
  const owner=client()
  await owner('login',{email:ownerEmail,password})
  async function register(name){
    const request=client()
    const email=name+'@example.org'
    const {user}=await request('register',{name,email,password})
    assert.equal(user.role,'teacher')
    return {request,email,id:user.id}
  }
  return {dir,owner,register,client}
}

test('Demo account, scoped grants, payment idempotence, school seats and reversals',async t=>{
  const {dir,owner,register,client}=await start(t,true)
  const visitor=client()
  const first=await register('teacher'),buyer=first.request
  const guest=await register('guest'),other=guest.request
  const third=await register('third')
  const {lessons}=await visitor('state')
  const paid=lessons.find(x=>!x.free)
  const path='lesson/'+paid.id
  await t.test('private endpoints and answers',async()=>{
    assert.ok(!paid.rounds&&!paid.exit&&!paid.hint)
    assert.ok((await visitor('lesson/'+lessons.find(x=>x.free).id)).rounds.length>=3)
    await visitor(path,undefined,403)
    await visitor('admin',{},401)
    await buyer('admin',{},403)
    await buyer('save',{data:{favs:[paid.id]}})
    assert.deepEqual((await buyer('state')).data.favs,[paid.id])
    assert.deepEqual((await other('state')).data,{})
  })
  await t.test('subject scope, trusted price, duplicate callbacks, refund',async()=>{
    await owner('admin',{op:'voucher',code:'LESS',percent:10,expires:Date.now()+86400000})
    const details={plan:'subject',method:'demo',subject:paid.subject,year:paid.year}
    await buyer('order',{...details,year:7},400)
    await buyer('order',{...details,voucher:'no-such-code'},400)
    const {order}=await buyer('order',{...details,price:1,voucher:'less'})
    assert.equal(order.price,1710)
    const body={id:order.id,success:true}
    await buyer(path,undefined,403)
    await other('pay',body,403)
    const result=await buyer('pay',body)
    assert.equal(result.order.status,'paid')
    assert.equal((await buyer('pay',body)).order.until,result.order.until)
    await buyer('pay',{...body,success:false},409)
    await buyer(path)
    await other(path,undefined,403)
    const locked=lessons.find(x=>!x.free&&(x.year!==paid.year||x.subject!==paid.subject))
    await buyer('lesson/'+locked.id,undefined,403)
    await owner('admin',{op:'payment',id:order.id,action:'refund'})
    await buyer(path,undefined,403)
    await buyer('pay',body,409)
  })
  await t.test('manual approval, seat limit, revocation, expiry',async()=>{
    await owner('admin',{op:'plan',id:'school',name:'Dua',price:10000,days:30,seats:2})
    const {order:{id}}=await buyer('order',{plan:'school',method:'manual'})
    await buyer('pay',{id,success:true},403)
    await owner('admin',{op:'payment',id,action:'accept'})
    await buyer('seat',{id,email:guest.email})
    await buyer('seat',{id,email:third.email},400)
    await other(path)
    await buyer('seat',{id,email:guest.email,remove:true})
    await other(path,undefined,403)
    await buyer('seat',{id,email:guest.email})
    // Advance only this disposable order beyond expiry.
    const db=new DatabaseSync(join(dir,'sandbox.sqlite'))
    try{db.prepare('UPDATE orders SET until=? WHERE id=?').run(Date.now()-1,id)}finally{db.close()}
    await other(path,undefined,403)
    await buyer(path,undefined,403)
  })
  await t.test('reset invalidates old sessions and one-use token',async()=>{
    const {token}=await buyer('forgot',{email:first.email})
    const value={token,password:password+'new'}
    await visitor('reset',value)
    await visitor('reset',value,400)
    assert.equal((await buyer('state')).user,null)
    await buyer('login',{email:first.email,password:value.password})
    await buyer('logout',{})
    assert.equal((await buyer('state')).user,null)
  })
})

test('Live visibility, independent review, archival, atomic import and roles',async t=>{
  const {owner,register,client}=await start(t,false)
  const visitor=client()
  const staff=await register('review')
  await staff.request('order',{method:'demo',plan:'all'},400)
  await owner('admin',{op:'user',id:staff.id,role:'reviewer'})
  const review=staff.request
  assert.equal((await review('state')).user,null)
  await review('login',{email:staff.email,password})
  await review('admin',{op:'news',title:'test',body:'test'},403)
  const pack={id:'fixture',title:'Fixture',subject:'Matematik',year:2,stream:'SK',minutes:10,
    objective:'Tambah',language:'ms',hint:'Kira',curriculum:'KSSR',free:true,
    rounds:[1,2,3].map(n=>({q:n+' + 1',a:String(n+1),options:[String(n),String(n+1)]})),
    exit:{q:'4 + 1',a:'5'},standard:'TEST',source:'https://example.org/',page:1}
  const path='lesson/'+pack.id
  await owner('admin',{op:'import',dry:true,packs:[pack]})
  await owner('admin',{op:'import',packs:[pack,{...pack,id:'invalid',rounds:[]}]},400)
  await owner('admin',{op:'draft',pack})
  await owner('admin',{op:'draft',pack},409)
  await visitor(path,undefined,404)
  const transition=(call,status,code=200,checked=true)=>call('admin',{op:'transition',id:pack.id,revision:1,status,checked},code)
  await transition(owner,'published',400)
  await transition(owner,'review')
  await transition(owner,'approved',400)
  await transition(review,'approved',400,false)
  await transition(review,'approved')
  await transition(review,'published',403)
  await transition(owner,'published')
  assert.equal((await visitor(path)).title,'Fixture')
  await owner('admin',{op:'draft',pack:{...pack,title:'Changed'},expected:1})
  assert.equal((await visitor(path)).title,'Fixture')
  await transition(owner,'archived')
  await visitor(path,undefined,404)
  assert.ok((await owner('admin',{})).log.some(l=>l.action==='transition published'))
})
