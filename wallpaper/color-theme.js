/* Color chosen through Wallpaper Engine. Logo remains the brand's original red. */
(() => {
 function palette(raw,lightmode){
   const values=typeof raw==='string'?raw.trim().split(/\s+/).map(Number):[];
   const base=values.length===3&&values.every(Number.isFinite)?values.map(v=>Math.round(Math.max(0,Math.min(1,v))*255)):[226,48,51];
   const original=base[0]===226&&base[1]===48&&base[2]===51;
   const shadow=original?[65,14,15]:base.map(v=>Math.round(v*.2876));
   const light=lightmode?base.map(v=>Math.round(v*.62)):original?[255,170,158]:base.map(v=>Math.round(v+(255-v)*.56));
   return {base,shadow,light};
 }
 window.AkaColorTheme={palette};
})();
