
const $=s=>document.querySelector(s),PI=Math.PI,T=2*PI,polar=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r]
let frame=0,spin=0,move=true,sky=[]
function animate(fn){
 cancelAnimationFrame(frame)
 const el=$('canvas'),c=el.getContext('2d');let prev=0,t=0
 const run=ms=>{
 if(ms-prev>=33||!prev){
 const d=Math.min(2,devicePixelRatio||1),w=el.clientWidth,h=el.clientHeight
 if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=w*d;el.height=h*d}
 c.setTransform(d,0,0,d,w*d/2,h*d/2);c.clearRect(-w/2,-h/2,w,h)
 if(move)t+=Math.min(60,ms-prev)*.001;prev=ms
 if(w&&h)fn(c,w,h,Math.min(w,h),t)
 }
 frame=requestAnimationFrame(run)}
 frame=requestAnimationFrame(run)
}
function arc(c,r,color,line=1,a=0,b=T){c.beginPath();c.arc(0,0,r,a,b);c.strokeStyle=color;c.lineWidth=line;c.stroke()}
function line(c,a,b,color,width=1){c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function halo(c,r,colors){let g=c.createRadialGradient(0,0,0,0,0,r);colors.forEach(([i,s])=>g.addColorStop(i,s));c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2)}
function stars(c,w,h,t){
 for(let i=1;i<380;i++){
 c.fillStyle='rgba(163,216,255,'+(.25+.2*Math.sin(i*33+t))+')'
 c.fillRect((Math.sin(i*31)*4921%1)*w/2,(Math.sin(i*73)*2571%1)*h/2,i%3?1:1.8,1.3)
 }}
function sphere(){
 const el=$('canvas');let last
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);last=e.clientX}
 el.onpointermove=e=>{if(last!=null){spin+=(e.clientX-last)/90;last=e.clientX}}
 el.onlostpointercapture=()=>last=null
 animate((c,w,h,s,t)=>{
 stars(c,w,h,t)
 const r=.285*s,a=t*.14+spin
 halo(c,r*1.7,[[0,'#081221'],[.5,'#0f466b44'],[.58,'#2366ab42'],[.74,'#16456a13'],[1,'#06132600']])
 c.save();c.globalCompositeOperation='lighter'
 for(let i=0;i<6;i++){
 let u=i*T/6-PI/2
 line(c,polar(u,r*1.14),[.405*w*Math.cos(u),.40*h*Math.sin(u)],'#ffd59255')
 }
 for(let i=0;i<3;i++){
 c.save();c.rotate(.43+i*1.03+.18*Math.sin(a+i));c.scale(1,.36+.05*Math.cos(t*.4+i))
 arc(c,r*1.31,'#83d7ff3f',1)
 arc(c,r*1.31,'#ffcb8aaa',1.7,a+i,a+i+.48);c.fillStyle='#ffdfad';c.beginPath();c.arc(...polar(a+i+.48,r*1.31),3,0,T);c.fill();c.restore()
 }
 for(let i=0;i<216;i++){
 const u=i*T/216-a*.25
 line(c,polar(u,r*1.135),polar(u,r*(i%9===0?1.182:1.15)),i%9?'#80cdfd56':'#ffce83b0',i%9?1:1.6)
 }
 arc(c,r*1.105,'#77ccfe55');arc(c,r*1.255,'#92cdf323')
 for(let i=0;i<12;i++){const u=i*T/12+a*.47;arc(c,r*1.21,i%3?'#77cfff45':'#ffcd93aa',i%3?1:2,u,u+.32)}
 const n=106,m=74
 for(let j=0;j<=m;j++){
 const v=PI*j/m,sv=Math.sin(v),cv=Math.cos(v);let prev
 for(let i=0;i<=n;i++){
 const u=T*i/n,b=u+a+cv*.46,swirl=Math.sin(4*u+v*5+t*.7)*sv
 const radius=r*(.94+.035*swirl+.022*Math.sin(v*11-t*1.1+2*u)*sv+.014*Math.cos(17*u+5*v-t)*sv)
 const x=sv*Math.cos(b)*radius,y=cv*radius,z=sv*Math.sin(b)
 const X=x*.96-y*.28,Y=(x*.28+y*.96)*.87-z*radius*.49
 const front=(x*.28+y*.96)/r*.49+z*.87
 const brightness=(front>0?.84:.36)*Math.min(1,Math.max(.04,(Math.hypot(X,Y)/r-.41)*2.4))
 const warm=(j%15===0||swirl>.83&&j%3===0)
 c.globalAlpha=brightness;c.fillStyle=warm?'#ffc17b':j%4?'#5eb9ff':'#b1efff'
 const q=(.72+(i*j%13)/15)*(s<450?.8:1);c.fillRect(X,Y,q,q)
 if(prev&&(j%3===0||j%7===0))line(c,prev,[X,Y],warm?'#ffb55a69':'#55bfff58',.65)
 prev=[X,Y]
 }}
 c.globalAlpha=1
 for(let k=0;k<960;k++){
 let u=k*2.39996+a*(1+k%5*.1),rr=r*(.97+.36*(Math.sin(k*335)**8)+.025*Math.cos(5*u+t+k))
 const [x,y]=polar(u,rr),q=k%19?1:2.3
 c.fillStyle=k%5?'#90d8ff99':'#ffce87';c.fillRect(x,y,q,q)
 }
 c.restore();halo(c,r*.97,[[0,'#040d1ded'],[.36,'#071324da'],[.65,'#05142b70'],[1,'#06132600']])
 })
}
function sweep(c,w,h,s,t){
 const r=s*.46;stars(c,w,h,t)
 for(let i=1;i<=5;i++)arc(c,r*i/5,'#7ccaff49')
 for(let i=0;i<11;i++)line(c,[0,0],polar(T*(i-.5)/11-PI/2,r),'#8ccfff26')
 for(let i=0;i<120;i++)line(c,polar(T*i/120,r),polar(T*i/120,r*(i%5?1.012:1.03)),'#9ddfff66')
 const a=t*.84;for(let i=0;i<60;i++)arc(c,r/2,'rgba(92,211,255,'+(.18*(1-i/60))+')',r,a-i*.016,a-i*.016+.017)
 line(c,[0,0],polar(a,r),'#83dcff');arc(c,4,'#ffdc91',2)
}
function galaxy(c,w,h,s,t){
 stars(c,w,h,t);halo(c,s*.48,[[0,'#1c588559'],[1,'#09203800']])
 for(const [i,p] of sky.entries()){
 const a=[p.x*w/100,p.y*h/100],b=sky[p.link],end=b?[b.x*w/100,b.y*h/100]:[0,0]
 line(c,a,end,'#8bdeff58')
 for(let j=0;j<56;j++){
 const [x,y]=polar(j*2.4+t*.08,Math.sqrt(j)*s*.017*(1+.2*Math.sin(i*7+j)))
 c.fillStyle=j%4?'#77caff7a':'#ffcb86cd';c.fillRect(a[0]+x,a[1]+y,j%4?1:2,1.5)
 if(j%7===0)line(c,a,[a[0]+x,a[1]+y],'#81cbff25')
 }
 const u=(t*.2+i*.17)%1;c.fillStyle='#ffe6a1';c.fillRect(a[0]+(end[0]-a[0])*u,a[1]+(end[1]-a[1])*u,3,3)
 }}

