// Nectar • Generate a Haghiri-SVG scene using only geometry and a seeded PRNG.
import {writeFileSync} from 'node:fs'
const {sin,cos,PI,exp}=Math, tau=2*PI
let seed=88189
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const round=n=>Math.round(n*1000)/1000
const group=(children,props={})=>({type:'group',...props,children})
const path=(d,fill,props={})=>({type:'path',d,fill,...props})
const ink=(d,stroke,strokeWidth,opacity=1)=>path(d,'none',{stroke,strokeWidth,opacity})
const oval=(x,y,rx,ry,fill,rotate=0,opacity=1)=>({type:'ellipse',x,y,rx,ry,fill,rotate,opacity})
const track=fn=>Array.from({length:151},(_,i)=>[round(i/30),round(fn(i/30))])
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const forest=[]
function leaf(x,y,angle,size,color){
 const detail=[
 path('M0 0Q-28 -77 27 -182Q61 -244 102 -301Q149 -153 97 -81Q68 -29 0 0Z',color),
 path('M0 0Q79 -135 102 -301Q149 -153 97 -81Q68 -29 0 0Z','#092e25',{opacity:.29}),
 ink('M-13 26Q64 -94 102 -298 M21 -36Q40 -62 96 -75 M43 -83Q75 -114 113 -129 M61 -130Q76 -155 114 -189 M27 -51Q16 -68 8 -117 M49 -100Q36 -136 43 -193 M73 -176L70 -230','#b7ce94',1.7,.24)]
 forest.push(group(detail,{x,y,scale:size,rotate:angle}))
}
for(let i=0;i<23;i++)leaf(rand()*1700-200,rand()*1050-130,rand()*360,1+rand()*1.6,['#204c37','#38694e','#2b5941','#18432f'][i%4])
leaf(395,480,-62,2.2,'#47795c')
leaf(366,505,-115,1.7,'#407455')
leaf(311,328,-24,1.8,'#305e43')
leaf(803,395,23,2.3,'#386c4b')
leaf(745,729,54,2.1,'#416f51')
leaf(595,655,-136,2,'#306345')
leaf(1230,520,172,1.5,'#28553e')
const branches=[],flowers=[]
function bloom(s){
 const p=[oval(1,5,31,26,'#681a33',0,.37)]
 for(let k=0;k<5;k++){
  const a=tau*k/5
  p.push(oval(15*sin(a),-15*cos(a),15,18,k%2?'#ef3541':'#d91f43',k*72))
  p.push(oval(19*sin(a)-3,-19*cos(a)-4,7,9,'#ff7869',k*72,.66))
  p.push(oval(9*sin(a),-9*cos(a),2.8,6,'#ffac21',k*72))
 }
 p.push(oval(0,0,5,5,'#ffda50'))
 return group(p,{scale:s,rotate:rand()*72})
}
for(const [x,y,s] of [[385,153,1.06],[501,56,1.22],[625,105,1],[744,22,1.03],[827,113,1.13],[911,184,1.18],[1085,55,.92],[1204,118,1],[1270,281,.91],[1015,268,.95],[1155,380,1.12],[1114,495,.89],[998,550,.8],[859,473,.94],[767,596,1.2],[641,637,.88],[553,514,.96],[400,422,.9],[311,308,1.07],[518,275,.83],[692,236,.9],[835,314,1.35],[667,391,1.13],[547,374,1.2],[920,621,.83]]){
 const a=x-622,b=y-652
 branches.push(ink('M0 0 Q'+round(a*.31-42)+' '+round(b*.72)+' '+a+' '+b,'#93a75f',3,.87))
 flowers.push(group([bloom(s)],{x:a,y:b}))
}
const plant=group([ink('M-180 130Q-33 27 0 0Q30 -130 75 -344','#73964b',13),...branches,...flowers],{x:622,y:652,rotate:track(t=>1.35*sin(t*3.2)+.6*sin(t*5))})
const dark='#111719', cream='#ebd5ac'
function fore(red){
 const base=red?'#cc1649':'#e38a33', bright=red?'#f8345c':'#ffac48', low=red?'#a91545':'#c36923'
 const shapes=[
 path('M0 0C76 -22 168 -7 257 66C308 108 374 207 332 211C310 216 288 205 251 214C198 228 132 242 81 204C44 177 25 91 0 0Z',dark),
 path('M12 7Q85 -2 149 29C131 58 106 55 77 41Z',base),
 path('M22 9Q84 7 145 29Q105 21 91 32Z',bright,{opacity:.54}),
 path('M17 18Q60 45 66 54C70 68 73 163 52 140Q36 118 17 18Z',base),
 path('M72 54Q93 56 99 67C111 99 116 164 94 155Q74 148 72 54Z',bright),
 path('M99 57L126 57C145 86 169 143 146 151Q126 165 116 122Z',base),
 path('M132 54L154 36Q211 80 204 111Q193 133 167 105Z',base),
 path('M162 33Q205 44 251 84C236 104 220 96 201 80Z',low),
 path('M203 88Q237 99 248 119Q266 154 237 143Q214 132 203 88Z',base),
 path('M163 113Q192 126 201 159C202 186 177 183 169 145Z',low),
 path('M125 159Q142 157 151 164C166 205 143 208 135 187Z',base),
 path('M87 157L109 164Q126 204 105 191Z',low),
 path('M209 136Q237 150 239 175Q223 191 209 136Z',bright),
 path('M256 111Q284 131 282 146Q270 167 256 111Z',base),
 ink('M10 9Q112 51 172 147 M73 50L93 130 M138 50L183 111 M205 80L241 142','#341f1d',2,.78)]
 for(const [x,y,r,a] of [[190,43,5,-61],[211,54,6,-54],[236,71,8,-53],[254,88,5,-38],[272,105,6,-34],[293,137,8,-30],[306,163,9,-26],[324,184,4,-21]]){
  shapes.push(oval(x,y,r,r*1.55,cream,a))
 }
 for(let i=0;i<26;i++){
  const x=93+9.55*i
  const y=190+26*sin(i*.159)-8*sin(i*.32)
  shapes.push(oval(x,y,1.6+rand()*1.6,2.6+rand()*2,cream,30-i*2))
 }
 return group(shapes)
}
function hind(red){
 const parts=[path('M1 7C66 17 206 112 175 237C166 273 170 295 134 306C55 326 23 281 14 212Q4 143 1 7Z','#101618')]
 for(let j=0;j<6;j++){
  const x=42+j*20,y=260+23*sin(.73*j)-j*4
  parts.push(path('M26 86Q'+(x-14)+' 160 '+(x-10)+' '+y+'q10 19 19 -2Q'+(x+17)+' 186 26 86Z',red?(j===1?'#f7d15d':'#bd1a49'):(j%2?'#f39833':'#cc7129')))
 }
 for(let j=0;j<16;j++)parts.push(oval(44+7*j,270+27*sin(j*.22)-j*.65,2.6,3.9,cream,27-j*3))
 return group(parts)
}
function body(){
 const a=[ink('M-5 -25Q-23 -80 -54 -104M5 -25Q23 -80 54 -104',dark,3),
 oval(-54,-104,3,6,dark,-35),oval(54,-104,3,6,dark,35),
 path('M-16 50C-30 115 -22 222 0 236C22 222 30 115 16 50Z','#101719')]
 for(let j=0;j<8;j++){
  const y=81+j*17,w=18-j*1.15
  a.push(ink('M-'+w+' '+y+'q'+w+' 9 '+(2*w)+' 0','#34413c',2.8))
 }
 a.push(oval(0,23,28,54,'#0b1113'),oval(0,-24,24,24,dark),oval(0,12,10,36,'#1b2423'))
 for(const s of [-1,1]){
  a.push(oval(s*19,-27,8,13,'#050909',s*10),oval(s*20,-31,3.3,5,'#48524a'))
  for(let j=0;j<4;j++)a.push(oval(s*(13+4*sin(j)),-3+j*16,2.4,5,cream,s*-18))
 }
 return group(a)
}
function butterfly(red){
 const parts=[]
 function fold(t){
  const flick=(center,spread)=>exp(-(((t-center)/spread)**2))
  const takeoff=smooth((t-(red?3.42:3.83))/.59)
  const beat=.5+.5*cos(tau*(red?3.7:3.25)*t+(red?1.5:0))
  const rest=red?.16+.62*(.5+.5*sin(10*t))**3:
   .045+.61*flick(.255,.132)+.22*flick(1.72,.14)+.41*flick(2.97,.145)+.045*sin(5*t)
  return rest*(1-takeoff)+(.29+.62*beat)*takeoff
 }
 for(const back of [true,false])for(const s of [-1,1]){
  const phase=t=>fold(t-(back?.048:0)+s*.006)
  const wing=back?hind(red):fore(red)
  const hinge=group([wing],{
   rotate:track(t=>(back?-8:1)+(back?5:23)*phase(t)),
   scaleX:track(t=>1-(back?.41:.8)*phase(t)),
   scaleY:track(t=>(back?.89:1)-.13*phase(t))})
  parts.push(group([hinge],{x:s*9,y:back?6:0,scaleX:s}))
 }
 parts.push(body())
 const drift=t=>smooth((t-3.76)/.75)
 const rise=t=>Math.max(0,(t-4.05)/.95)**2
 const props=red?{
  scale:1.04,
  x:track(t=>1190+32*sin(4*t)-61*sin(1.7*t)+245*drift(t)),
  y:track(t=>257-36*cos(4*t)-22*sin(2*t)-648*drift(t)),
  rotate:track(t=>30+9*sin(t*3)+15*drift(t))
 }:{
  scale:1.94,
  x:track(t=>736+20*sin(2.8*t)-60*exp(-(((t-1.75)/.21)**2))-125*smooth((t-3.55)/.94)-482*rise(t)),
  y:track(t=>203-61*exp(-(((t-.26)/.14)**2))+16*sin(4*t)+32*smooth((t-3.63)/.5)-870*rise(t)+19*fold(t)),
  rotate:track(t=>2*sin(t*3)-8*exp(-(((t-1.75)/.22)**2))-21*smooth((t-3.55)/1.01)-9*rise(t))
 }
 return group(parts,props)
}
const garden=group([...forest,plant,butterfly(true),butterfly(false)],{x:track(t=>-4.8*t),y:track(t=>4.1*t)})
const scene={title:'Nectar • Two butterflies',width:1316,height:720,duration:5,background:'#1c4634',layers:[garden]}
writeFileSync('nectar.json',JSON.stringify(scene,null,2)+'\n')
