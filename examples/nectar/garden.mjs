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
