import { ipcMain } from "electron";
import { borrarIngresos, guardarIngresos, obtenerIngresos } from "../database.js";


export const registrarIngresosIPC = () => {
     // 🚀 Registramos el escuchador AQUÍ adentro para asegurar que Node esté atento
  ipcMain.handle('obtener-ingresos', async () => { 
    try {
      return obtenerIngresos();
    } catch (error) {
      console.error("Error en SQLite al obtener ingresos:", error);
      throw new Error("No se pudieron obtener los ingresos de la base de datos.");
    }
  });

  ipcMain.handle('guardar-ingresos', async (event, nuevoIngreso) => {
    try {
      const { concepto, monto } = nuevoIngreso;
      guardarIngresos(concepto, monto);
      return { success: true };
    } catch (error) {
      console.error("Error en SQLite al guardar ingresos:", error);
      throw new Error("No se pudo guardar el ingreso.");
    }
  });

  ipcMain.handle('borrar-ingresos', async (event, id) => {
    try {
      borrarIngresos(id);
      return { success: true };
    } catch (error) {
      console.error("Error en SQLite al guardar ingresos:", error);
      throw new Error("No se pudo eliminar el ingreso.");
    }
  });
}