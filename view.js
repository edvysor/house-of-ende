'use strict';
(()=>{
const $=s=>document.querySelector(s),stage=$('#stage'),art=$('#art'),walk=$('#river-light'),sides=$('#sides'),mode=$('#mode'),backup=$('#river-backup'),air=$('#air');
const control=$('#gallery-motion-switch'),mast=$('.mast'),root=document.documentElement;
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>x*x*(3-2*x);
let flight,right=941,scaleX=1,scaleY=1;
let still=!control.checked,queue=0,visible=true,dirty=true,last=-1,full,mark,sprites,field,ctx,w,h,ready=false;
const load=src=>new Promise((ok,fail)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=fail;im.src=src});
function read(im){
 const tmp=document.createElement('canvas');tmp.width=w;tmp.height=h;
 const c=tmp.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,w,h);
 let data=c.getImageData(0,0,w,h).data;tmp.width=tmp.height=1;return data
}
// The central portrait is untouched. Build only the surroundings from its margins.
function surround(a){
 const box=art.getBoundingClientRect(),sw=stage.clientWidth,sh=stage.clientHeight;
 const scale=Math.min(1.25,devicePixelRatio,1780/sw,1650/sh);
 let W=sides.width=Math.round(sw*scale),H=sides.height=Math.round(sh*scale);
 let bg=sides.getContext('2d',{alpha:false}),image=bg.createImageData(W,H),data=image.data;
 let dx=sw/W/box.width*w,dy=sh/H/box.height*h,left=(W-w/dx)/2,top=(H-h/dy)/2;
 const {sin,cos,abs,floor,min,max}=Math;
 const cols=[];
 for(let x=0;x<W;x++){
   let xx=(x+.5-left)*dx-.5,edge=xx<0?-1:xx>w-1?1:0;
   let d=max(0,-xx,xx-w+1)*941/w, f=clamp(d/110);
   let u=d*(.62+.38*Math.exp(-d/52))+6*sin(d*.026)*f;
   let m=abs(((u+183)%366)-183);
   cols.push({xx:edge?edge<0?m*w/941:w-1-m*w/941:xx,dy:f*(7*sin(d*.014)+4*sin(.042*d)+11*sin(.006*d)),d,edge,f})
 }
 for(let j=0;j<H;j++){
  let yy=(j+.5-top)*dy-.5;
  let hill=Math.exp(-(((yy/h*1671-787)/28)**2));
  for(let i=0;i<W;i++){
   let z=cols[i],x=z.xx,y=yy;
   if(z.edge){
     y+=h/1671*(z.dy*hill+z.f*clamp((yy/h-.50)*40)*(1.5*sin(yy*.14+i*.035)+4*sin(i*.007+yy*.021)));
     x+=w/941*z.f*4*sin(yy*.051+i*.043);
   }
   if(y>h-1)y=h-1-(y-h+1)*.3;
   let k=(max(0,min(h-1,Math.round(y)))*w+max(0,min(w-1,Math.round(x))))*4,l=(j*W+i)*4;
   data[l]=a[k];data[l+1]=a[k+1];data[l+2]=a[k+2];data[l+3]=255;
  }
 }
 bg.putImageData(image,0,0);
 const samples=Array.from({length:49},(_,i)=>{
   let x=Math.round((W-1)*i/48)*4;
   return 'rgb('+data[x]+','+data[x+1]+','+data[x+2]+') '+(i*100/48)+'%';
 });
 walk.parentNode.style.setProperty('--riverlight-sky','linear-gradient(90deg,'+samples.join(',')+')');

}
// At either resting state, use the lossless master directly. The moving
// canvas stays bounded even during pinch zoom. Only the tree needs a tile.
const original=$('#original'),viewport=window.visualViewport;
let endpoint='',tile=null,zoomed=false;
function enlarged(){return (viewport?.scale||1)>1.06 || devicePixelRatio*art.clientWidth>mark.naturalWidth*1.32}
function present(p){
 const state=(still||p>=.965)?'mark':p===0?'full':'';
 const detail=!!state&&enlarged();
 if(endpoint===state&&detail===zoomed)return;
 endpoint=state;zoomed=detail;
 if(tile){tile.remove();tile=null}
 original.hidden=!state;
 if(!state){original.replaceChildren();return}
 const master=state==='mark'?mark:full;
 master.alt='';master.draggable=false;
 if(original.firstChild!==master)original.replaceChildren(master);
 if(!detail)return;
 const piece=new Image();
 tile=piece;piece.className='zoom-tree';piece.alt='';piece.decoding='async';
 piece.onload=()=>{if(piece===tile&&endpoint===state&&zoomed)original.append(piece)};
 piece.src=state+'-detail.webp';
}
viewport?.addEventListener('resize',request,{passive:true});
function size(){
 let b=art.getBoundingClientRect(),width=Math.min(941,Math.round(b.width*devicePixelRatio));
 if(width!==w||(!still&&!field)||(still&&field)){
   art.width=w=width;art.height=h=Math.round(w*1671/941);
   ctx=art.getContext('2d',{alpha:false,willReadFrequently:true});
   let end=read(mark),start=still?null:read(full);
   field=still?null:windField(start,end,w,h);
   if(field)for(let box of field.windows)box.image=new ImageData(box.out,box.ww,box.hh);
   surround(start||end);
 }else surround(read(still?mark:full));
 // A single transparent flight layer crosses the portrait's boundary
 // on wide screens. On phones reuse the portrait buffer directly.
 const sw=stage.clientWidth,wide=sw-b.width>.25;
 right=wide?470.5+sw*470.5/b.width:941;
 if(wide&&!still){
   let ratio=Math.min(1.65,devicePixelRatio,2300/sw,1680/b.height);
   air.width=Math.round(sw*ratio);air.height=Math.round(b.height*ratio);
   air.style.height=b.height+'px';air.hidden=false;
   flight=air.getContext('2d');
   scaleX=air.width/(2*right-941);scaleY=air.height/1671;
 }else{
   air.hidden=true;air.width=air.height=1;
   flight=ctx;scaleX=w/941;scaleY=h/1671;
 }
 last=-1;dirty=false
}
// The breeze is sampled from the wind position. A scroll reversal retraces every curve.
const gust=mode.querySelector('.river-breeze path[stroke]'),leaf=mode.querySelector('.river-breeze path[fill-rule]');
const strokes=[[-6,27.5,17],[-14,35.5,18],[-8,43.5,19]];
function breeze(p){
 const phase=p*Math.PI*8,energy=Math.sin(Math.PI*p);
 gust.setAttribute('d',strokes.map(([a,y,b],i)=>{
   const f=phase-i*.44,amp=2.1+energy*1.0,d=(b-a)/4;
   // Four tangent-matched quarter waves move left to right through the frame.
   const at=(j,t)=>+(y-amp*(Math.sin(j*Math.PI/2-f)+t*Math.PI/6*Math.cos(j*Math.PI/2-f))).toFixed(2);
   let path='M'+a+' '+at(0,0);
   for(let j=0;j<4;j++){
     path+=' C'+(a+d*(j+1/3)).toFixed(2)+' '+at(j,1)+' '+(a+d*(j+2/3)).toFixed(2)+' '+at(j+1,-1)+' '+(a+d*(j+1))+' '+at(j+1,0);
   }
   return path
 }).join(' '));
 const swing=energy*(10*Math.sin(phase-.6)+3);
 leaf.setAttribute('transform','translate('+(energy*(1.5+1.8*Math.sin(phase))).toFixed(2)+' '+(-2*energy*Math.cos(phase)).toFixed(2)+') rotate('+swing.toFixed(2)+' 34 43)');
}
function paint(p){
 if(last===p)return;
 if(!still)breeze(p);
 if(last>=.965&&p>=.965){last=p;return}
 last=p;
 if(flight!==ctx)flight.clearRect(0,0,air.width,air.height);
 const done=still||p>=.965,quiet=p===0;
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
 if(done||quiet){ctx.drawImage(done?mark:full,0,0,w,h);return}
 // Match the slight sky and shoreline differences only OUTSIDE both
 // motion windows. The crown and water have independent per-pixel masks.
 ctx.drawImage(mark,0,0,w,h);
 if(p<.86){
   ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);
   for(const b of field.windows)ctx.rect(b.X,b.Y,b.ww,b.hh);
   ctx.clip('evenodd');ctx.globalAlpha=1-field.ease(.12,.86,p);
   ctx.drawImage(full,0,0,w,h);ctx.restore();
 }
 for(const b of field.windows){field.patch(b,p);ctx.putImageData(b.image,b.X,b.Y)}
 field.leaves(p,(ix,x,y,a,b,r,alpha)=>{
   const c=Math.cos(r),s=Math.sin(r);
   flight.globalAlpha=alpha;
   flight.setTransform(scaleX*c,scaleY*s,-scaleX*s,scaleY*c,(x+right-941)*scaleX,y*scaleY);
   flight.drawImage(sprites,ix*64,0,64,64,-a/2,-b/2,a,b);
 },right);
 flight.setTransform(1,0,0,1,0,0);flight.globalAlpha=1;
}
// The splash scrolls naturally. Only the travel while the frame is pinned drives wind.
function progress(){
 if(still)return 1;
 const vh=$('#entrance').clientHeight;
 const rest=Math.max(24,Math.min(54,vh*.05));
 const distance=mast.offsetHeight-walk.getBoundingClientRect().top;
 return clamp((distance-rest)/(1.30*vh))
}
function render(){
 queue=0;
 if(!ready||document.hidden||!visible||!stage.clientWidth)return;
 if(dirty)size();
 const p=progress();paint(p);present(p);backup.hidden=true;
}
function request(){if(!queue&&!document.hidden&&visible)queue=requestAnimationFrame(render)}
function setUI(){
 root.classList.toggle('river-wind',!still);
 mode.setAttribute('aria-checked',String(!still));
 mode.title=still?'Enable motion':'Turn motion off';
}
let latest=0;
async function sync(){
 const version=++latest, next=!control.checked;
 if(next===still)return;
 if(!next&&!full)[full,sprites]=await Promise.all([load('full.webp'),load('leaves.webp')]);
 if(version!==latest)return;
 const box=walk.getBoundingClientRect(),pin=mast.offsetHeight,
       locked=box.top<=pin+1&&box.bottom>=pin+stage.offsetHeight-1,
       passed=box.bottom<pin+stage.offsetHeight-1,y=scrollY;
 still=next;setUI();dirty=true;
 if(stage.clientWidth){
   if(locked){
     const atHome=!still&&location.hash==='#home';
     scrollTo({top:y+box.top-pin+(atHome?walk.offsetHeight-stage.offsetHeight:0),behavior:'instant'});
   }
   else if(passed)scrollTo({top:y+walk.offsetHeight-box.height,behavior:'instant'});
 }
 request();
}
mode.addEventListener('click',()=>{
 control.checked=!control.checked;
 control.dispatchEvent(new Event('change',{bubbles:true}));
});
control.closest('.gallery-motion-bar').addEventListener('change',()=>sync().catch(fail));
window.addEventListener('ende:land',()=>{visible=true;request()});
window.addEventListener('scroll',request,{passive:true});
new ResizeObserver(()=>{dirty=true;request()}).observe(stage);
document.addEventListener('visibilitychange',request);
window.addEventListener('pageshow',request);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)request()},{rootMargin:'350px 0px'}).observe(stage);
function fail(err){console.error(err);backup.src='mark.webp';backup.hidden=false;mode.disabled=true;root.classList.remove('river-wind')}
setUI();if(still)backup.src='mark.webp';
Promise.all([load('mark.webp'),...still?[]:[load('full.webp'),load('leaves.webp')]]).then(ims=>{
 mark=ims[0];if(ims[1])[full,sprites]=ims.slice(1);
 ready=true;mode.disabled=false;render();
}).catch(fail);
})();
