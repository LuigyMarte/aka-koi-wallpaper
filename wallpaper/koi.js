/* AKA KOI Aquarium desktop 1.4.0 — approved gait, school and visitors; no eyes or visitor reactions. */

(() => {
 const canvas=document.getElementById('pond'),root=canvas,ctx=canvas.getContext('2d');
 const controls={...window.AkaKoiHost.settings};
 const settings={...controls,...window.AkaWaterOptions.finish(controls)};
 let palette=window.AkaColorTheme.palette(settings.fishcolor,settings.lightmode);
 const stable=true;
 const gait=true;
 const schooling=true;
 const picture=document.createElement('canvas'),art=picture.getContext('2d');
 const background=document.createElement('canvas'),back=background.getContext('2d');
 const texture=document.createElement('canvas');texture.width=128;texture.height=128;
 const noise=texture.getContext('2d');
 // A small repeatable noise texture is drawn once, without reading canvas pixels.
 let seed=7349;
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const shade=Math.floor(random()*255);noise.fillStyle='rgba('+shade+','+shade+','+shade+','+(.035+random()*.085)+')';noise.fillRect(x,y,1,1);
 }
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let paused=false,effects=true,w=736,h=560,time=0,last=null,accumulator=0,raf,fish=[],ripples=[],drops=[],dpr=1;
 let mode=settings.renderstyle,showLogo=settings.showlogo,allowSharks=settings.rarevisitors,visitor=null,nextVisitorAt=settings.visitorinterval,visitorNumber=0,spawnCount=0;
 let pointer=null,lastRender=null,fps=30,renderCount=0,visitorClock=0,logoLift=20,cols=0,rows=0,energy=new Float32Array(0),energyNext=new Float32Array(0);
 const sprites=new Map();
 const logoPath=new Path2D('M102.51,43.55V0h30.97s30.97,0,30.97,0h30.98c0,22.52,8.77,43.69,24.69,59.61,5.88,5.88,12.48,10.79,19.6,14.63V0h38.38s23.57,0,23.57,0h38.38c0,22.52,8.77,43.69,24.69,59.61,15.54,15.54,36.07,24.26,57.98,24.67v61.95c-50.73-.55-95.25-26.93-121.05-66.6v66.6h-23.57c-13.29-.15-26.16-2.07-38.38-5.54-30.21-8.57-56.44-26.6-75.28-50.69v56.23h-19.83s-42.12,0-42.12,0h-19.84c0-22.52-8.77-43.69-24.69-59.61-15.54-15.54-36.07-24.26-57.98-24.67V0c40.11.44,76.34,17.02,102.51,43.55Z');
 let grainPattern=null,vignette=null;
 const cellX=5,cellY=7,N=15,dx=.78,dy=-Math.sqrt(1-.78*.78),nx=-dy,ny=dx;
 const koiWidths=[.038,.082,.109,.117,.114,.105,.092,.077,.061,.047,.034,.025,.019,.013,.008];
 const sharkWidths=[.028,.050,.073,.084,.085,.077,.064,.052,.041,.032,.024,.019,.015,.011,.008];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const wrapAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const approach=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt));
 const heading=Math.atan2(dy,dx);
 // Intersect each parallel route with the pond, instead of spawning at one corner.
 function routeBounds(f){
   const margin=f.length*1.4,ox=w/2+nx*f.lane,oy=h/2+ny*f.lane;
   const xs=[(-margin-ox)/dx,(w+margin-ox)/dx].sort((a,b)=>a-b);
   const ys=[(-margin-oy)/dy,(h+margin-oy)/dy].sort((a,b)=>a-b);
   return {start:Math.max(xs[0],ys[0]),end:Math.min(xs[1],ys[1])};
 }
 function path(f){return {x:w/2+dx*f.s+nx*f.lane,y:h/2+dy*f.s+ny*f.lane};}
 function resetSpine(f){
   f.spine=Array.from({length:N},(_,i)=>({x:f.x-Math.cos(f.a)*i*f.length/(N-1),y:f.y-Math.sin(f.a)*i*f.length/(N-1)}));
 }
 function resize(){
   const ow=w,oh=h,r=canvas.getBoundingClientRect();
   if(r.width<40||r.height<40)return;
   h=560;w=r.width/r.height*h;
   const budget={eco:921600,balanced:2073600,high:3686400}[settings.quality]||2073600;
   logoLift=20*h/r.height;
   dpr=Math.min(r.height/h*Math.min(window.devicePixelRatio||1,1.5),Math.sqrt(budget/(w*h)));
   for(const surface of [canvas,picture,background]){surface.width=Math.round(w*dpr);surface.height=Math.round(h*dpr);}
   for(const context of [ctx,art,back])context.setTransform(dpr,0,0,dpr,0,0);
   cols=Math.ceil(w/cellX);rows=Math.ceil(h/cellY);energy=new Float32Array(cols*rows);energyNext=new Float32Array(cols*rows);
   prepareBackground();grainPattern=ctx.createPattern(texture,'repeat');
   vignette=ctx.createRadialGradient(w*.5,h*.45,Math.min(w,h)*.15,w*.5,h*.5,Math.hypot(w,h)*.6);
   vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(.65,'rgba(0,0,0,.08)');vignette.addColorStop(1,'rgba(0,0,0,.5)');
   if(!fish.length){
     fish=Array.from({length:settings.fishcount},(_,i)=>createFish(i));
   }else fish.forEach(f=>{
     f.x*=w/ow;f.y*=h/oh;
     const xx=f.x-w/2,yy=f.y-h/2;f.s=xx*dx+yy*dy;f.lane=xx*nx+yy*ny;
     f.length=f.baseLength;resetSpine(f);
   });
   if(visitor){visitor.x*=w/ow;visitor.y*=h/oh;resetSpine(visitor);}
   draw();
 }
 function stamp(x,y,radius,amount){
   const cx=Math.floor(x/cellX),cy=Math.floor(y/cellY);
   for(let yy=-radius;yy<=radius;yy++)for(let xx=-radius;xx<=radius;xx++){
     const col=cx+xx,row=cy+yy;if(col<0||row<0||col>=cols||row>=rows)continue;
     const dist=Math.hypot(xx,yy);if(dist>radius)continue;
     const i=row*cols+col;energy[i]=Math.min(1.6,energy[i]+amount*(1-dist/(radius+1)));
   }
 }
 function disturb(x,y,power=1){
   ripples.push({x,y,t:0,power});if(ripples.length>65)ripples.shift();stamp(x,y,power>.8?5:2,power);
   const count=power>.8?20:4;
   for(let i=0;i<count;i++){
     const a=random()*Math.PI*2,speed=(20+random()*65)*power;
     drops.push({x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed*.7,t:0,life:.3+random()*.65});
   }
   if(drops.length>220)drops.splice(0,drops.length-220);
   let hits=0;
   // Deliberately affects koi only. Sharks never inherit pointer fear.
   fish.forEach(f=>{const distance=Math.hypot(f.x-x,f.y-y),radius=145*(.55+power*.45);if(distance<radius){
     f.panic=Math.max(f.panic,(.3+.7*(1-distance/radius))*(.55+.45*power));f.threatX=x;f.threatY=y;if(gait)f.escapeAge=0;hits++;
   }});
   if(paused)draw();
 }
 function eventPoint(e){const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height};}
 canvas.addEventListener('pointerdown',e=>{
   if(e.button>0||!settings.interaction||paused||!fish.length)return;const p=eventPoint(e);disturb(p.x,p.y,1);
 });
 function createFish(i){
   const count=settings.fishcount,columns=count===1?1:Math.ceil(Math.sqrt(count*w/h)),rowCount=Math.ceil(count/columns),col=i%columns,row=Math.floor(i/columns);
   const x=w*clamp((col+.5)/columns+.035*Math.sin(i*1.8+row),.04,.96),y=h*clamp((row+.5)/rowCount+.045*Math.sin(i*2.3),.04,.96);
   const xx=x-w/2,yy=y-h/2,length=80+(i*17%33);
   const f={s:xx*dx+yy*dy,lane:xx*nx+yy*ny,baseLength:length,length,kind:'koi',a:heading,angular:0,speed:25,panic:0,threatX:0,threatY:0,phase:i*2.37,id:i,x,y};
   resetSpine(f);return f;
 }
 function waitForVisitor(){return settings.visitorinterval*(1+random()*.5);}
 function spawnVisitor(immediate=false){
   const kinds=['hammerhead','mako','tiger','manta'];
   const kind=settings.sharkspecies==='mixed'?kinds[visitorNumber++%kinds.length]:settings.sharkspecies;
   const length=kind==='manta'?260:kind==='mako'?205:225,x=immediate?w*.28:-length*1.3,y=immediate?h*.66:h*.86;
   const route=Math.atan2(h*.10-y,w+length*1.5-x);
   visitor={kind,length,baseLength:length,x,y,a:route,route,phase:random()*6.28,id:100+spawnCount++,speed:37,panic:0};
   resetSpine(visitor);nextVisitorAt=Infinity;
 }
 function updateVisitor(dt){
   if(!allowSharks)return;
   if(!visitor){if(visitorClock>=nextVisitorAt)spawnVisitor(false);return;}
   const f=visitor;
   window.AkaVisitorMotion.update(f,dt,time,N,approach,clamp,wrapAngle);
   stamp(f.spine[N-1].x,f.spine[N-1].y,f.kind==='manta'?1:2,.06);
   if(f.x>w+f.length*1.5||f.y<-f.length){visitor=null;nextVisitorAt=visitorClock+waitForVisitor();}
 }
 /* Grid and wake diffusion adapted from stackedlol/ascii-sharks, src/renderer.ts.
 MIT License
 Copyright (c) 2026 drewdi
 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:
 The above copyright notice and this permission notice shall be included in all
 copies or substantial portions of the Software.
 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 SOFTWARE.
 */
 function updateWater(dt){
   const decay=Math.exp(-dt*1.7);
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
     const i=row*cols+col,l=col?energy[i-1]:energy[i],r=col<cols-1?energy[i+1]:energy[i];
     const u=row?energy[i-cols]:energy[i],d=row<rows-1?energy[i+cols]:energy[i];
     energyNext[i]=(energy[i]*4+l+r+u+d)*.125*decay;
   }
   const swap=energy;energy=energyNext;energyNext=swap;
   for(const p of drops){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.exp(-dt*3);p.vy*=Math.exp(-dt*3);}
   drops=drops.filter(p=>p.t<p.life);
 }
 function update(dt){
   visitorClock+=dt;
   dt*=settings.swimspeed;
   time+=dt;
   updateVisitor(dt);updateWater(dt);
   const neighbours=schooling?fish.map(f=>({id:f.id,x:f.x,y:f.y,a:f.a,speed:f.speed,length:f.length})):null;
   for(const f of fish){
     f.socialPace=1;
     const wasPanicking=f.panic>0;
     f.panic=Math.max(0,f.panic-dt*.18);
     if(gait){
       // Artistic cycle based on intermittent koi swimming, not measured timing.
       f.gaitClock=(f.gaitClock||0)+dt;
       const cycle=(f.gaitClock+f.id*.41)%3.2;
       const pulse=cycle<1.05?Math.pow(Math.sin(Math.PI*cycle/1.05),.65):0;
       const drive=Math.max(pulse,f.panic*.95,Math.min(.4,Math.abs(f.angular)*.35));
       f.effort=approach(f.effort===undefined?.12:f.effort,drive,drive>(f.effort||0)?8:4.5,dt);
       f.gaitState=f.panic>.3?'Fugindo':f.panic>.03?'Retomando':f.effort>.2?'Impulso':'Deslizando';
       if(!wasPanicking)f.escapeAge=10;else f.escapeAge=(f.escapeAge||0)+dt;
     }
     // A persistent route slot gives each fish a home in the formation.
     if(gait){
       // Follow the route ahead of the actual position, not a ghost moving at fixed speed.
       f.s=(f.x-w/2)*dx+(f.y-h/2)*dy+f.speed*dt;
     }else f.s+=25*dt;
     const bounds=routeBounds(f);
     if(f.s>bounds.end){
       // Re-enter only after the complete animal has left the visible pond.
       const visible=f.spine.some(p=>p.x>-35&&p.x<w+35&&p.y>-35&&p.y<h+35);
       if(!visible){f.s=bounds.start;const p=path(f);f.x=p.x;f.y=p.y;f.a=heading;f.angular=0;f.panic=0;resetSpine(f);}
     }
     const home=path(f),ex=home.x-f.x,ey=home.y-f.y;
     const correction=schooling?.12:gait?.45:.7;
     let vx=dx*25+ex*correction,vy=dy*25+ey*correction;
     if(gait){const drift=Math.sin(time*.38+f.id*1.5)*2.2;vx+=nx*drift;vy+=ny*drift;}
     // Gentle, coherent changes of cadence, without random heading changes.
     const cadence=1+.06*Math.sin(time*.62+f.id*1.5);
     vx*=cadence;vy*=cadence;
     if(f.panic>0){
       let ax=f.x-f.threatX,ay=f.y-f.threatY;
       const distance=Math.hypot(ax,ay);
       if(distance<.001){ax=nx;ay=ny;}else{ax/=distance;ay/=distance;}
       const weight=Math.min(1,f.panic*1.7);
       vx=vx*(1-weight)+ax*(45+f.panic*105)*weight;
       vy=vy*(1-weight)+ay*(45+f.panic*105)*weight;
     }
     if(schooling){
       // Local, snapshot-based interactions: no global centre or permanent leader.
       const forwardX=Math.cos(f.a),forwardY=Math.sin(f.a),calm=1-clamp(f.panic*3,0,1);
       let sumX=0,sumY=0,sumAX=0,sumAY=0,total=0;
       for(const other of neighbours){
         if(other.id===f.id)continue;
         const ox=other.x-f.x,oy=other.y-f.y,d=Math.hypot(ox,oy);
         if(d<.001)continue;
         const along=ox*forwardX+oy*forwardY,lateral=-ox*forwardY+oy*forwardX;
         const safe=(f.length+other.length)*.36;
         if(d<safe){
           const repel=(1-d/safe)*24;
           vx-=ox/d*repel;vy-=oy/d*repel;
         }
         // Anticipate slower fish ahead primarily by easing speed, not turning sharply.
         if(along>0&&along<f.length*1.9&&Math.abs(lateral)<(f.length+other.length)*.19){
           const proximity=1-along/(f.length*1.9);
           f.socialPace=Math.min(f.socialPace,1-proximity*.58*calm);
         }
         const radius=f.length*2.5;
         if(d<radius&&along>-f.length*.35){
           const weight=(1-d/radius)*calm;
           sumX+=ox*weight;sumY+=oy*weight;
           sumAX+=Math.cos(other.a)*weight;sumAY+=Math.sin(other.a)*weight;total+=weight;
         }
       }
       if(total>.001){
         const cx=sumX/total,cy=sumY/total,d=Math.hypot(cx,cy)||1;
         const strength=Math.min(3,d*.035);
         vx+=cx/d*strength+(sumAX/total-forwardX)*2;
         vy+=cy/d*strength+(sumAY/total-forwardY)*2;
       }
     }else{
     // Short-range separation keeps the school loose rather than stacked.
     for(const other of fish){if(f===other)continue;
       const ax=f.x-other.x,ay=f.y-other.y,d=Math.hypot(ax,ay);
       const safe=(f.length+other.length)*.34;
       if(d>0&&d<safe){const strength=(1-d/safe)*15;vx+=ax/d*strength;vy+=ay/d*strength;}
     }
     }
     if(visitor){
       const ax=f.x-visitor.x,ay=f.y-visitor.y,d=Math.hypot(ax,ay),safe=visitor.length*.58;
       if(d>0&&d<safe){const strength=(1-d/safe)*48;vx+=ax/d*strength;vy+=ay/d*strength;}
     }
     // While fleeing, steer inward gently; normal travel can cross the edge.
     if(f.panic>.08){
       const m=45;
       if(f.x<m)vx+=(m-f.x)*1.7;if(f.x>w-m)vx-=(f.x-w+m)*1.7;
       if(f.y<m)vy+=(m-f.y)*1.7;if(f.y>h-m)vy-=(f.y-h+m)*1.7;
     }
     const target=Math.atan2(vy,vx),error=wrapAngle(target-f.a),limit=gait?.62+f.panic*2.5:.7+f.panic*2.8;
     f.angular=approach(f.angular,clamp(error*2.9,-limit,limit),5,dt);
     f.a=wrapAngle(f.a+f.angular*dt);
     // Slow down for tight turns; acceleration and recovery have inertia.
     const cruise=gait&&f.panic<.03?(20+f.effort*22)*f.socialPace:Math.hypot(vx,vy);
     const desired=clamp(cruise,schooling?9:17,52+f.panic*105)*(.58+.42*Math.max(0,Math.cos(error)));
     f.speed=approach(f.speed,desired,f.panic>.3?3.2:gait?(desired>f.speed?2.8:.65):1.4,dt);
     f.x+=Math.cos(f.a)*f.speed*dt;f.y+=Math.sin(f.a)*f.speed*dt;
     // Phase is continuous even when thrust fades during a glide.
     f.phase+=dt*(gait?.55+f.effort*4.6+f.panic*2:1.7+f.speed*.038+f.panic*3);
     // Each link follows the previous one with fixed length and limited curvature.
     const spacing=f.length/(N-1),oldHead=f.spine[0];
     oldHead.x=f.x;oldHead.y=f.y;let previousAngle=f.a+Math.PI;
     for(let i=1;i<N;i++){
       const prev=f.spine[i-1],p=f.spine[i],u=i/(N-1);
       const natural=Math.atan2(p.y-prev.y,p.x-prev.x);
       const effort=gait?.025+f.effort*.975:1;
       const startle=gait&&f.escapeAge<.28?Math.sin(f.escapeAge/.28*Math.PI)*.065*Math.sin(u*Math.PI):0;
       const wave=Math.sin(f.phase-u*4.6)*(.012+.055*u*u)*(1+f.panic*.6)*effort+startle;
       const maxBend=.14+.19*u;
       const a=previousAngle+clamp(wrapAngle(natural-previousAngle)+wave,-maxBend,maxBend);
       p.x=prev.x+Math.cos(a)*spacing;p.y=prev.y+Math.sin(a)*spacing;previousAngle=a;
     }
     stamp(f.spine[N-1].x,f.spine[N-1].y,1,.018+f.panic*.035);
   }
   ripples.forEach(r=>r.t+=dt);ripples=ripples.filter(r=>r.t<2.8);
 }
 function prepareBackground(){
   back.fillStyle=settings.lightmode?'#E4E0DB':'#010205';back.fillRect(0,0,w,h);
   if(!settings.grid)return;
   back.save();back.setTransform(1,0,0,1,0,0);back.strokeStyle=settings.lightmode?'rgba(61,53,48,'+(.075*settings.gridOpacity)+')':'rgba(185,200,211,'+(.055*settings.gridOpacity)+')';back.lineWidth=1;back.beginPath();
   for(let col=0;col<=cols;col++){const x=Math.round(col*cellX*dpr)+.5;back.moveTo(x,0);back.lineTo(x,h*dpr);}
   for(let row=0;row<=rows;row++){const y=Math.round(row*cellY*dpr)+.5;back.moveTo(0,y);back.lineTo(w*dpr,y);}
   back.stroke();back.restore();
 }
 function logoPosition(){const width=84;return {x:w-width-30,y:h-146.23*width/422.73-34-logoLift};}
 function fishColor(value){
   const b=clamp(value,0,1),anchor=7/11,{base,shadow,light}=palette;
   if(b<=anchor){const t=b/anchor;return base.map((c,i)=>Math.round(shadow[i]+(c-shadow[i])*t));}
   const t=(b-anchor)/(1-anchor)*.62;return base.map((c,i)=>Math.round(c+(light[i]-c)*t));
 }
 // Small deadband only at the existing texture/ramp threshold.
 // Glyphs, brightness, sampling grid and motion are preserved.
 function textureChoice(brightness,previous){
   if(previous===undefined)return brightness>.68;
   return previous?brightness>.665:brightness>.695;
 }
 function paintCell(char,x,y,brightness,body){
   const level=clamp(Math.round(brightness*11),0,11),key=mode+':'+char+':'+level+':'+(body?1:0);
   let sprite=sprites.get(key);
   if(!sprite){
     sprite=document.createElement('canvas');sprite.width=(cellX+4)*2;sprite.height=(cellY+4)*2;
     const g=sprite.getContext('2d');g.setTransform(2,0,0,2,0,0);const b=level/11,color=fishColor(b);
     g.font='8px Consolas, "Courier New", monospace';g.textAlign='center';g.textBaseline='middle';
     if(mode==='pixels'||mode==='circles'||(body&&mode==='hybrid')){
       const alpha=(mode==='pixels'||mode==='circles')?(.32+b*.62):clamp((b-.24)*1.1,.045,.75);
       g.fillStyle='rgba('+color.join(',')+','+alpha+')';
       if(mode==='circles'){
         g.beginPath();g.arc(2+cellX/2,2+cellY/2,Math.min(cellX,cellY)*.43,0,Math.PI*2);g.fill();
       }else g.fillRect(2.3,2.3,cellX-.6,cellY-.6);
     }
     if(mode!=='pixels'&&mode!=='circles'){
       const cx=2+cellX/2,cy=2+cellY/2;
       g.fillStyle='rgba(46,150,170,'+(.10*Math.min(1,settings.chroma))+')';g.fillText(char,cx-.65*settings.chroma,cy+.25*settings.chroma);
       g.fillStyle='rgba('+palette.base.join(',')+','+(.22*Math.min(1,settings.chroma))+')';g.fillText(char,cx+.7*settings.chroma,cy-.2*settings.chroma);
       g.fillStyle='rgb('+color.join(',')+')';g.fillText(char,cx,cy);
     }
     sprites.set(key,sprite);
   }
   art.drawImage(sprite,x-cellX/2-2,y-cellY/2-2,cellX+4,cellY+4);
 }
 // All geometry is converted straight to cells; no getImageData or readPixels.
 function draw(){
   art.clearRect(0,0,w,h);
   art.font='8px Consolas, "Courier New", monospace';art.textAlign='center';art.textBaseline='middle';
   const symbols='.:;t%SX8#@';
   function inside(x,y,poly){
     let hit=false;
     for(let i=0,j=poly.length-1;i<poly.length;j=i++){
       const a=poly[i],b=poly[j];
       if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)hit=!hit;
     }return hit;
   }
   for(let i=0;i<energy.length;i++)if(energy[i]>.035){
     art.fillStyle='rgba(105,176,196,'+Math.min(.38,energy[i]*.27)+')';
     art.fillRect((i%cols)*cellX+cellX/2,Math.floor(i/cols)*cellY+cellY/2,1.2,1.2);
   }
   const actors=visitor?fish.concat(visitor):fish;
   for(const f of actors){
     if(f.kind==='manta'){window.AkaManta.render(f,{paintCell,w,h,cellX,cellY});continue;}
     const points=f.spine,L=f.length;
     const history=f.textureHistory||new Map(),nextHistory=new Map();
     if(!points.length)continue;
     const isShark=f.kind!=='koi',widths=isShark?sharkWidths:koiWidths;
     const joint=points[3],front=points[2],back=points[4];
     let ux=front.x-back.x,uy=front.y-back.y,len=Math.hypot(ux,uy)||1;ux/=len;uy/=len;
     const world=(p,x,y,ax=ux,ay=uy)=>({x:p.x+ax*x-ay*y,y:p.y+ay*x+ax*y});
     const fan=(isShark ? .28 : .24)+.025*Math.sin(f.phase);
     const fins=[-1,1].map(side=>[
       world(joint,0,side*L*.07),world(joint,-L*.07,side*L*fan),
       world(joint,-L*.22,side*L*.17),world(joint,-L*.13,side*L*.03)
     ]);
     const tail=points[N-1],before=points[N-2];
     let tx=before.x-tail.x,ty=before.y-tail.y,tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
     const caudal=[world(tail,L*.02,0,tx,ty),world(tail,-L*.28,L*.19,tx,ty),
       world(tail,-L*.17,0,tx,ty),world(tail,-L*.28,-L*.19,tx,ty)];
     const head=points[0],hx=Math.cos(f.a),hy=Math.sin(f.a);
     const hammer=f.kind==='hammerhead'?[
       world(head,L*.025,-L*.22,hx,hy),world(head,-L*.04,-L*.235,hx,hy),world(head,-L*.075,-L*.17,hx,hy),
       world(head,-L*.065,-L*.045,hx,hy),world(head,-L*.065,L*.045,hx,hy),world(head,-L*.075,L*.17,hx,hy),
       world(head,-L*.04,L*.235,hx,hy),world(head,L*.025,L*.22,hx,hy),world(head,L*.038,0,hx,hy)
     ]:[];
     if(isShark){
       const p=points[8];
       for(const side of [-1,1])fins.push([world(p,0,L*.025*side),world(p,-L*.16,L*.12*side),world(p,-L*.13,0)]);
     }
     const all=points.concat(...fins,caudal,hammer),pad=L*.13;
     const segments=[];
     for(let i=0;i<N-1;i++){
       const a=points[i],b=points[i+1],sx=b.x-a.x,sy=b.y-a.y,ls=sx*sx+sy*sy||1;
       segments.push({a,sx,sy,ls,invLength:1/Math.sqrt(ls),i,r0:widths[i]*L*1.12,dr:(widths[i+1]-widths[i])*L*1.12});
     }
     const minX=Math.max(0,Math.floor((Math.min(...all.map(p=>p.x))-pad)/cellX));
     const maxX=Math.min(Math.ceil(w/cellX),Math.ceil((Math.max(...all.map(p=>p.x))+pad)/cellX));
     const minY=Math.max(0,Math.floor((Math.min(...all.map(p=>p.y))-pad)/cellY));
     const maxY=Math.min(Math.ceil(h/cellY),Math.ceil((Math.max(...all.map(p=>p.y))+pad)/cellY));
     for(let row=minY;row<maxY;row++)for(let col=minX;col<maxX;col++){
       const x=col*cellX+cellX/2,y=row*cellY+cellY/2;
       let nearest=Infinity,section=0,sideValue=0,axisX=1,axisY=0,bestSegment=null;
       for(const segment of segments){
         const {a,sx,sy,ls,i,invLength}=segment;
         const t=clamp(((x-a.x)*sx+(y-a.y)*sy)/ls,0,1);
         const px=a.x+sx*t,py=a.y+sy*t,ex=x-px,ey=y-py,radius=segment.r0+segment.dr*t;
         const ratio=(ex*ex+ey*ey)/(radius*radius||1);
         if(ratio<nearest){nearest=ratio;section=(i+t)/(N-1);sideValue=(ex*(-sy)+ey*sx)*invLength/(radius||1);axisX=sx;axisY=sy;bestSegment=segment;}
       }
       nearest=Math.sqrt(nearest);
       const isHammer=hammer.length&&inside(x,y,hammer);
       let coverage=nearest<=1?1:0;
       if((nearest>.72&&nearest<1.6)||isHammer){
         coverage=0;const q=bestSegment;
         for(const ox of [-.25,.25])for(const oy of [-.25,.25]){
           const sx=x+ox*cellX,sy=y+oy*cellY,t=clamp(((sx-q.a.x)*q.sx+(sy-q.a.y)*q.sy)/q.ls,0,1);
           const px=q.a.x+q.sx*t,py=q.a.y+q.sy*t,radius=q.r0+q.dr*t;
           if((sx-px)*(sx-px)+(sy-py)*(sy-py)<=radius*radius||(hammer.length&&inside(sx,sy,hammer)))coverage+=.25;
         }
       }
       let brightness,char,body=false;
       if(coverage>0||isHammer){
         body=true;
         if(isHammer){nearest=.35;section=.02;sideValue=((x-head.x)*(-hy)+(y-head.y)*hx)/(L*.235);}
         let marking=Math.sin(section*22+f.id)*Math.cos(sideValue*3.2+f.id*.6);
         if(f.kind==='tiger')marking=Math.sin(section*55+sideValue*1.7)*.85;
         const highlight=Math.exp(-Math.pow((sideValue+.18)/.46,2))*.23;
         brightness=clamp(.74-nearest*.25+marking*.13+highlight,.25,1);
         char=symbols[Math.min(symbols.length-1,Math.floor((1-brightness*.72)*(symbols.length-1)))];
         const textureKey=Math.floor(section*112)+':'+Math.floor((sideValue+1)*32);
         const textured=stable&&(mode==='ascii'||mode==='hybrid')?textureChoice(brightness,history.get(textureKey)):brightness>.68;
         if(stable)nextHistory.set(textureKey,textured);
         if(nearest>.86){char=Math.abs(axisX)>Math.abs(axisY)*1.8?'-':Math.abs(axisY)>Math.abs(axisX)*1.8?'|':axisX*axisY>0?'\\':'/';brightness*=.83;}
         else if(textured){
           // Surface coordinates keep the typographic texture attached to the body.
           const textureCode=(Math.floor(section*27)+Math.floor((sideValue+1)*4)*3+f.id*7)%8;
           char=':;tSX8%@'[textureCode];
         }
       }else if(fins.some(poly=>inside(x,y,poly))||inside(x,y,caudal)){
         brightness=.48+.19*Math.sin((x+y)*.2+f.id);char=brightness>.5?'+':':';
       }else continue;
       if(body)brightness*=.5+.5*coverage;
       paintCell(char,x,y,brightness,body);
     }
     // Retain only visible material samples from the last frame.
     if(stable)f.textureHistory=nextHistory;
     // No dedicated eye marks on any species.

   }
   window.AkaWaterOptions.splash(art,{ripples,drops,style:'ascii',lightmode:settings.lightmode});
   if(showLogo){
     const width=84,scale=width/422.73;art.save();art.globalAlpha=.64;
     const position=logoPosition();art.translate(position.x,position.y);art.scale(scale,scale);art.fillStyle='#e23033';art.fill(logoPath);art.restore();
   }
   composite();
 }
 function composite(){
   ctx.save();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.filter='none';
   if(effects)ctx.drawImage(background,0,0,w,h);else{ctx.fillStyle=settings.lightmode?'#E4E0DB':'#020203';ctx.fillRect(0,0,w,h);}
   if(settings.waterwaves)window.AkaWaterOptions.waves(ctx,{style:'interference',intensity:.65,w,h,time,lightmode:settings.lightmode});
   if(effects&&settings.glow>0){
     ctx.globalCompositeOperation=settings.lightmode?'multiply':'lighter';
     ctx.filter='blur(6px)';ctx.globalAlpha=(settings.lightmode?.13:.48)*settings.glow;ctx.drawImage(picture,0,0,w,h);
     ctx.filter='blur(1.6px)';ctx.globalAlpha=(settings.lightmode?.12:.3)*settings.glow;ctx.drawImage(picture,0,0,w,h);
   }
   ctx.globalCompositeOperation='source-over';ctx.filter='none';ctx.globalAlpha=1;ctx.drawImage(picture,0,0,w,h);
   if(effects){
     if(settings.scanlines){ctx.fillStyle='rgba(0,0,0,'+settings.scanlineOpacity+')';for(let y=0;y<h;y+=3)ctx.fillRect(0,y,w,.65);}
     if(grainPattern&&settings.grain>0){
       const noiseTick=reduced?0:Math.floor(time*10),ox=(noiseTick*37)%128,oy=(noiseTick*61)%128;
       ctx.save();ctx.globalAlpha=.22*settings.grain;ctx.translate(-ox,-oy);ctx.fillStyle=grainPattern;ctx.fillRect(0,0,w+128,h+128);ctx.restore();
     }
     if(vignette){ctx.globalAlpha=settings.vignetteOpacity*(settings.lightmode?.22:1);ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;}
   }
   ctx.restore();
 }
 function resetClock(){last=null;lastRender=null;accumulator=0;}
 function loop(now){
   if(!root.isConnected){observer.disconnect();cancelAnimationFrame(raf);return;}
   raf=requestAnimationFrame(loop);
   // This is a wallpaper: page visibility is not a reliable host pause signal.
   if(paused||!fish.length){resetClock();return;}
   const elapsed=last===null?0:Math.min(Math.max(0,(now-last)/1000),.08);last=now;
   accumulator=Math.min(.25,accumulator+elapsed);
   const interval=fps>0?1000/fps:0;
   if(lastRender!==null&&interval>0&&now-lastRender+.01<interval)return;
   let steps=0;while(accumulator>=1/60&&steps<8){update(1/60);accumulator-=1/60;steps++;}
   if(steps===8)accumulator=0;
   draw();renderCount++;
   if(lastRender===null||interval===0)lastRender=now;
   else lastRender+=Math.max(1,Math.floor((now-lastRender+.01)/interval))*interval;
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);
 const api=window.AkaKoi={
   setSettings(changes){
     const old={...settings};Object.assign(controls,changes);Object.assign(settings,controls,window.AkaWaterOptions.finish(controls));
     palette=window.AkaColorTheme.palette(settings.fishcolor,settings.lightmode);
     mode=settings.renderstyle;showLogo=settings.showlogo;allowSharks=settings.rarevisitors;
     if(!allowSharks)visitor=null;
     if((allowSharks&&!old.rarevisitors)||old.visitorinterval!==settings.visitorinterval)nextVisitorAt=visitorClock+waitForVisitor();
     if(old.renderstyle!==mode||old.chroma!==settings.chroma||old.fishcolor!==settings.fishcolor||old.lightmode!==settings.lightmode)sprites.clear();
     if(!settings.interaction)pointer=null;
     if(fish.length&&old.fishcount!==settings.fishcount){
       if(settings.fishcount<fish.length)fish.length=settings.fishcount;
       else while(fish.length<settings.fishcount)fish.push(createFish(fish.length));
     }
     if(old.quality!==settings.quality)resize();else if(old.grid!==settings.grid||old.gridOpacity!==settings.gridOpacity||old.lightmode!==settings.lightmode)prepareBackground();
     if(fish.length)draw();
   },
   setFPS(value){fps=value;resetClock();},
   setPaused(value){paused=value;if(value)pointer=null;resetClock();},
   getState(){return {settings:{...settings},controls:{...controls},paused,fps,time,visitorClock,renderCount,hasExtraLights:false,logoPosition:logoPosition(),
     logicalSize:{width:w,height:h},buffer:{width:canvas.width,height:canvas.height},
     fish:fish.map(f=>({x:f.x,y:f.y,panic:f.panic,length:f.length})),
     visitor:visitor?{kind:visitor.kind,length:visitor.length,x:visitor.x,y:visitor.y,a:visitor.a,phase:visitor.phase,speed:visitor.speed,panic:visitor.panic}:null,
     nextVisitorAt,spawnCount,ripples:ripples.length,drops:drops.length,cacheSize:sprites.size};},
   previewVisitor:()=>{if(allowSharks){spawnVisitor(true);draw();}},fishColor
 };
 document.addEventListener('visibilitychange',resetClock);
 window.AkaKoiHost.connect(api);resize();raf=requestAnimationFrame(loop);
})();
