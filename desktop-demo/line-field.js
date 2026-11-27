(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const entries=new Map();
 const widths=[1,2,3,4];
 function build(img){
  if(!img.complete||!img.naturalWidth)return;
  const parent=img.classList.contains('product')?img.closest('.visual'):img.closest('.tile');
  if(!parent)return;
  const source=img.currentSrc||img.src;
  let entry=entries.get(parent);
  if(entry?.source===source&&entry.canvas.isConnected)return;
  parent.querySelector('.line-canvas')?.remove();
  const canvas=document.createElement('canvas');canvas.className='line-canvas';canvas.setAttribute('aria-hidden','true');parent.append(canvas);
  const sample=document.createElement('canvas');sample.width=70;sample.height=100;
  const ctx=sample.getContext('2d',{willReadFrequently:true});
  const scale=Math.min(58/img.naturalWidth,76/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
  ctx.drawImage(img,(70-w)/2,(100-h)/2,w,h);
  let pixels;try{pixels=ctx.getImageData(0,0,70,100).data}catch{return}
  entry={canvas,source,pixels,pointer:null,hover:0};entries.set(parent,entry);
  parent.onpointermove=event=>{const r=canvas.getBoundingClientRect();entry.pointer={x:event.clientX-r.left,y:event.clientY-r.top}};
  parent.onpointerleave=()=>{entry.pointer=null};
 }
 function scan(){document.querySelectorAll('.product,.thumb').forEach(img=>{build(img);if(!img.complete)img.addEventListener('load',()=>build(img),{once:true})});for(const [parent] of entries)if(!parent.isConnected)entries.delete(parent)}
 let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;scan()})}).observe(document.getElementById('hero').parentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
 let last=0;
 function draw(time){
  requestAnimationFrame(draw);if(document.hidden||time-last<32)return;last=time;
  for(const [parent,e] of entries){
   const rect=e.canvas.getBoundingClientRect();if(!rect.width||!rect.height)continue;
   const ratio=devicePixelRatio||1;
   if(e.canvas.width!==Math.round(rect.width*ratio)||e.canvas.height!==Math.round(rect.height*ratio)){e.canvas.width=Math.round(rect.width*ratio);e.canvas.height=Math.round(rect.height*ratio)}
   const c=e.canvas.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,rect.width,rect.height);
   const hero=parent.classList.contains('visual'),dark=hero&&['purple','night','glass','wallpaper'].includes(document.body.dataset.theme);
   e.hover=reduced.matches?(e.pointer?1:0):e.hover+((e.pointer?1:0)-e.hover)*.14;
   const unit=Math.min(rect.width/70,rect.height/100),ox=(rect.width-unit*70)/2,oy=(rect.height-unit*100)/2;
   for(let y=0;y<100;y+=3)for(let x=0;x<70;x+=2){const p=(y*70+x)*4,a=e.pixels[p+3]/255;if(a<.12)continue;
    const lum=(e.pixels[p]*.2126+e.pixels[p+1]*.7152+e.pixels[p+2]*.0722)/255;
    c.lineWidth=widths[Math.min(3,Math.floor((1-lum)*4))];
    // Geometry is fixed: only light intensity travels inside the sampled silhouette.
    const px=ox+x*unit,py=oy+y*unit;
    const flow=reduced.matches?0:Math.pow((Math.sin(y*.085+x*.045-time/1050)+1)/2,7);
    const distance=e.pointer?Math.hypot(px-e.pointer.x,py-e.pointer.y):Infinity;
    const local=Math.exp(-Math.pow(distance/(hero?65:20),2))*e.hover;
    const ripple=reduced.matches||!e.pointer?0:Math.pow((Math.cos(distance*.09-time/240)+1)/2,3)*local;
    const light=Math.min(1,flow*(hero?.65:.3)+local*.8+ripple*.3);
    const base=dark?[142,151,164]:[32,34,32],peak=dark?[250,250,248]:[33,82,231];
    c.strokeStyle='rgb('+base.map((v,i)=>Math.round(v+(peak[i]-v)*light)).join(',')+')';
    c.beginPath();c.moveTo(px,py);c.lineTo(px,oy+(y+2)*unit);c.stroke();
   }
  }
 }
 scan();requestAnimationFrame(draw);
})();
