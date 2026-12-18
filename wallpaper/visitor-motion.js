/* Artistic movement profiles informed by research-swimming-behavior.md. */
(() => {
 const profiles={
   mako:{speed:43,rate:3.25,wave:.017,power:4,bend:.10,sway:.022,tempo:.27},
   tiger:{speed:33,rate:2.35,wave:.033,power:2,bend:.16,sway:.065,tempo:.21},
   hammerhead:{speed:37,rate:2.7,wave:.024,power:2.8,bend:.13,sway:.04,tempo:.25},
   manta:{speed:29,rate:1.5,wave:.006,power:2,bend:.07,sway:.035,tempo:.18}
 };
 function update(f,dt,time,N,approach,clamp,wrapAngle){
   const p=profiles[f.kind]||profiles.hammerhead;
   f.age=(f.age||0)+dt;
   const target=f.route+Math.sin(f.age*p.tempo+f.id)*p.sway;
   const error=wrapAngle(target-f.a);
   f.angular=approach(f.angular||0,clamp(error*1.8,-.28,.28),2.8,dt);
   f.a=wrapAngle(f.a+f.angular*dt);
   // A small mako effort increase is independent of clicks.
   const burst=f.kind==='mako'?Math.pow(Math.max(0,Math.sin(f.age*.45-1)),8)*8:0;
   f.speed=approach(f.speed,p.speed+burst,.9,dt);
   f.x+=Math.cos(f.a)*f.speed*dt;f.y+=Math.sin(f.a)*f.speed*dt;
   f.phase+=dt*(p.rate+(f.kind==='manta'?0:burst*.065));
   f.panic=0;
   f.spine[0].x=f.x;f.spine[0].y=f.y;let previousAngle=f.a+Math.PI;
   for(let i=1;i<N;i++){
     const previous=f.spine[i-1],node=f.spine[i],u=i/(N-1);
     const natural=Math.atan2(node.y-previous.y,node.x-previous.x);
     const wave=Math.sin(f.phase-u*4.1)*p.wave*Math.pow(u,p.power);
     const limit=p.bend*(f.kind==='mako'?.4+.6*u:1);
     const a=previousAngle+clamp(wrapAngle(natural-previousAngle)+wave,-limit,limit);
     node.x=previous.x+Math.cos(a)*f.length/(N-1);
     node.y=previous.y+Math.sin(a)*f.length/(N-1);previousAngle=a;
   }
 }
 window.AkaVisitorMotion={profiles,update};
})();
