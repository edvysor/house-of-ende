'use strict';
// Units are pixels in the two approved masters. No clock or mutable particle state.
function windField(full,mark,w,h) {
 const W=941,H=1671,s=w/W,t=h/H,{sin,cos,abs,min,max,floor,PI}=Math;
 let seed=91477; const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const clamp=a=>min(1,max(0,a)),smooth=a=>a*a*(3-2*a),ease=(a,b,x)=>smooth(clamp((x-a)/(b-a)));
 const leaf=[],seeds=[],a0=212,b0=425,n=510,m=490;
 // Mark each patch by the last gold leaf covering it. Edges follow leaf lobes
 // and local brightness in the original, with shared release times on a bough.
 const id=new Int16Array(n*m).fill(-1),dist=new Float32Array(n*m).fill(1e6);
 const wave=(x,y)=>.484+.109*sin(x*.024+y*.013+1.4)+.106*cos(y*.028-x*.011)+.079*cos(.053*x+.039*y)+.034*sin(.075*x-.071*y)+.078*(x-470)/215+.048*(y-655)/209;
 for(let j=-1;j<32;j++)for(let i=-1;i<34;i++){
   let x=a0+16*(i+.9*rnd()),y=b0+16*(j+.9*rnd()),r=rnd()*PI*2,C=cos(r),S=sin(r),k=.68+rnd()*.64;
   let p=min(.775,max(.166,wave(x,y)+(rnd()-.5)*.117));
   // First gust. These points lie on ochre tips in the approved full canopy.
   // Each tip's mask starts with the leaf, so no detached decoration is needed.
   const tip=[[577,501,.012,-.8,.315,142,131],[443,492,.027,-.3,.303,97,201],[657,500,.076,-.9,.222,74,171],[377,492,.115,.15,.249,129,92],[665,629,.143,-.55,.205,62,116],[587,497,.178,-.8,.225,102,148]].find(a=>a[0]===(x|0)&&a[1]===(y|0));
   p=tip?tip[2]:.021+(p-.166)*1.058;
   const q=seeds.push({x,y,p,r,tip})-1;
   for(let v=max(0,floor(y-b0-27));v<min(m,y-b0+28);v++)for(let u=max(0,floor(x-a0-27));u<min(n,x-a0+28);u++){
    let dx=u+a0-x,dy=v+b0-y,X=abs(dx*C+dy*S),Y=(dy*C-dx*S)*k;
    let d=(X*X+Y*Y)*(1+.58*max(0,1-abs(Y+X*.15)*.38)+.46*max(0,1-X*.34)*(Y<0));
    let z=v*n+u;if(d<dist[z]){id[z]=q;dist[z]=d}
   }
 }
 const time=new Uint8Array(n*m);
 for(let z=0;z<n*m;z++){
   let x=z%n+a0,y=floor(z/n)+b0,k=(floor(t*y)*w+floor(s*x))*4;
   let u=seeds[id[z]], dx=x-u.x,dy=y-u.y;
   time[z]=max(4,Math.round(255*(u.p+.00092*(dx*cos(u.r)+dy*sin(u.r))+.00008*(full[k+1]-97))));
 }
 for(const o of seeds){
   let {x,y,p,r}=o;
   let k=(floor(t*y)*w+floor(s*x))*4;
   if(o.tip){
     const [,, ,angle,duration,lift,drop]=o.tip;
     leaf.push({x,y,p,r:angle,z:.9-.09*cos(x),duration,spin:4.4+sin(y),lift,drop,turn:8.1+sin(y),ix:Math.floor(x)%6,tip:true});
     continue
   }
   if(x<250||x>679||y<464||y>881||full[k]-full[k+2]<63||full[k+1]<65||abs(full[k+1]-mark[k+1])+abs(full[k]-mark[k])<34)continue;
   if(p<.137||rnd()>.185)continue;
   let z=rnd(),duration=min(.801-p,.151+.084*rnd());
   leaf.push({x,y,p,r,z,duration,spin:(rnd()<.52?-1:1)*(1.5+rnd()*5.4),lift:48+rnd()*107,drop:57+rnd()*130,turn:5+rnd()*7,ix:floor(rnd()*6)});
 }
 leaf.sort((a,b)=>a.z-b.z);
 const windows=[];
 // Retain only the source rows used by the moving regions.
 function crop(im,X,Y,width,height){
   let pixels=new Uint32Array(width*height),src=new Uint32Array(im.buffer,im.byteOffset,w*h);
   for(let j=0;j<height;j++){let k=(Y+j)*w+X;pixels.set(src.subarray(k,k+width),j*width)}
   return pixels;
 }
 for(let water of [false,true]){
   const X=Math.round((water?180:220)*s),Y=Math.round((water?1000:438)*t),ww=Math.round((water?576:500)*s),hh=Math.round((water?522:470)*t);
   let tint=new Uint8Array(ww*hh),phase=new Uint8Array(ww*hh),map=new Uint8Array(ww*hh),flex=new Float32Array(ww*hh),out=new Uint8ClampedArray(ww*hh*4);
   for(let j=0;j<hh;j++){
    let y=(Y+j)/t,d=clamp((y-1010)/472),shift=(sin(y*.65)+sin(y*.181)+sin(y*2.17))*(3+3*d);
    for(let i=0;i<ww;i++){
     let x=(X+i)/s,K=j*ww+i,k=4*((Y+j)*w+X+i),u=Math.round((water?465+(x-461)*.967+shift:x)-a0),v=Math.round((water?877-(y-1040)*.972+2.4*sin(x*.048+y*.2):y)-b0);
     const at=(a,b)=>time[max(0,min(m-1,b))*n+max(0,min(n-1,a))];
     if(water){
       let b=0;for(let l=-4;l<=4;l++)b+=at(u+Math.round(l*(2.8+2*d)),v+(l%3));
       map[K]=max(16,min(186,Math.round((at(u,v)*.44+.56*b/9)+4+6*d+shift*.32)));
       flex[K]=s*ease(1005,1044,y)*(1-ease(1450,1510,y))*ease(185,268,x)*(1-ease(650,750,x))*(1+d*.55);
     }else{
       map[K]=at(u,v);
       let tip=clamp((abs(x-473)*.68+max(0,857-y)*.71)/317);
       let material=clamp((max(full[k]-full[k+2],mark[k]-mark[k+2])-22)/47);
       flex[K]=s*tip*tip*material*ease(220,246,x)*(1-ease(690,715,x))*(1-ease(865,898,y))*(1-.88*ease(755,775,y)*(1-ease(832,849,y)));
     }
     // Light falls on existing leaf faces, especially along the interior
     // openings. Dark wood, neutral water, sky and island remain untouched.
     const R=mark[k],G=mark[k+1],B=mark[k+2],gold=R-B;
     const xx=u+a0,yy=v+b0;
     const within=ease(243,275,xx)*(1-ease(660,690,xx))*ease(455,482,yy)*(1-ease(850,883,yy));
     const inner=ease(290,335,xx)*(1-ease(602,653,xx))*ease(483,538,yy)*(1-ease(795,855,yy));
     const iFace=clamp(.56+(G-mark[k+4])/68+(G-mark[k+4*w])/85);
     const material=water?ease(29,63,gold)*ease(58,99,G)*(1-ease(152,199,G)):
          ease(55,104,gold)*ease(44,83,G)*(1-ease(169,213,G));
     const amount=within*material*(.44+.56*inner)*(.66+.34*iFace)*(water?.53*(1-.42*d):1);
     tint[K]=Math.round(255*amount);
     phase[K]=Math.round(31*clamp(.12+.62*(xx-250)/430+.16*(yy-460)/420+.1*sin(xx*.047+yy*.037)+.07*(iFace-.5)));
     out[K*4+3]=255;
    }
   }
   windows.push({tint,phase,X,Y,ww,hh,map,flex,out,water,start:crop(full,X,Y,ww,hh),end:crop(mark,X,Y,ww,hh),pixels:new Uint32Array(out.buffer)});
 }
 const lut=new Float32Array(256);
 function mix(a,b,r){
    let rb=(((a&0xff00ff)*(256-r)+(b&0xff00ff)*r+0x800080)>>>8)&0xff00ff;
    return 0xff000000|rb|((((a&0xff00)*(256-r)+(b&0xff00)*r+0x8000)>>>8)&0xff00);
 }
 const glint=new Float32Array(32);
 function patch(box,p){
   const {X,Y,ww,hh,map,flex,out,water,pixels,start,end}=box;
   const wind=(1-(1-clamp(p/.056))**3)*(1-ease(.58,.778,p));
   const late=p>.64;
   // Light changes direction across the leaf faces. The rippled image
   // responds slightly later. Both are functions of the same scroll value.
   if(late)for(let l=0;l<32;l++){
     const b=l/31,at=p-(water?.014:0)-.082*b;
     glint[l]=ease(.64,.753,at)*(1-ease(.805,.868,at))/255;
   }
   let span=water ? .123 : .029;
   for(let l=0;l<256;l++)lut[l]=Math.round(256*ease(-span*.5,span*.5,p-l/255));
   for(let j=0;j<hh;j++){
    let y=(Y+j)/t;
    let dx=wind*(water?1.5*sin(y*.51-31*p)+1.25*sin(y*.246+41*p)+.83*cos(.93*y-58*p):2.8+1.53*sin(y*.023+19*p)+1.02*sin(y*.048-28*p));
    for(let q=j*ww,stop=q+ww;q<stop;q++){
     const a=lut[map[q]], f=-dx*flex[q], b=floor(f),d=q+b,r=(.5+(f-b)*256)|0;
     if(a===0||a===256){
       const src=a===0?start:end;
       pixels[q]=r===0?src[d]:mix(src[d],src[d+1],r);
     }else{
       let u=mix(start[d],end[d],a);
       pixels[q]=r===0?u:mix(u,mix(start[d+1],end[d+1],a),r);
     }
    }
   }
   if(late){
     const {tint,phase}=box;
     for(let q=0;q<tint.length;q++)if(tint[q]){
       let j=q*4,k=glint[phase[q]]*tint[q];
       out[j]+=k*(255-out[j])*.91;
       out[j+1]+=k*(210-out[j+1])*.77;
       out[j+2]+=k*(87-out[j+2])*.59;
     }
   }
   return out;
 }
 // The exit plane is beyond the right edge of the actual viewport.
 // Distance changes with the aspect ratio, but release and flutter do not.
 function leaves(p,draw,right=941){
   for(const L of leaf){
     const age=p-L.p+.012,u=age/L.duration;
     if(age<=0||u>=1)continue;
     const {z,r,spin,turn,lift,drop,ix,tip}=L;
     // Slowly pick up speed. Small variations in wind never reverse the drift.
     const drift=.15*u+.85*u*u*(1.66-.66*u);
     const curl=.033*(sin(2*PI*u+r)-sin(r))*u*(1-u);
     const x=L.x+(right+28-L.x)*(drift+curl);
     const fall=sin(PI*u),flutter=turn*u+r;
     const rise=1-Math.exp(-age/(tip?.028:.053));
     const y=L.y-lift*rise*(1-.55*u)+drop*u*u+
             fall*(14*sin(flutter*1.33)+12*cos(6*u+2*r));
     // Turn in the light without fading. Only the attachment eases in;
     // once clear of its twig the leaf stays opaque through clipping.
     const opacity=ease(0,.009,age);
     const size=(tip?29+3*sin(L.y):13+z*13)*(1+.06*fall*sin(flutter));
     const angle=r+spin*u+.51*sin(flutter)-.51*sin(r);
     const wide=size*(.39+.61*abs(cos(flutter-r*.63)));
     const high=size*(.78+.22*abs(sin(flutter*.79)));
     draw(ix,x,y,wide,high,angle,opacity,false,L);
     const ry=1933-y, wave=sin(ry*1.73+p*17);
     draw(ix,x+wave*3,ry,wide*1.22,high*(.46+.11*wave),-angle,
       opacity*.22*(1-ease(1040,1695,ry)),true,L);
   }
 }
 return {windows,patch,leaves,count:leaf.length,ease};
}
if(typeof module!=='undefined')module.exports=windField;
