import { Router } from "express";
import { agregarSuscripciones, eliminarSuscripciones, modificarSuscripciones, obtenerSuscripciones } from "../controllers/suscripcionesController.js";

const suscripcionRoutes: Router = Router();

suscripcionRoutes.get("/", obtenerSuscripciones);
suscripcionRoutes.post("/agregar", agregarSuscripciones);
suscripcionRoutes.delete("/:id", eliminarSuscripciones);
suscripcionRoutes.put("/:id", modificarSuscripciones);
export default suscripcionRoutes;