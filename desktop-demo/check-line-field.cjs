const {app,BrowserWindow,ipcMain}=require('electron');const assert=require('node:assert/strict'),path=require('node:path');
app.whenReady().then(async()=>{
 ipcMain.handle('devices:snapshot',()=>({devices:[{id:'one',brandKey:'LOGITECH',brand:'Logitech',model:'G Pro X Superlight',kind:'鼠标',connected:true,battery:82,connection:'2.4G 接收器'}]}));
 ipcMain.handle('artwork:list',()=>({}));ipcMain.handle('appearance:wallpaper',()=>null);ipcMain.handle('appearance:theme',()=>{});
 const w=new BrowserWindow({width:1225,height:768,show:false,webPreferences:{offscreen:true,backgroundThrottling:false,preload:path.join(__dirname,'preload.cjs')}});

 await w.loadFile(path.join(__dirname,'index.html'));w.webContents.debugger.attach('1.3');await w.webContents.debugger.sendCommand('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});const js=s=>w.webContents.executeJavaScript(s);await new Promise(r=>setTimeout(r,600));
 assert(await js("document.querySelectorAll('.line-canvas').length===2"));
 assert(await js("document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight"));
 assert(await js("getComputedStyle(document.querySelector('.product')).opacity==='0'"));
 assert(await js("matchMedia('(prefers-reduced-motion: reduce)').matches"));
 const before=await js("document.querySelector('.line-canvas').toDataURL()");await new Promise(r=>setTimeout(r,300));assert.equal(await js("document.querySelector('.line-canvas').toDataURL()"),before);
 assert(await js("document.querySelector('.product-switch').focus();document.activeElement.matches('.product-switch')"));
 assert(await js("Math.abs(document.querySelector('.visual').getBoundingClientRect().width/document.querySelector('.visual').getBoundingClientRect().height-.7)<.02"));
 await w.webContents.debugger.sendCommand('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
 await js("window.readPixels=()=>Array.from(document.querySelector('.line-canvas').getContext('2d').getImageData(0,0,document.querySelector('.line-canvas').width,document.querySelector('.line-canvas').height).data);window.firstPixels=readPixels()");
 await new Promise(r=>setTimeout(r,400));
 assert(await js("readPixels().some((v,i)=>i%4!==3&&v!==firstPixels[i])"));
 assert(await js("readPixels().every((v,i)=>i%4!==3||(Math.abs(v-firstPixels[i])<=2 && (v===0)===(firstPixels[i]===0)))"));
 await js("const c=document.querySelector('.line-canvas').getBoundingClientRect();document.querySelector('.visual').dispatchEvent(new PointerEvent('pointermove',{clientX:c.x+c.width/2,clientY:c.y+c.height/2}));window.firstPixels=readPixels()");
 await new Promise(r=>setTimeout(r,150));
 assert(await js("readPixels().some((v,i)=>i%4!==3&&v!==firstPixels[i])"));
 console.log('Line field: static geometry, flowing light, pointer interaction, reduced motion, keyboard focus and layout passed.');w.destroy();app.exit(0);
}).catch(e=>{console.error(e);app.exit(1)});
