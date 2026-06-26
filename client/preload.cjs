// 📁 preload.js

const { contextBridge, ipcRenderer } = require('electron');


// Expone un objeto global en la ventana llamado "window.electronAPI"
contextBridge.exposeInMainWorld('electronAPI', {
  // Creamos una función que React va a poder llamar como "window.electronAPI.pedirIngresos()"
  pedirIngresos: () => ipcRenderer.invoke('obtener-ingresos'),
  guardarIngreso: (nuevoIngreso) => ipcRenderer.invoke('guardar-ingresos', nuevoIngreso),
  borrarIngreso: (id) => ipcRenderer.invoke('borrar-ingresos', id),

  pedirGastosHormigas: () => ipcRenderer.invoke('obtener-gastosHormigas'),
  guardarGastoHormiga: (nuevoIngreso) => ipcRenderer.invoke('guardar-gastoHormiga', nuevoIngreso),
  borrarGastoHormiga: (id) => ipcRenderer.invoke('borrar-gastoHormiga', id),

  pedirSuscripciones: () => ipcRenderer.invoke('obtener-suscripciones'),
  guardarSuscripcion: (nuevoIngreso) => ipcRenderer.invoke('guardar-suscripcion', nuevoIngreso),
  borrarSuscripcion: (id) => ipcRenderer.invoke('borrar-suscripcion', id),
});