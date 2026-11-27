const {autoUpdater} = require('electron-updater');
function registerUpdates(app, ipc) {
  let status = {phase:'idle', message:'可从 GitHub Releases 获取新版本'};
  const set = (phase,message) => {status={phase,message};};
  autoUpdater.autoDownload=false;
  autoUpdater.autoInstallOnAppQuit=false;
  autoUpdater.on('update-available', info=>set('available','发现版本 '+info.version));
  autoUpdater.on('update-not-available', ()=>set('idle','已是最新版本'));
  autoUpdater.on('download-progress', p=>set('downloading','正在下载 '+Math.floor(p.percent)+'%'));
  autoUpdater.on('update-downloaded', ()=>set('ready','下载完成，可重启安装'));
  const failed=()=>set('idle','无法获取更新，请检查网络及 GitHub 发行版');
  autoUpdater.on('error',failed);
  ipc.handle('updates:state',()=>({...status,version:app.getVersion()}));
  ipc.handle('updates:action',async()=>{
    if(!app.isPackaged){set('idle','开发版请使用安装包测试更新');return;}
    try {
      if(status.phase==='ready'){autoUpdater.quitAndInstall();return;}
      if(status.phase==='available'){set('downloading','开始下载…');await autoUpdater.downloadUpdate();return;}
      if(status.phase==='idle'){set('checking','检查中…');await autoUpdater.checkForUpdates();}
    } catch {failed();}
  });
}
module.exports={registerUpdates};
