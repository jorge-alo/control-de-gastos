// 📁 database.js (En la raíz de tu proyecto)
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { app } from 'electron';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 🛠 Configuramos la ruta dinámica según el entorno
let dbPath;

if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
  // En desarrollo, la seguimos guardando en la raíz del proyecto para comodidad tuya
  dbPath = path.join(__dirname, 'finanzas.db');
} else {
  // 🔥 EN PRODUCCIÓN: Se guardará en C:\Users\TuUsuario\AppData\Roaming\TuNombreDeApp\finanzas.db
  dbPath = path.join(app.getPath('userData'), 'finanzas.db');
}
console.log(`📂 La base de datos se está guardando en: ${dbPath}`);
const db = new Database(dbPath);

// 2. Función para inicializar las tablas si no existen
export function inicializarBaseDeDatos() {
  // Tabla de Ingresos
  db.prepare(`
    CREATE TABLE IF NOT EXISTS ingresos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      concepto TEXT NOT NULL,
      monto REAL NOT NULL,
      fecha_creacion TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `).run();

  // Tabla de Gastos Hormigas
  db.prepare(`
    CREATE TABLE IF NOT EXISTS gastos_hormigas (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      concepto TEXT NOT NULL,
      monto REAL NOT NULL,
      fecha TEXT DEFAULT (datetime('now', 'localtime'))
    )
  `).run();

  // Tabla de Suscripciones
  db.prepare(`
    CREATE TABLE IF NOT EXISTS suscripciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      servicio TEXT NOT NULL,
      monto REAL NOT NULL,
      dia_vencimiento INTEGER NOT NULL
    )
  `).run();

  // 🔥 NUEVA: Tabla de control para no duplicar suscripciones en el mismo mes
  db.prepare(`
    CREATE TABLE IF NOT EXISTS meses_procesados (
      mes TEXT PRIMARY KEY -- Guardará formatos como "2026-06", "2026-07", etc.
    )
  `).run();

  console.log('✔ Base de datos de SQLite inicializada correctamente.');
  // 🔥 Ejecutamos la automatización justo después de verificar las tablas
  procesarSuscripcionesDelMes();
  return db;
}

// 🔥 NUEVA: Función interna que automatiza el pase de suscripciones a gastos reales
function procesarSuscripcionesDelMes() {
  try {
    // Obtenemos el año y mes actual (Ej: "2026-06")
    const hoy = new Date();
    const mesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;

    // 1. Verificamos si este mes ya fue procesado
    const yaProcesado = db.prepare('SELECT 1 FROM meses_procesados WHERE mes = ?').get(mesActual);

    if (yaProcesado) {
      console.log(`ℹ Las suscripciones de ${mesActual} ya fueron registradas previamente.`);
      return;
    }

    // 2. Si no fue procesado, traemos las suscripciones actuales
    const listaSuscripciones = db.prepare('SELECT * FROM suscripciones').all();

    // Si no hay suscripciones cargadas todavía, no hacemos nada
    if (listaSuscripciones.length === 0) return;

    // 3. Preparamos las inserciones
    const insertarGasto = db.prepare('INSERT INTO gastos_hormigas (concepto, monto, fecha) VALUES (?, ?, ?)');
    const marcarMesProcesado = db.prepare('INSERT INTO meses_procesados (mes) VALUES (?)');

    // 4. Usamos una transacción para asegurar que se guarde todo junto o nada (evita datos corruptos)
    const transaccion = db.transaction((suscripciones) => {
      for (const sub of suscripciones) {
        // Armamos una fecha limpia para el gasto (Ej: "2026-06-01 00:00:00")
        const fechaGasto = `${mesActual}-${String(sub.dia_vencimiento).padStart(2, '0')} 00:00:00`;

        // Insertamos la suscripción como si fuera un gasto hormiga
        insertarGasto.run(sub.servicio, sub.monto, fechaGasto);
      }
      // Registramos el mes como completado
      marcarMesProcesado.run(mesActual);
    });

    // Ejecutamos la transacción
    transaccion(listaSuscripciones);
    console.log(`🚀 ¡Éxito! Se registraron automáticamente ${listaSuscripciones.length} suscripciones como gastos para el mes ${mesActual}.`);

  } catch (error) {
    console.error('❌ Error al procesar las suscripciones automáticas:', error);
  }
}
// Función para obtener todos los ingresos
export function obtenerIngresos() {
  console.log("Obteniendo ingresos")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('SELECT * FROM ingresos ORDER BY fecha_creacion DESC').all();
}

export function guardarIngresos(concepto, monto) {
  console.log("Guardando ingresos")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('INSERT INTO ingresos (concepto, monto) VALUES (?,?)').run(concepto, monto);
}

export function borrarIngresos(id) {
  console.log("Borrando ingresos")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('DELETE FROM ingresos WHERE id = ?').run(id);
}

export function obtenerGastosHormigas() {
  console.log("Obteniendo gastos hormigas")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('SELECT * FROM gastos_hormigas ORDER BY fecha DESC').all();
}

export function guardarGastoHormiga(concepto, monto) {
  console.log("Guardando gasto hormiga")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('INSERT INTO gastos_hormigas (concepto, monto) VALUES (?,?)').run(concepto, monto);
}

export function borrarGastoHormiga(id) {
  console.log("Borrando gasto hormiga")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('DELETE FROM gastos_hormigas WHERE id = ?').run(id);
}

export function obtenerSuscripciones() {
  console.log("Obteniendo suscripciones")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('SELECT * FROM suscripciones ORDER BY dia_vencimiento DESC').all();
}

export function guardarSuscripciones(servicio, monto, dia_vencimiento) {
  console.log("Guardando suscripciones")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('INSERT INTO suscripciones (servicio, monto, dia_vencimiento) VALUES (?,?, ?)').run(servicio, monto, dia_vencimiento);
}

export function borrarSuscripciones(id) {
  console.log("Borrando suscripciones")
  // Preparamos la consulta y la ejecutamos trayendo todas las filas (.all())
  return db.prepare('DELETE FROM suscripciones WHERE id = ?').run(id);
}

