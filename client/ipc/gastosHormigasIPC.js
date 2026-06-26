import { ipcMain } from "electron";
import { borrarGastoHormiga, guardarGastoHormiga, obtenerGastosHormigas } from "../database.js";



export const registrarGastosHormigasIPC = () => {
     // 🚀 Registramos el escuchador AQUÍ adentro para asegurar que Node esté atento
  ipcMain.handle('obtener-gastosHormigas', async () => { 
    try {
      return obtenerGastosHormigas();
    } catch (error) {
      console.error("Error en SQLite al obtener gastos hormigas:", error);
      return [];
    }
  });

  ipcMain.handle('guardar-gastoHormiga', async (event, nuevoIngreso) => {
    try {
      const { concepto, monto } = nuevoIngreso;
      guardarGastoHormiga(concepto, monto);
      return { success: true };
    } catch (error) {
      console.error("Error en SQLite al guardar gasto hormiga:", error);
      throw error; // 👈 Si falla, tiramos el error para que NO entre al onSuccess
    }
  });

  ipcMain.handle('borrar-gastoHormiga', async (event, id) => {
    try {
      borrarGastoHormiga(id);
      return { success: true };
    } catch (error) {
      console.error("Error en SQLite al borrar gasto hormiga:", error);
      throw error; // 👈 Lo mismo acá
    }
  });
}