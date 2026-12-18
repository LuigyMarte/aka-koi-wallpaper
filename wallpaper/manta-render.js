/* Top-view deformable pectoral fins. No eyes, lights or shaders. */
(() => {
 function mesh(f){
   const L=f.length,c=Math.cos(f.a),s=Math.sin(f.a);
   const world=(x,y)=>({x:f.x+x*c-y*s,y:f.y+x*s+y*c});
   const wings=[-1,1].map(side=>{
     const leading=[],trailing=[];
     for(let i=0;i<=8;i++){
       const u=i/8;
       const bend=.72*Math.sin(f.phase-u*.8);
       const span=(.065+.53*u*Math.cos(bend*u))*L;
       const pitch=Math.sin(f.phase-u*.8+.5)*.025*L*u*u;
       leading.push(world((- .05-.22*u)*L+pitch,side*span));
       trailing.push(world((-.47+.2*u)*L+pitch,side*span));
     }
     return leading.concat(trailing.reverse());
   });
   const body=[[.04,-.045],[-.055,-.12],[-.29,-.12],[-.46,-.035],[-.46,.035],[-.29,.12],[-.055,.12],[.04,.045]].map(([x,y])=>world(x*L,y*L));
   const lobes=[-1,1].map(side=>[[.02,side*.04],[.095,side*.052],[.09,side*.085],[-.04,side*.095]].map(([x,y])=>world(x*L,y*L)));
   return {wings,body,lobes};
 }
 function inside(x,y,poly){let hit=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
   const a=poly[i],b=poly[j];if((a.y>y)!==(b.y>y)&&x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)hit=!hit;
 }return hit;}
 function render(f,{paintCell,w,h,cellX,cellY}){
   const shapes=mesh(f),polys=[shapes.body,...shapes.wings,...shapes.lobes],points=polys.flat().concat(f.spine);
   const minX=Math.max(0,Math.floor((Math.min(...points.map(p=>p.x))-4)/cellX));
   const maxX=Math.min(Math.ceil(w/cellX),Math.ceil((Math.max(...points.map(p=>p.x))+4)/cellX));
   const minY=Math.max(0,Math.floor((Math.min(...points.map(p=>p.y))-4)/cellY));
   const maxY=Math.min(Math.ceil(h/cellY),Math.ceil((Math.max(...points.map(p=>p.y))+4)/cellY));
   const c=Math.cos(f.a),s=Math.sin(f.a),L=f.length;
   for(let row=minY;row<maxY;row++)for(let col=minX;col<maxX;col++){
     const x=col*cellX+cellX/2,y=row*cellY+cellY/2;
     let coverage=0;
     for(const ox of [-.25,.25])for(const oy of [-.25,.25])if(polys.some(p=>inside(x+ox*cellX,y+oy*cellY,p)))coverage+=.25;
     const localX=((x-f.x)*c+(y-f.y)*s)/L,localY=(-(x-f.x)*s+(y-f.y)*c)/L;
     let tail=false;
     if(!coverage&&localX<-.42){
       for(let i=6;i<f.spine.length-1;i++){
         const a=f.spine[i],b=f.spine[i+1],dx=b.x-a.x,dy=b.y-a.y;
         const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy)/(dx*dx+dy*dy||1)));
         if(Math.hypot(x-a.x-dx*t,y-a.y-dy*t)<2.1){tail=true;break;}
       }
     }
     if(!coverage&&!tail)continue;
     const marking=Math.sin(localX*24+f.id)*Math.cos(localY*8+f.id*.6);
     const b=tail?.44:Math.max(.3,Math.min(1,.7-Math.abs(localY)*.23+marking*.13))*(.5+.5*coverage);
     const code=((Math.floor((localX+2)*27)+Math.floor((localY+1)*4)*3+f.id*7)%8+8)%8;
     paintCell(tail?':':':;tSX8%@'[code],x,y,b,!tail);
   }
 }
 window.AkaManta={mesh,render};
})();
