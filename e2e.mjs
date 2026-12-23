import {chromium} from 'playwright'
import {spawn,execFileSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import {mkdtempSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const env={...process.env,GK_HOME:mkdtempSync(join(tmpdir(),'gktest-')),PORT:'4689',GK_PASSWORD:randomUUID(),GK_DEMO:'1',GK_ORIGIN:''}
execFileSync(process.execPath,['server.mjs','owner','owner@example.test'],{env})
const proc=spawn(process.execPath,['server.mjs'],{env,stdio:'inherit'})
let browser,p
try{
browser=await chromium.launch({channel:'chrome'})
const ctx=await browser.newContext()
p=await ctx.newPage()
p.setDefaultTimeout(20000)
const errors=[]
p.on('pageerror',err=>{console.error(err);errors.push(err)})
const click=x=>p.locator(x).first().click()
const go=async x=>{await p.goto('http://127.0.0.1:4689/#'+x);await p.waitForTimeout(250)}
await go('home');await p.waitForSelector('.hero')
for(const [width,height] of [[360,800],[1024,768],[1366,768],[1920,1080],[1280,720]]){
 await p.setViewportSize({width,height})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+width)
}
if(process.env.GK_SCREEN)await p.screenshot({path:join(process.env.GK_SCREEN,'home.png')})
for(const owner of [false,true]){
await go(owner?'login':'register')
if(!owner)await p.fill('[name=name]','Aina')
await p.fill('[name=email]',owner?'owner@example.test':'teacher@example.test')
await p.fill('[name=password]',env.GK_PASSWORD)
await click('form button.btn')
if(owner){await p.waitForSelector('.ga-metrics');await click('[data-i=packs]');await p.waitForSelector('.ga-results table');break}
await p.waitForURL('**/#library')
await go('catalog');await p.fill('[name=q]','pecahan');await p.waitForSelector('.pack')
await go('lesson/math-13');await click('[data-act=fav]');await click('[data-act=download]')
await p.waitForFunction(()=>localStorage.getItem('gk.packs')?.includes('math-13'))
await click('[data-act=start]')
for(let i=1;i<=3;i++)for(let j=0;j<4;j++)await click('[data-bin="'+i+'"]')
await p.getByText('Semak ✓').click()
await go('sheet/math-13');await p.waitForSelector('.blank')
await go('key/math-13');await p.waitForSelector('.sheet strong')
await go('checkout/all');await click('#checkout button');await click('[data-act=paid]');await p.getByText('Buka bahan').waitFor()
await go('lesson/math-02');await p.waitForSelector('[data-act=start]')
await go('play/math-13');await ctx.setOffline(true);await p.reload();await p.waitForSelector('[data-bin="0"]')
await ctx.setOffline(false);await p.reload()
await go('tools');const links=await p.locator('main a').evaluateAll(a=>a.map(l=>l.hash.slice(1)))
assert(links.length>=12)
for(let x of links){await go(x);await p.waitForSelector('main button')}
await go('account');await click('[data-act=logout]');await p.waitForURL('**/#home')
}
assert.deepEqual(errors,[]);console.log('Browser pass')
}catch(err){if(p)console.error(p.url(),(await p.locator('body').innerText()).slice(0,400));throw err}
finally{await browser?.close();proc.kill()}

