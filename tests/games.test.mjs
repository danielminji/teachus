import {test} from 'node:test'
import assert from 'node:assert/strict'
import {games} from '../public/games.js'

test('Arena banks have unique prompts, one solution and enough turns for six participants',()=>{
 assert.equal(new Set(games.map(x=>x[0])).size,games.length)
 assert.equal(games.reduce((n,g)=>n+g[4].length,0),1000)
 for(const [id,,,,bank] of games){
  assert.ok(bank.length>=30)
  assert.equal(new Set(bank.map(x=>x.q)).size,bank.length,id)
  for(const {q,a,choices} of bank){
   assert.equal(new Set(choices).size,choices.length,q)
   assert.ok([a].flat().every(v=>choices.includes(v)),q)
   if(id==='susun'||id==='ingat')assert.equal(a.join('-'),q)
   if(id==='pola')assert.equal(+q.split('·')[3].trim()*2-Number(q.split('·')[2]),a)
   if(id==='tambah'||id==='sifir'||id==='tolak'){
    const [x,y]=q.match(/\d+/g).map(Number)
    assert.equal(id==='tambah'?x+y:id==='sifir'?x*y:x-y,a)
   }
  }
 }
})
