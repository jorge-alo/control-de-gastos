import { ipcMain } from "electron";
import { borrarSuscripciones, guardarSuscripciones, obtenerSuscripciones } from "../database.js";




export const registrarSuscripcionesIPC = () => {
     // 🚀 Registramos el escuchador AQUÍ adentro para asegurar que Node esté atento
  ipcMain.handle('obtener-suscripciones', async () => { 
    try {
      return obtenerSuscripciones();
    } catch (error) {
      console.error("Error en SQLite al obtener suscripciones:", error);
      throw error;
    }
  });

  ipcMain.handle('guardar-suscripcion', async (event, nuevoIngreso) => {
    try {
      const { servicio, monto, dia_vencimiento } = nuevoIngreso;
      guardarSuscripciones(servicio, monto, dia_vencimiento);
      return { success: true };
    } catch (error) {
      console.error("Error en SQLite al guardar suscripcion:", error);
      throw error; // 👈 Si falla, tiramos el error para que NO entre al onSuccess
    }
  });

  ipcMain.handle('borrar-suscripcion', async (event, id) => {
    try {
      borrarSuscripciones(id);
      return { success: true };
    } catch (error) {
      console.error("Error en SQLite al borrar suscripcion:", error);
      throw error; // 👈 Lo mismo acá
    }
  });
}