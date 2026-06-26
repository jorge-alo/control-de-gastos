// 📁 main.js (En la raíz del proyecto)
import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { inicializarBaseDeDatos } from './database.js';
import { registrarIngresosIPC } from './ipc/ingresosIPC.js';
import { registrarGastosHormigasIPC } from './ipc/gastosHormigasIPC.js';
import { registrarSuscripcionesIPC } from './ipc/suscripcionesIPC.js';

// 🚀 Así se calcula __dirname usando la sintaxis moderna de ES Modules (import)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // 🔥 CAMBIO AQUÍ: Miramos si existe una variable de entorno llamada NODE_ENV
  // Si dice 'development' o si la app NO está empaquetada, corre el localhost
  const esDesarrollo = process.env.NODE_ENV === 'development' || (!app.isPackaged && process.env.NODE_ENV !== 'production');

  if (esDesarrollo) {
    // Si estás desarrollando, sigue apuntando al puerto de Vite (es más cómodo)
    ventana.loadURL('http://localhost:5173');
    ventana.webContents.openDevTools(); // Abre la consola automáticamente en dev
  } else {
    // 🔥 EN PRODUCCIÓN: Apunta directamente al index.html compilado en la carpeta dist
    // path.join nos asegura que la ruta funcione tanto en Windows como en Mac/Linux
    const rutaHtml = path.join(__dirname, 'dist', 'index.html');
    ventana.loadFile(rutaHtml);
  }
}

// 3. Cuando Electron esté listo y cargado en el sistema, que abra la ventana
app.whenReady().then(() => {
  inicializarBaseDeDatos();
  registrarIngresosIPC();
  registrarGastosHormigasIPC();
  registrarSuscripcionesIPC();
  crearVentana();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) crearVentana();
  });
});

// 4. Si el usuario cierra todas las ventanas, que la app se apague por completo
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});