/* Isolated art-direction studies; no simulation or visitor interaction changes. */
(() => {
 const presets={
   current:{label:'Atual',glow:1,chroma:1,grain:1,scanlines:true,scanlineOpacity:.12,gridOpacity:1,vignetteOpacity:1},
   phosphor:{label:'Fósforo limpo',glow:.65,chroma:.18,grain:.22,scanlines:true,scanlineOpacity:.045,gridOpacity:.45,vignetteOpacity:.7},
   crt:{label:'CRT suave',glow:1.15,chroma:.65,grain:.65,scanlines:true,scanlineOpacity:.17,gridOpacity:.65,vignetteOpacity:1.15},
   print:{label:'Grão analógico',glow:.22,chroma:0,grain:1.5,scanlines:false,scanlineOpacity:0,gridOpacity:.25,vignetteOpacity:.5}
 };
 function splash(g,{ripples,drops,style,lightmode=false}){
   g.save();g.lineWidth=.8;const ink=lightmode?'104,69,76':'202,127,134';
   for(const r of ripples){
     const count=style==='quiet'?2:3;
     for(let ring=0;ring<count;ring++){
       const age=r.t-ring*(style==='quiet'?.2:.14);if(age<0)continue;
       const t=Math.min(1,age/2.25),ease=1-Math.pow(1-t,2.2);
       const radius=4+ease*(style==='quiet'?92:116),alpha=Math.pow(1-t,1.8)*(style==='quiet'?.36:.48);
       if(alpha<.005)continue;
       g.strokeStyle=`rgba(192,131,140,${alpha})`;
       if(style==='quiet'){
         g.beginPath();g.ellipse(r.x,r.y,radius,radius*.78,0,0,Math.PI*2);g.stroke();
       }else if(style==='ascii'){
         const n=Math.max(18,Math.floor(radius*.65));
         g.fillStyle=`rgba(${ink},${alpha})`;
         for(let j=0;j<n;j++){
           if((j+ring*3)%9===0)continue;
           const a=j/n*Math.PI*2,warp=1+.025*Math.sin(a*5+ring);
           g.fillText(j%5===0?'+':j%2===0?':':'.',r.x+Math.cos(a)*radius*warp,r.y+Math.sin(a)*radius*.78*warp);
         }
       }else{
         // Four radial crests: broad water movement, without particle spray.
         g.beginPath();
         for(let j=0;j<=100;j++){
           const a=j/100*Math.PI*2,warp=1+.07*Math.sin(a*4+ring*.8)*(1-t);
           const x=r.x+Math.cos(a)*radius*warp,y=r.y+Math.sin(a)*radius*.78*warp;
           j?g.lineTo(x,y):g.moveTo(x,y);
         }g.stroke();
         if(ring===0){g.fillStyle=`rgba(226,48,51,${alpha*.5})`;g.fillRect(r.x-1,r.y-1,2,2);}
       }
     }
   }
   if(style==='ascii')for(let i=0;i<drops.length;i++){
     const p=drops[i];if(i%3)continue;
     const fade=Math.max(0,1-p.t/p.life);
     g.fillStyle=`rgba(${lightmode?'104,69,76':'215,145,144'},${fade*.5})`;g.fillText(p.t<.1?'+':"'",p.x,p.y);
   }
   g.restore();
 }
 function waves(g,{style,intensity,w,h,time,lightmode=false}){
   if(style==='none'||intensity<=0)return;
   g.save();g.lineWidth=.65;
   g.strokeStyle=`rgba(121,137,153,${.12*intensity})`;
   if(style==='swell'){
     for(let lane=-70;lane<h+70;lane+=62){
       g.beginPath();for(let x=-10;x<=w+10;x+=10){
         const y=lane+Math.sin(x*.011-time*.55+lane*.017)*10+Math.sin(x*.023+time*.22)*2;
         x===-10?g.moveTo(x,y):g.lineTo(x,y);
       }g.stroke();
     }
   }else if(style==='current'){
     const dx=.78,dy=-Math.sqrt(1-dx*dx),nx=-dy,ny=dx,extent=Math.hypot(w,h);
     for(let lane=-extent;lane<extent;lane+=76){
       g.beginPath();let first=true;
       for(let s=-extent;s<extent;s+=14){
         const drift=lane+Math.sin(s*.014-time*.8+lane*.011)*7;
         const x=w/2+dx*s+nx*drift,y=h/2+dy*s+ny*drift;
         first?g.moveTo(x,y):g.lineTo(x,y);first=false;
       }g.stroke();
     }
   }else{
     g.font='7px Consolas, monospace';g.textAlign='center';
     for(let y=8;y<h;y+=16)for(let x=8;x<w;x+=16){
       const field=Math.sin(x*.026+y*.012-time*.55)+Math.sin(x*.014-y*.031+time*.4);
       const crest=Math.max(0,(field-1.12)/.88);if(crest<.03)continue;
       g.fillStyle=`rgba(${lightmode?'94,79,84':'139,111,123'},${crest*(lightmode?.32:.25)*intensity})`;g.fillText('~',x,y);
     }
   }
   g.restore();
 }
 function finish(controls){
   const p=presets[controls.retrofinish==='crt'?'crt':'phosphor'];
   return {glow:controls.glow*p.glow,chroma:controls.chroma*p.chroma,grain:controls.grain*p.grain,
     scanlines:controls.scanlines&&p.scanlines,scanlineOpacity:p.scanlineOpacity,
     gridOpacity:p.gridOpacity,vignetteOpacity:p.vignetteOpacity};
 }
 // The slow background field updates at 10 Hz; fish retain the host frame rate.
 let waveLayer=null,waveKey='';
 function cachedWaves(g,options){
   const key=[Math.ceil(options.w),Math.ceil(options.h),Math.floor(options.time*10),options.intensity,options.lightmode].join(':');
   if(!waveLayer)waveLayer=document.createElement('canvas');
   if(key!==waveKey){
     const width=Math.ceil(options.w),height=Math.ceil(options.h);
     if(waveLayer.width!==width||waveLayer.height!==height){waveLayer.width=width;waveLayer.height=height;}
     const field=waveLayer.getContext('2d');field.clearRect(0,0,width,height);
     waves(field,options);waveKey=key;
   }
   g.drawImage(waveLayer,0,0,options.w,options.h);
 }
 window.AkaWaterOptions={splash,waves:cachedWaves,finish};
})();
