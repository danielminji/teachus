import test from 'node:test'
import assert from 'node:assert/strict'
import {grade,move,startBoard} from '../public/player.js'
import packs from '../content/stem.mjs'

test('Uneven full tray fails, transferring a cake recovers, no lost cakes',()=>{
 const r=packs.find(p=>p.id==='math-13').rounds[0],s=startBoard(r)
 for(const i of [1,1,1,1,1,2,2,2,2,3,3,3]){
   move(s,r,'bin:'+i)
   assert.equal(s.bins.reduce((n,v)=>n+v,0),12)
 }
 assert.deepEqual(s.bins,[0,5,4,3])
 assert.equal(grade(s,r),false)
 move(s,r,'bin:1');move(s,r,'bin:3')
 assert.deepEqual(s.bins,[0,4,4,4])
 assert.equal(grade(s,r),true)
})

test('All 216 STEM rounds have a working path to completion or require teacher assessment',()=>{
 assert.equal(packs.length,72)
 const engines=new Set()
 for(const p of packs){
   assert.equal(p.rounds.length,3)
   for(const r of p.rounds){
     const s=startBoard(r)
     const act=(key,n=1)=>{for(let i=0;i<n;i++) move(s,r,key)}
     if(r.open){assert.equal(grade(s,r),null);continue}
     if(r.options){
       const correct=r.options.indexOf(r.a)
       assert.notEqual(correct,-1)
       act('pick:'+correct)
     }else if(r.order){
       r.order.forEach((_,i)=>act('step:'+i))
     }else{
       const [x,y]=r.data
       engines.add(r.engine)
       switch(r.engine){
         case 'abacus': [...String(r.a)].forEach((digit,i)=>act('digit:'+i+':1',+digit));break
         case 'share': for(let i=1;i<=y;i++)act('bin:'+i,x/y);break
         case 'cash': {
           let left=x
           for(let c of [2000,1000,500,100,50,20,10,5]){
             act('money:'+c,Math.floor(left/c));left%=c
           }
           break
         }
         case 'clock':act('hour:1',x%12);act('minutes:1',y/5);break
         case 'fraction':for(let i=0;i<x;i++)act('fraction:'+i);break
         case 'chart':y.forEach((v,i)=>act('bar:'+i+':1',v));break
         case 'circuit':act('mat:1');act('switch');assert.equal(grade(s,r),false);act('mat:0');break
         case 'shadow':act('height:1',Number(r.a));break
         default:assert.fail(p.title)
       }
     }
     assert.equal(grade(s,r),true,p.title+' '+r.q+' '+r.a+' '+JSON.stringify(s))
   }
 }
 assert.equal(engines.size,8)
})
