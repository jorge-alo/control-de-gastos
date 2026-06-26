import { Router } from "express";
import { agregarIngresos, eliminarIngresos, modificarIngreso, obtenerIngresos } from "../controllers/ingresosController.js";

const ingresosRoute: Router = Router();

ingresosRoute.get("/", obtenerIngresos)
ingresosRoute.post("/agregar", agregarIngresos)
ingresosRoute.delete("/:id", eliminarIngresos)
ingresosRoute.put("/:id", modificarIngreso)
export default ingresosRoute