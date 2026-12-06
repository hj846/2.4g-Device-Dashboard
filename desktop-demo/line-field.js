(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const entries=new Map(),samples=new Map();
 let frame=0;function wake(){if(!frame)frame=requestAnimationFrame(draw)}
 const resize=new ResizeObserver(wake);const visibility=new IntersectionObserver(list=>{for(const item of list){const e=entries.get(item.target);if(e)e.visible=item.isIntersecting}wake()});
 const toggle=document.getElementById("motionToggle");let enabled=!reduced.matches;toggle.onclick=()=>{if(reduced.matches)return;enabled=!enabled;toggle.setAttribute("aria-pressed",String(enabled));toggle.textContent=enabled?"暂停动效":"开启动效";wake()};
 const noiseTable=new Float32Array(16384);let seed=7319;for(let i=0;i<16384;i++){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;noiseTable[i]=(seed>>>0)/4294967295*2-1}
 function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);const n=(x,y)=>noiseTable[(y&127)*128+(x&127)];return (n(ix,iy)*(1-a)+n(ix+1,iy)*a)*(1-b)+(n(ix,iy+1)*(1-a)+n(ix+1,iy+1)*a)*b}
 reduced.addEventListener("change",()=>{enabled=!reduced.matches;toggle.disabled=reduced.matches;toggle.setAttribute("aria-pressed",String(enabled));toggle.textContent=enabled?"暂停动效":"开启动效";wake()});
 const widths=[.38,1.12,2.28,3.80],opacity=[.15,.64,.93,1];
 function build(img){
  if(!img.complete||!img.naturalWidth)return;
  const parent=img.classList.contains('product')?img.closest('.visual'):img.closest('.tile');
  if(!parent)return;
  const source=img.currentSrc||img.src;
  let entry=entries.get(parent);
  if(entry?.source===source&&entry.canvas.isConnected)return;
  parent.querySelector('.line-canvas')?.remove();
  const canvas=document.createElement('canvas');canvas.className='line-canvas';canvas.setAttribute('aria-hidden','true');parent.append(canvas);
  let table=samples.get(source);
  if(!table){const sample=document.createElement('canvas');sample.width=sample.height=300;const ctx=sample.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  const scale=Math.min(290/img.naturalWidth,290/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;ctx.drawImage(img,(300-w)/2,(300-h)/2,w,h);
  const pixels=ctx.getImageData(0,0,300,300).data;table=new Float32Array(3600);
  for(let y=0;y<60;y++)for(let x=0;x<60;x++){let sum=0;for(let j=0;j<5;j++)for(let i=0;i<5;i++){const p=((y*5+j)*300+x*5+i)*4;sum+=pixels[p+3]/255*(.3+.7*(1-(.2126*pixels[p]+.7152*pixels[p+1]+.0722*pixels[p+2])/255))}table[y*60+x]=sum/25}
  sample.width=sample.height=0;samples.set(source,table);if(samples.size>80)samples.delete(samples.keys().next().value)}
  let left=60,right=0,top=60,bottom=0;for(let y=0;y<60;y++)for(let x=0;x<60;x++)if(table[y*60+x]>.04){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y)}
  entry={canvas,source,table,bounds:{width:Math.max(1,right-left+1),height:Math.max(1,bottom-top+1),cx:(left+right+1)/2,cy:(top+bottom+1)/2},pointer:null,hover:0,focus:false};entries.set(parent,entry);resize.observe(parent);visibility.observe(parent);
  parent.onpointermove=event=>{const r=canvas.getBoundingClientRect();entry.pointer={x:event.clientX-r.left,y:event.clientY-r.top};wake()};
  parent.onpointerleave=()=>{entry.pointer=null;wake()};
  parent.onpointerdown=parent.onpointermove;parent.onfocusin=()=>{entry.focus=true;wake()};parent.onfocusout=()=>{entry.focus=false;wake()};
 }
 function scan(){document.querySelectorAll('.product,.thumb').forEach(img=>{build(img);if(!img.complete)img.addEventListener('load',()=>build(img),{once:true})});for(const [parent] of entries)if(!parent.isConnected){resize.unobserve(parent);visibility.unobserve(parent);entries.delete(parent)}wake()}
 let queued=false;new MutationObserver(()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;scan()})}).observe(document.getElementById('hero').parentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','open','data-theme','data-palette','style']});
 let last=0,elapsed=0;
 function draw(time){
  frame=0;if(document.hidden){last=0;return}const moving=enabled&&!reduced.matches&&!document.querySelector("dialog[open]");if(moving&&last)elapsed+=Math.min(time-last,50);last=time;
  for(const [parent,e] of entries){
   if(e.visible===false)continue;
   const rect=e.canvas.getBoundingClientRect();if(!rect.width||!rect.height)continue;
   const ratio=devicePixelRatio||1;
   if(e.canvas.width!==Math.round(rect.width*ratio)||e.canvas.height!==Math.round(rect.height*ratio)){e.canvas.width=Math.round(rect.width*ratio);e.canvas.height=Math.round(rect.height*ratio)}
   const c=e.canvas.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,rect.width,rect.height);
   const hero=parent.classList.contains('visual'),dark=hero&&['blue','black'].includes(parent.dataset.palette);
   e.hover=reduced.matches?(e.pointer?1:0):e.hover+((e.pointer?1:0)-e.hover)*.14;
   const unit=Math.min(rect.width*.88/e.bounds.width,rect.height*.93/e.bounds.height),ox=rect.width/2-unit*e.bounds.cx,oy=rect.height/2-unit*e.bounds.cy;
   const groups=[[],[],[],[]],candidates=[];
   for(let y=0;y<30;y++)for(let x=0;x<60;x++){
    const base=(e.table[y*120+x]+e.table[y*120+60+x])/2,px=ox+x*unit,py=oy+y*2*unit;
    const dx=e.pointer?px-e.pointer.x:Infinity,dy=e.pointer?py-e.pointer.y:0;
    const local=Math.exp(-Math.pow(dx/(hero?40:12),2))*Math.exp(-Math.pow(dy/(hero?90:24),2));
    const value=Math.max(0,Math.min(1,base*.94+noise(x*.15+3,y*.32-elapsed*.00017)*.12*(.25+base*.75)+local*.16));
    const level=value<.12?0:value<.42?1:value<.89?2:3;groups[level].push(px,py);
    if(value>.42)candidates.push({x,y,value});
   }
   c.lineCap='butt';c.strokeStyle=parent.dataset.palette==='device'?getComputedStyle(parent).getPropertyValue('--device-line').trim():dark?(parent.dataset.palette==='blue'?'#c2dcff':'#ec353e'):'#202220';
   groups.forEach((points,i)=>{c.lineWidth=widths[i]*unit/5.25;c.globalAlpha=opacity[i];c.beginPath();for(let j=0;j<points.length;j+=2){c.moveTo(points[j],points[j+1]);c.lineTo(points[j],points[j+1]+Math.max(.2,unit*2-.7))}c.stroke()});c.globalAlpha=1;
   if(hero&&(e.pointer||e.focus)){
    candidates.sort((a,b)=>b.value-a.value);const chosen=[];for(const p of candidates){if(chosen.every(q=>Math.hypot(p.x-q.x,(p.y-q.y)*2)>16))chosen.push(p);if(chosen.length===3)break}
    c.strokeStyle=dark?'#91dcff':'#267dff';c.fillStyle=c.strokeStyle;c.lineWidth=1;c.font='9px Consolas';
    for(const p of chosen){const x=ox+(p.x-4)*unit,y=oy+(p.y*2-4)*unit;c.globalAlpha=.08;c.fillRect(x,y,8*unit,8*unit);c.globalAlpha=.85;c.strokeRect(x,y,8*unit,8*unit);c.fillText(p.x+','+(p.y*2),x,y-3)}c.globalAlpha=1;
   }
  }
  if(moving&&[...entries.values()].some(e=>e.visible!==false))wake();
 }
 document.addEventListener('visibilitychange',()=>{last=0;wake()});
 let resolution;function watchDpr(){resolution=matchMedia('(resolution: '+devicePixelRatio+'dppx)');resolution.addEventListener('change',()=>{watchDpr();wake()},{once:true})}watchDpr();
 toggle.disabled=reduced.matches;toggle.title=reduced.matches?'系统已启用减少动态效果':'';toggle.setAttribute('aria-pressed',String(enabled));toggle.textContent=enabled?'暂停动效':'开启动效';
 scan();wake();
})();
