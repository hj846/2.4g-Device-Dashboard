const path = require('node:path');
const fs = require('node:fs/promises');

function registerAppIpc({app, ipcMain, dialog, nativeImage, service, getWindow}) {
ipcMain.handle('devices:snapshot', () => service.snapshot());
ipcMain.handle('devices:refresh', () => service.refresh());
ipcMain.handle('devices:set-dpi', (_event, id, value) => service.setDpi(id, value));
let artworkStore;
const getArtworkStore=()=>artworkStore??=require('./custom-artwork.cjs').createArtworkStore(path.join(app.getPath('userData'),'product-artwork'),nativeImage);
ipcMain.handle('artwork:list',()=>getArtworkStore().readAll());
let choosingArtwork=false;
ipcMain.handle('artwork:choose',async(event,id)=>{
  if(event.sender!==getWindow()?.webContents||choosingArtwork)return null;
  const device=service.snapshot().devices.find(d=>d.id===id);
  if(!device)throw Error('设备已移除，请重新选择设备');
  choosingArtwork=true;
  try{
    const result=await dialog.showOpenDialog(getWindow(),{title:'选择 '+device.model+' 的展示图',properties:['openFile'],filters:[{name:'产品图片',extensions:['png','jpg','jpeg','webp','bmp']}]});
    if(result.canceled||!result.filePaths[0])return null;
    return await getArtworkStore().save(device,result.filePaths[0]);
  }finally{choosingArtwork=false}
});
const wallpaperPath = () => path.join(app.getPath('userData'), 'wallpaper.png');
ipcMain.handle('appearance:wallpaper', async () => {
  try { return 'data:image/png;base64,' + (await fs.readFile(wallpaperPath())).toString('base64'); }
  catch { return null; }
});
ipcMain.handle('appearance:choose-wallpaper', async () => {
  const result = await dialog.showOpenDialog(getWindow(), {title:'选择背景壁纸',properties:['openFile'],filters:[{name:'图片',extensions:['png','jpg','jpeg','webp','bmp']}]});
  if(result.canceled || !result.filePaths[0])return null;
  const file=result.filePaths[0];
  if((await fs.stat(file)).size>32*1024*1024)throw Error('请选择小于 32 MB 的图片');
  let img=nativeImage.createFromBuffer(await fs.readFile(file));
  if(img.isEmpty())throw Error('无法读取这张图片，请换一张图片');
  const {width,height}=img.getSize();
  if(Math.max(width,height)>2560)img=img.resize(width>=height?{width:2560}:{height:2560});
  const png=img.toPNG();
  await fs.writeFile(wallpaperPath()+'.tmp',png);
  await fs.rename(wallpaperPath()+'.tmp',wallpaperPath());
  return 'data:image/png;base64,'+png.toString('base64');
});
ipcMain.handle('appearance:theme', (_event, mode) => {
  // The window chrome sits on paper in every palette; only the field card changes.
  getWindow()?.setTitleBarOverlay({color:'#00000000',symbolColor:'#202220',height:40});
});
}
module.exports = { registerAppIpc };
