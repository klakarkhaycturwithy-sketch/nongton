const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("officeApi", {
  getInitialState: () => ipcRenderer.invoke("office:get-initial-state"),
  loadModelBytes: () => ipcRenderer.invoke("office:load-glb"),
  toggleWidgetMode: () => ipcRenderer.invoke("office:toggle-widget-mode"),
  triggerDemo: () => ipcRenderer.invoke("office:trigger-demo"),
  resetStatus: () => ipcRenderer.invoke("office:reset-status"),
  prepareCommand: (promptText) => ipcRenderer.invoke("office:prepare-command", promptText),
  executeCommand: (commandInput) => ipcRenderer.invoke("office:execute-command", commandInput),
  submitQuestionAnswer: (answerInput) => ipcRenderer.invoke("office:submit-question-answer", answerInput),
  onStatusChanged: (listener) => {
    const wrapped = (_event, nextStatus) => listener(nextStatus);
    ipcRenderer.on("office:status-changed", wrapped);
    return () => ipcRenderer.removeListener("office:status-changed", wrapped);
  },
  onWidgetModeChanged: (listener) => {
    const wrapped = (_event, widgetFlag) => listener(widgetFlag);
    ipcRenderer.on("office:widget-mode-changed", wrapped);
    return () => ipcRenderer.removeListener("office:widget-mode-changed", wrapped);
  },
  onExternalQuestion: (listener) => {
    const wrapped = (_event, questionDoc) => listener(questionDoc);
    ipcRenderer.on("office:external-question", wrapped);
    return () => ipcRenderer.removeListener("office:external-question", wrapped);
  }
});
