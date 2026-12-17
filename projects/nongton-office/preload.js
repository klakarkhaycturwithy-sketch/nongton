const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("officeApi", {
  getInitialState: () => ipcRenderer.invoke("office:get-initial-state"),
  loadModelBytes: (mapId = "village") => ipcRenderer.invoke("office:load-glb", mapId),
  toggleWidgetMode: () => ipcRenderer.invoke("office:toggle-widget-mode"),
  triggerDemo: () => ipcRenderer.invoke("office:trigger-demo"),
  resetStatus: () => ipcRenderer.invoke("office:reset-status"),
  onStatusChanged: (listener) => {
    const wrapped = (_event, nextStatus) => listener(nextStatus);
    ipcRenderer.on("office:status-changed", wrapped);
    return () => ipcRenderer.removeListener("office:status-changed", wrapped);
  },
  onWidgetModeChanged: (listener) => {
    const wrapped = (_event, widgetFlag) => listener(widgetFlag);
    ipcRenderer.on("office:widget-mode-changed", wrapped);
    return () => ipcRenderer.removeListener("office:widget-mode-changed", wrapped);
  }
});
