import packs from './content/index.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const bySubject=Object.groupBy(packs,p=>p.subject)
let unique=new Set(),titles=new Set(),rounds=0
const manifest=['id,title,subject,year,streams,curriculum,language,medium,engine,rounds,free,review']
for(const p of packs){
 assert(!unique.has(p.id)&&/^[a-zA-Z0-9_-]+$/.test(p.id),p.id)
 assert(!titles.has(p.subject+p.title),p.title)
 unique.add(p.id);titles.add(p.subject+p.title)
 for(const key of ['subject','objective','title','hint','language','curriculum','teacher','prior','stretch','easier','stream'])assert(p[key]?.trim(),p.id+' '+key)
 assert(p.year>0&&p.year<7&&p.minutes>0&&p.rounds.length>=3,p.id)
 for(const r of [...p.rounds,p.exit]){
 assert(typeof r.q==='string'&&typeof r.a==='string'&&r.q.trim()&&r.a.trim(),p.id+' '+JSON.stringify(r))
 if(r===p.exit)continue
 assert(r.order||r.open||r.options||r.engine,p.id)
 if(r.options)assert(r.options.includes(r.a)&&new Set(r.options).size===r.options.length,p.id+' '+JSON.stringify(r))
 if(r.order)assert(r.order.length>1)
 rounds++
 }
 manifest.push([p.id,p.title,p.subject,p.year,p.stream,p.curriculum,p.language,p.medium,p.engine,p.rounds.length,p.free,'Draft'].map(x=>'"'+String(x).replaceAll('"','""')+'"').join(','))
}
let report=['# Coverage of bundled drafts','',packs.length+' packs · '+rounds+' rounds · '+packs.filter(p=>p.free).length+' demo samples. Zero officially verified standards. Counts below are structural checks only.','', 'Subject | School | Curriculum | Y1 | Y2 | Y3 | Y4 | Y5 | Y6 | Total','---|---|---|---:|---:|---:|---:|---:|---:|---:']
for(const [name,a] of Object.entries(bySubject)){
 const target=['Matematik','Sains'].includes(name)?36:['Bahasa Melayu','Bahasa Inggeris'].includes(name)?24:name.startsWith('Bahasa')||name==='Pembentukan Karakter'?6:12
 const row=[name,[...new Set(a.map(p=>p.stream))].join('; '),a[0].curriculum,...[1,2,3,4,5,6].map(y=>a.filter(p=>p.year===y).length),a.length+'/'+target].join(' | ')
 report.push(row);console.log(row)
 assert.equal(a.length,target)
}
console.log(packs.length,rounds)
assert.equal(packs.length,270)
writeFileSync('COVERAGE.md',report.join('\n')+'\n')
writeFileSync('catalogue.csv','\ufeff'+manifest.join('\r\n')+'\r\n')
