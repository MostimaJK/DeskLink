const {app, BrowserWindow, ipcMain} = require('electron');
const path = require('node:path');
const os = require('node:os');
const {callEngine} = require('./engine.cjs');
const {discovery} = require('./discovery.cjs');
let hostId = '', engineError = '', lan, timer, refreshing = false;
async function refresh(){
  if (refreshing) return;
  refreshing = true;
  try {
    const info = await callEngine('get_host_info');
    hostId = info.signalingState === 'connected' ? String(info.deviceId || '') : '';
    engineError = hostId ? '' : '引擎尚未注册设备';
  } catch { hostId = ''; engineError = '请启动 QuickDesk，并开启 MCP（stdio）'; }
  finally { refreshing = false; }
}
if (!app.requestSingleInstanceLock()) app.quit();
else app.whenReady().then(() => {
  require('./updates.cjs').registerUpdates(app, ipcMain);
  lan = discovery(() => hostId);
  refresh(); timer = setInterval(refresh, 15000);
  ipcMain.handle('snapshot', () => ({...lan.state(), name:os.hostname(), hostId, engineError}));
  ipcMain.handle('connect', async (_, id, code) => {
    if (!/^\d{9}$/.test(id) || typeof code !== 'string' || !code.length || code.length > 128) return '设备 ID 或访问码格式有误';
    try {
      const result = await callEngine('connect_device',{device_id:id, access_code:code, show_window:true});
      if (result.error || result.success === false) return '连接失败，请核对被控端状态和访问码';
      return '已提交连接请求，请查看远控窗口';
    } catch (e) {return e.message.includes('offline') ? '被控端在信令服务上离线' : '连接失败，请检查引擎、设备 ID 和访问码';}
  });
  const win = new BrowserWindow({icon:path.join(__dirname,"desklink.ico"),width:980,height:680,minWidth:680,minHeight:520,backgroundColor:'#101116',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}});
  win.webContents.setWindowOpenHandler(() => ({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.loadFile('index.html');
});
app.on('window-all-closed',()=>app.quit());
app.on('before-quit',()=>{clearInterval(timer);lan?.close();});



