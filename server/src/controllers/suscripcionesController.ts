import type { Response, Request } from "express"
import { pool } from "../config/db.js"

export const obtenerSuscripciones = async(req: Request, res: Response,) => {

    try {
    
        const [row] = await pool.query("SELECT * FROM suscripciones");
        res.json({status: "Ok", response: row})
        
    } catch (error) {
        console.log("Error:", error);
        res.status(500).json({status: "Error", message: "Error interno del servidor"})
    }
}

export const agregarSuscripciones = async(req: Request, res: Response,) => {

    const { servicio, monto, dia_vencimiento} = req.body;

    try {
    
        const [result] = await pool.query("INSERT INTO suscripciones (servicio, monto, dia_vencimiento) VALUE(?,?,?)",[servicio, monto, dia_vencimiento]);
        res.json({status: "Ok", message: "Suscripcion agregada con exito"});
        
    } catch (error) {
        console.log("Error:", error);
        res.status(500).json({status: "Error", message: "Error al cargar las suscripciones"})
    }
}

export const eliminarSuscripciones = async(req: Request, res: Response,) => {

    const { id} = req.params;

    try {
    
        const [result] = await pool.query("DELETE FROM suscripciones WHERE id=?",[id]);
        if((result as any).affectedRows === 0){
            res.status(401).json({status: "Error", message: "No se encontro ninguna suscripcion con ese id"});
            return;
        }
        res.json({status: "Ok", message: "Suscripcion eliminada con exito"});
        
    } catch (error) {
        console.log("Error:", error);
        res.status(500).json({status: "Error", message: "Error al eliminar las suscripciones"})
    }
}

export const modificarSuscripciones = async(req: Request, res: Response,) => {

    const { id} = req.params;
    const {servicio, monto, dia_vencimiento} = req.body

    try {
    
        const [result] = await pool.query("UPDATE suscripciones SET servicio=?, monto=?, dia_vencimiento=? WHERE id=?",[servicio, monto, dia_vencimiento,id]);
        if((result as any).affectedRows === 0){
            res.status(401).json({status: "Error", message: "No se encontro ninguna suscripcion con ese id"});
            return;
        }
        res.json({status: "Ok", message: "Suscripcion modificada con exito"});
        
    } catch (error) {
        console.log("Error:", error);
        res.status(500).json({status: "Error", message: "Error al modificar las suscripciones"})
    }
}