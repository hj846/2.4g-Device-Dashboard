const path = require('node:path');
const { app, BrowserWindow, ipcMain, dialog, nativeImage } = require('electron');
const fs = require('node:fs/promises');
const { WindowsDeviceService } = require('./windows-device-service.cjs');

const { loadKnownKeyboards } = require('./hid-devices.cjs');

const service = new WindowsDeviceService();
let window;
let trayController;
let quitting=false;
function openMain(){
  if(!window||window.isDestroyed())createWindow();
  if(window.isMinimized())window.restore();
  window.show();window.focus();
}

function createWindow() {
  window = new BrowserWindow({
    title: 'NEXUS · 多品牌设备中心',
    width: 1225,
    height: 768,
    resizable: false,
    maximizable: true,
    backgroundColor: '#eef1ef',
    accentColor: false,
    titleBarStyle: 'hidden',
    titleBarOverlay: {
      color: '#eef1ef',
      symbolColor: '#28352d',
      height: 40
    },
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true
    }
  });
  window.setMenuBarVisibility(false);
  window.setMaximizable(true);
  window.loadFile(path.join(__dirname, 'index.html'));
  window.once('ready-to-show', () => window.show());
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.on('close',event=>{if(!quitting&&trayController){event.preventDefault();window.hide()}});
}

require('./app-ipc.cjs').registerAppIpc({app, ipcMain, dialog, nativeImage, service, getWindow:()=>window});

service.on('changed', snapshot => {
  if (window && !window.isDestroyed()) window.webContents.send('devices:changed', snapshot);
  trayController?.update(snapshot);
});

const primaryInstance = app.requestSingleInstanceLock();
if (!primaryInstance) app.quit();
else {
app.on('second-instance', openMain);
app.whenReady().then(() => {
  loadKnownKeyboards(app.getPath('userData'));
  createWindow();
  trayController=require('./tray.cjs').createTray({snapshot:()=>service.snapshot(),openMain,quit:()=>app.quit()});
  service.start();
});
}
app.on('before-quit', () => {quitting=true;service.stop();trayController?.destroy();trayController=null});
app.on('window-all-closed', () => {if(!trayController)app.quit()});
