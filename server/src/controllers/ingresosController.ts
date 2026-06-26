import type { Request, Response } from "express"
import { pool } from "../config/db.js"

export const obtenerIngresos = async(req: Request, res: Response) => {
try {
    const [rows] = await pool.query("SELECT * FROM ingresos")
    res.json({status: "Ok", response: rows})
} catch (error) {
    console.error(error);
    res.status(500).json({status: "error", message: "Error interno del servidor"})
}
    
}

export const agregarIngresos = async(req: Request, res: Response) => {
    const {concepto, monto} = req.body;
    console.log("Valor de concepto", concepto);
    const fecha = new Date()
    try {
        const [result] = await pool.query("INSERT INTO ingresos (concepto, monto, fecha_creacion) VALUES (?,?,?)",[concepto, monto, fecha]);
        res.json({status: "Ok", message: "Ingresos agregados con exito"})
    } catch (error) {
        console.error(error);
        res.status(500).json({status: "Error", message: "Error al agregar ingreso"})
    }
    

}

export const eliminarIngresos = async(req: Request, res: Response) => {

    const {id} = req.params;
    try {
        const [result] = await pool.query("DELETE FROM ingresos WHERE id=?", [id])
        if ((result as any).affectedRows === 0) {
            res.status(404).json({ error: "No se encontro ningun ingreso con ese ID" })
            return;
        }
        res.json({ status: "Ok", message: "Ingreso eliminado con exito" })
    } catch (error) {
        console.error(error);
        res.status(500).json({status: "Error", message: "Error al eliminar ingreso"})
    }
    
}

export const modificarIngreso = async (req: Request, res: Response) => {
    const { id } = req.params
    const { monto, concepto } = req.body;

    try {
        const [result] = await pool.query("UPDATE ingresos SET monto=?, concepto=? WHERE id = ? ", [monto, concepto, id])
        
        if ((result as any).affectedRows === 0) {
            res.status(404).json({ error: "No se encontro ningun ingreso con ese ID" })
            return;
        }
        res.json({ status: "Ok", message: "Ingreso modificado con exito" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "Error al modificar ingreso" })
    }
}