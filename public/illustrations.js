import icons from './icons.js'

// Each drawing fits a 144 × 128 artboard and also works as a small spot illustration.
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const white='#fff',blue='#3659d6',ink='#19265f',red='#fa5958',gold='#ffbf34',green='#26ba96',purple='#885ce0'
const star='<path fill="#ffbd2e" stroke="#ffbd2e" stroke-width="6" stroke-linejoin="round" d="M0 -29 9 -10 30 -8 15 7 18 28 0 18 -18 28 -15 7 -30 -8 -9 -10Z"/>'
const hands=`<path d="M72 40v27l19 11" fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round"/>${dot(72,67,6,red)}`
const art={
 wheel:`<g transform="translate(72 66)">${dot(0,4,57,ink)+dot(0,0,57,blue)+dot(0,0,50,white)}${repeat(12,i=>`<path transform="rotate(${30*i-15})" d="M0 0V-48A48 48 0 0 1 24 -41.57Z" fill="${[gold,red,'#a992ff',green,'#61c6ff','#ff8da3'][i%6]}"/>`)}${repeat(24,i=>`<circle transform="rotate(${15*i})" cy="-53.5" r="1.6" fill="white"/>`)}${dot(0,2,17,ink)+dot(0,0,17,white)}<g transform="scale(.39)">${star}</g><path d="M-10 -55 Q0 -73 10 -55 L0 -35Z" fill="${gold}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/></g>`,
 timer:`<g transform="rotate(11 72 67)">${rect(67,6,10,19,ink)+rect(58,2,28,11,5,red)}<path d="M102 39l13-15" stroke="${ink}" stroke-width="10"/>${dot(72,71,51,ink)+dot(72,67,51,red)+dot(72,67,42,white)}<path d="M72 67V28a39 39 0 0 1 34 58Z" fill="#ffce71"/>${repeat(12,i=>`<circle transform="rotate(${30*i} 72 67)" cx="72" cy="32" r="2.1" fill="${ink}"/>`)}${hands}</g>`,
 groups:repeat(3,i=>`<g transform="translate(${[36,108,72][i]} ${i===2?46:36}) scale(${i===2?1.18:.95})"><path d="M-32 50Q-32 16 0 16T32 50Q32 57 22 57H-22Q-32 57-32 50" fill="${[green,purple,blue][i]}" stroke="white" stroke-width="4"/>${dot(0,0,25,white)+dot(0,0,21,[gold,'#ffa69b','#ffca72'][i])+dot(-7,0,2.8,ink)+dot(7,0,2.8,ink)}<path d="M-5 8q5 5 10 0" stroke="${ink}" stroke-linecap="round" stroke-width="3" fill="none"/></g>`),
 score:`<g transform="rotate(-6 72 64)">${rect(9,24,126,88,14,ink)}${repeat(2,i=>`<g transform="translate(${16+59*i} 30)">${rect(0,0,53,73,9,i?red:blue)}<text x="26" y="57" text-anchor="middle" fill="white" font-size="54" font-weight="1000">${i?3:5}</text><path d="M0 37H53" stroke="${ink}" opacity=".42" stroke-width="2"/>${rect(8,-14,8,22,4,'#c8d3ff')+rect(36,-14,8,22,4,'#c8d3ff')}</g>`)}</g>`,
 dice:repeat(2,i=>`<g transform="translate(${i?91:49} ${i?75:49}) rotate(${i?14:-15})">${rect(-35,-28,70,70,14,i?blue:'#da5555')+rect(-35,-35,70,70,14,i?white:red)}${(i?[0,1,2,3,4]:[0,2,4]).map(j=>dot([-17,17,0,-17,17][j],[-17,-17,0,17,17][j],6,i?blue:white)).join('')}</g>`),
 stars:`<g transform="translate(72 63) rotate(-9) scale(1.7)"> <g transform="translate(0 4)" style="filter:brightness(.76)">${star}</g>${star+dot(-7,0,2.5,ink)+dot(7,0,2.5,ink)}<path d="M-4 7q4 5 8 0" stroke="${ink}" fill="none" stroke-width="2.7" stroke-linecap="round"/></g>`,
 traffic:`<g transform="rotate(9 72 65)">${rect(44,6,57,117,21,ink)}${[red,gold,'#38d6a0'].map((c,i)=>dot(72,29+35*i,15,c)+dot(67,24+35*i,4,'#fff9')).join('')}</g>`,
 buzz:`${rect(13,78,118,35,15,ink)+rect(13,74,118,26,12,blue)}<path d="M26 76a46 46 0 0 1 92 0q-46 17-92 0" fill="${red}"/><path d="M40 57q6-13 18-15" stroke="white" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M72 18V7M36 26l-7-9m79 9 7-9" stroke="${gold}" stroke-width="7" stroke-linecap="round"/>`
}
export function picture(id,icon,i=0){
 const color=[blue,purple,'#009979','#eb5751'][i%4]
 const glyph=`<g transform="rotate(-9 72 64)">${rect(25,24,94,91,20,color)+rect(25,15,94,93,20,white)}<g transform="translate(41 30) scale(2.6)" fill="none" stroke="${color}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${icons[icon]}</g></g><g transform="translate(116 97) rotate(15) scale(.5)">${star}</g>`
 return `<svg aria-hidden="true" class="spot" viewBox="0 0 144 128"><ellipse cx="72" cy="119" rx="49" ry="6" fill="#282471" opacity=".13"/>${art[id]||glyph}</svg>`
}
