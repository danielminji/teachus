import stem from './stem.mjs'
import core from './core.mjs'
const samples=new Set(['math-13','math-14','science-22','science-27'])
const seen=new Set()
export default [...stem,...core].map((p,i)=>{
 const streams=p.streams||['SK','SJKC','SJKT']
 const first=!seen.has(p.subject)
 seen.add(p.subject)
 const a=p.rounds[0]
 const language=p.language||'ms'
 return {...p,language,medium:p.medium||language,topic:p.topic||p.title,streams,stream:streams.join(','),curriculum:p.curriculum||'KSSR',minutes:p.duration||p.minutes||[5,10,15][i%3],
 free:samples.has(p.id)||first,engine:a.engine||(a.order?'order':a.open?'open':'choice'),author:'Giliran Kita',
 prior:p.prior||'Minta murid nyatakan satu perkara yang diketahui tentang '+p.title+'.',
 teacher:p.teacher||'Tunjuk cabaran pertama tanpa jawapan. Beri masa berfikir. Jemput seorang murid mencuba, kemudian minta pasangan menjelaskan strategi.',
 easier:p.easier||'Baca arahan bersama-sama. Tunjukkan satu langkah. '+p.hint,
 stretch:p.stretch||'Cipta contoh baharu bagi “'+p.title+'” dan terangkan satu kesilapan yang mungkin berlaku.',
 materials:p.materials||'Projektor, komputer, pensel dan kertas.',
 rounds:p.rounds.map(r=>({...r,why:r.why||p.hint}))
 }
})

