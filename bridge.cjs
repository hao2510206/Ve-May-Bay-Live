const {contextBridge,ipcRenderer}=require('electron');
contextBridge.exposeInMainWorld('gate',{call:(k,v)=>ipcRenderer.invoke('gate',k,v),on:(k,fn)=>ipcRenderer.on(k,(_,v)=>fn(v))});
