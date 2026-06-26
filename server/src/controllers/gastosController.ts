//import pool from '../config/db.js'
import type { Request, Response } from 'express'
import { pool } from '../config/db.js';

export const obtenerGastos = async (req: Request, res: Response) => {
    try {
        const [rows] = await pool.query("SELECT * FROM gastos_hormigas")
        res.json({ status: "Ok", response: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error interno del servidor" })
    }

}

export const crearGastos = async (req: Request, res: Response) => {
    const { monto, concepto } = req.body;
    const fecha = new Date()
    try {
        const [result] = await pool.query("INSERT INTO gastos_hormigas (monto, concepto, fecha) VALUES (?,?,?)", [monto, concepto, fecha])
        console.log("Valor de result", result);
        res.status(201).json({ status: "Ok", message: "Gasto creado con exito" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "Error al crear gastos" })
    }
}

export const eliminarGastos = async (req: Request, res: Response) => {
    const { id } = req.params

    console.log("Valor de id en eliminar:", id)

    try {
        const [result] = await pool.query("DELETE FROM gastos_hormigas WHERE id = ?", [id]);

        if ((result as any).affectedRows === 0) {
            res.status(404).json({ error: "No se encontro ningun gasto con ese ID" })
            return;
        }
        res.json({ status: "Ok", message: "Gasto eliminado con exito" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "Error al eliminar gastos" })
    }
}

export const modificarGastos = async (req: Request, res: Response) => {
    const { id } = req.params
    const { monto, concepto } = req.body;

    try {
        const [result] = await pool.query("UPDATE gastos_hormigas SET monto=?, concepto=? WHERE id = ? ", [monto, concepto, id])
        
        if ((result as any).affectedRows === 0) {
            res.status(404).json({ error: "No se encontro ningun gasto con ese ID" })
            return;
        }
        res.json({ status: "Ok", message: "Gasto modificado con exito" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ error: "Error al crear gastos" })
    }
}