const {contextBridge,ipcRenderer} = require('electron');
contextBridge.exposeInMainWorld('desk',{updateState:()=>ipcRenderer.invoke('updates:state'),update:()=>ipcRenderer.invoke('updates:action'),snapshot:()=>ipcRenderer.invoke('snapshot'),connect:(id,code)=>ipcRenderer.invoke('connect',id,code)});

