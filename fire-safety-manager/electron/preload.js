const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  // Expose specific APIs here if needed in the future
  versions: {
    node: () => process.versions.node,
    chrome: () => process.versions.chrome,
    electron: () => process.versions.electron,
  },
});