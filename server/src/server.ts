import express,  { type Request, type Response } from "express";
import "dotenv/config";
import { pool } from "./config/db.js";
import gastosRouter from "./routes/gastosRoute.js";
import suscripcionRoutes from "./routes/suscripcionesRoute.js";
import cors from 'cors';
import ingresosRoute from "./routes/ingresosRoute.js";

const app = express();
app.use(express.json());
app.use(cors());
app.use("/api/gastos-hormigas", gastosRouter);
app.use("/api/suscripciones", suscripcionRoutes);
app.use("/api/ingresos", ingresosRoute);
app.get("/", (req: Request, res: Response) => {
res.json("Servidor en typeScript funcionando de diez")
})
app.listen(3000, async () => {
    console.log(process.env.DB_NAME);
    console.log("Servidor corriendo en el http://localhost:3000")
    try {
        // Le pedimos a MySQL que haga una cuenta matemática simple (1 + 1)
        const [rows] = await pool.query("SELECT 1 + 1 AS resultado");
        console.log("¡Conexión exitosa a MySQL en Docker! Respuesta:", rows);
    } catch (error) {
        console.error("❌ Errorazo al conectar a la base de datos:", error);
    }
})