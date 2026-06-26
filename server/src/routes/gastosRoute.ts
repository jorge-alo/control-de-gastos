import { Router } from "express";
import { crearGastos, eliminarGastos, modificarGastos, obtenerGastos } from "../controllers/gastosController.js";

const gastosRouter: Router = Router();

gastosRouter.get("/", obtenerGastos);
gastosRouter.post("/crear", crearGastos);
gastosRouter.delete("/:id", eliminarGastos);
gastosRouter.put("/:id", modificarGastos);
export default gastosRouter;