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
