const icons = {
  XIAOMI: './assets/xiaomi.png',
  MORKBLADE: './assets/morkblade.ico',
  HYPERX: './assets/hyperx.svg',
  ATK: './assets/atk.ico',
  RAPOO: './assets/rapoo.svg',
  AULA: './assets/aula.ico',
  MCHOSE: './assets/mchose.png',
  LOGITECH: './assets/logitech.png',
  KEYCHRON: './assets/keychron.png',
  STEELSERIES: './assets/steelseries-hires.png',
  RAZER: './assets/razer.png'
};
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let snapshot={devices:[],scanning:true},filter='on',selected=null;
let deviceColors={};
try{const saved=JSON.parse(localStorage.getItem('nexus.deviceColors')||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))deviceColors=saved}catch{}
const colorKey=d=>JSON.stringify([d.brandKey,d.id,window.deviceArtwork.find(d)]);
const artworkKey=d=>JSON.stringify([d.brandKey||d.brand||'',d.model||'',d.kind||''].map(s=>String(s).trim().toLowerCase().replace(/\s+/g,' ')));
let customArtwork={},uploading=false;
const failedPictures=new Set();
function genericPicture(d){
 const kind=/键盘|keyboard/i.test(d.kind)?'keyboard':/音响|音箱|扬声器|speaker/i.test(d.kind)?'speaker':/耳机|耳麦|headset|headphone/i.test(d.kind)?'headset':'mouse';
 return {src:'assets/products/generic/'+kind+'.png',generic:true,note:'通用示意图 · 点击上传真实展示图'};
}
const colorNames={Black:'黑色',White:'白色',Blue:'蓝色',Lilac:'淡紫色',Mint:'薄荷绿',Magenta:'品红色',Fluorescent_Yellow:'炽光黄',Lava_Red:'熔岩红',Raspberry_Pink:'树莓粉',Flame_Orange:'焰影橙',Ice_Berry_Pink:'冰莓粉',Morning_Mist_Blue:'晨雾蓝',Metallic_Iridescent:'幻境蓝'};
function colorName(value){return colorNames[value]||colorNames[value[0]?.toUpperCase()+value.slice(1)]||value.replaceAll('_',' ')}
function picture(d){
 const custom=customArtwork[artworkKey(d)];
 if(custom&&!failedPictures.has(custom))return {src:custom,custom:true,note:'自定义展示图 · 点击更换'};
 const official=window.deviceArtwork.find(d);
 if(official&&!failedPictures.has(official)){
  const colors=window.deviceArtwork.colors(d);
  const choice=colors.find(c=>c.src===deviceColors[colorKey(d)])||colors.find(c=>c.src===official)||colors[0];
  if(failedPictures.has(choice?.src))return genericPicture(d);
  return {src:choice?.src||official,color:choice?.color,switchable:colors.length>1,note:(colors.length>1?colorName(choice.color)+' · ':'')+'点击图片上传展示图'};
 }
 if(/basilisk x hyperspeed/i.test(d.model)&&!failedPictures.has('assets/products/basilisk.png'))return {src:'assets/products/basilisk.png',note:''};
 return genericPicture(d);
}
// Preserve existing elements during live updates so animations and images do not restart.
function updateMarkup(container,html){
 const template=document.createElement('template');template.innerHTML=html;
 function patch(parent,next){
  for(let i=0;i<next.childNodes.length;i++){
   const incoming=next.childNodes[i],current=Array.from(parent.childNodes).filter(n=>!n.classList?.contains("line-canvas"))[i];
   if(!current){parent.appendChild(incoming.cloneNode(true));continue}
   if(current.nodeType!==incoming.nodeType||current.nodeName!==incoming.nodeName){current.replaceWith(incoming.cloneNode(true));continue}
   if(current.nodeType===Node.TEXT_NODE){if(current.nodeValue!==incoming.nodeValue)current.nodeValue=incoming.nodeValue;continue}
   if(current.nodeType===Node.ELEMENT_NODE){
    for(const attr of Array.from(current.attributes))if(!incoming.hasAttribute(attr.name))current.removeAttribute(attr.name);
    for(const attr of incoming.attributes)if(current.getAttribute(attr.name)!==attr.value)current.setAttribute(attr.name,attr.value);
    patch(current,incoming);
   }
  }
  const children=Array.from(parent.childNodes).filter(n=>!n.classList?.contains("line-canvas"));
  children.slice(next.childNodes.length).forEach(n=>n.remove());
 }
 patch(container,template.content);
}

const listed=()=>snapshot.devices.filter(d=>(d.connected===true)===(filter==='on'));
let cardPalettes={};try{cardPalettes=JSON.parse(localStorage.getItem('nexus.cardPalettes')||'{}')}catch{}
function render(){
 const ds=listed();if(!ds.some(d=>d.id===selected))selected=ds[0]?.id;
 const index=ds.findIndex(d=>d.id===selected),scroll=$('hero').scrollLeft;
 const markup=ds.map((d,i)=>{
  const pic=picture(d),stored=cardPalettes[artworkKey(d)],palette=window.cardColorRules.choices.includes(stored)?stored:['pale','blue','black'][i%3],scheme=window.cardColorRules.resolve(d,pic);
  const colorStyle=palette==='device'?'--device-bg:'+scheme.background+';--device-line:'+scheme.line+';--device-text:'+scheme.text+';--device-plate:'+scheme.plate:'';
  const battery=d.isWired?'有线连接':d.battery==null?'电量未知':'<span class="battery" style="--level:'+Number(d.battery)+'%"><i></i></span>'+Number(d.battery)+'%';
  return '<article class="visual device-card" data-connected="'+String(d.connected===true)+'" data-device="'+esc(d.id)+'" data-palette="'+palette+'" style="'+colorStyle+'" aria-label="'+esc(d.brand+' '+d.model)+'">'+
   '<header class="card-brand">'+(icons[d.brandKey]?'<img class="brand-logo" src="'+icons[d.brandKey]+'" alt="">':'')+'<span>'+esc(d.brand||d.brandKey)+'</span></header>'+
   '<button class="product-switch" type="button" aria-label="上传 '+esc(d.model)+' 展示图" title="'+esc(pic.note)+'"><img class="product" src="'+esc(pic.src)+'" alt="'+esc(d.model)+'"></button>'+
   '<div class="card-caption"><p class="card-kind">'+esc(d.kind)+' · '+esc(d.connected?'已连接':'未连接')+'</p><h2>'+esc(d.model)+'</h2><div class="card-power">'+battery+'</div><p class="card-connection">'+esc(d.connection||'连接方式未知')+'</p><div class="card-actions"><button class="palette-switch" type="button" title="灰黑 → 蓝白 → 黑红 → 设备配色">'+esc(palette==='device'?scheme.source+'配色 · '+scheme.name:'切换卡片配色')+'</button>'+(pic.switchable?'<button class="color-switch" type="button">产品配色</button>':'')+'</div></div></article>';
 }).join('');
 updateMarkup($('hero'),markup||'<div class="empty">'+(snapshot.scanning?'正在识别设备…':'当前筛选下没有设备')+'</div>');$('hero').scrollLeft=scroll;
 document.querySelectorAll('.product').forEach(img=>{img.onerror=()=>{const source=img.getAttribute('src');if(source.includes('/generic/'))return;failedPictures.add(source);render()}});
 $('prev').disabled=index<=0;$('next').disabled=index<0||index>=ds.length-1;
 $('position').textContent=ds.length+' 台设备';
 $('scanStatus').textContent=snapshot.error||(snapshot.scanning?'正在更新设备状态…':'本机设备 · 状态随设备上报更新');
}
function select(id){selected=id;render();Array.from($('hero').querySelectorAll('[data-device]')).find(e=>e.dataset.device===id)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest',inline:'nearest'})}
function cycleColor(){
 const d=listed().find(d=>d.id===selected);if(!d)return;
 const colors=window.deviceArtwork.colors(d);if(colors.length<2)return;
 const i=colors.findIndex(c=>c.src===picture(d).src);
 deviceColors[colorKey(d)]=colors[(i+1)%colors.length].src;
 cardPalettes[artworkKey(d)]='device';try{localStorage.setItem('nexus.cardPalettes',JSON.stringify(cardPalettes))}catch{}
 try{localStorage.setItem('nexus.deviceColors',JSON.stringify(deviceColors))}catch{}
 render();
}
async function uploadArtwork(){
 const d=listed().find(d=>d.id===selected);if(!d||uploading)return;
 uploading=true;
 try{const result=await window.deviceAPI.chooseArtwork(d.id);if(result){customArtwork[result.key]=result.src;failedPictures.delete(result.src);render()}}
 catch(error){$('scanStatus').textContent='展示图上传失败：'+error.message}
 finally{uploading=false}
}
$('hero').addEventListener('click',e=>{const card=e.target.closest('[data-device]');if(!card)return;selected=card.dataset.device;if(e.target.closest('.palette-switch')){const d=listed().find(d=>d.id===selected),choices=window.cardColorRules.choices;cardPalettes[artworkKey(d)]=choices[(choices.indexOf(card.dataset.palette)+1)%choices.length];try{localStorage.setItem('nexus.cardPalettes',JSON.stringify(cardPalettes))}catch{}render()}else if(e.target.closest('.color-switch'))cycleColor();else if(e.target.closest('.product-switch'))uploadArtwork()});
function move(step){const ds=listed(),i=ds.findIndex(d=>d.id===selected);if(ds[i+step])select(ds[i+step].id)}
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
$('settings').onclick=()=>$('preferences').showModal();
document.addEventListener('keydown',e=>{if($('preferences').open)return;if(e.key==='ArrowRight'){e.preventDefault();move(1)}if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}});
window.deviceAPI.onChanged(next=>{snapshot=next;render()});
window.deviceAPI.snapshot().then(next=>{snapshot=next;render()}).catch(()=>{$('scanStatus').textContent='设备读取失败，请重新启动应用'});
render();
window.deviceAPI.artwork?.().then(saved=>{customArtwork={...saved,...customArtwork};render()}).catch(()=>{});
