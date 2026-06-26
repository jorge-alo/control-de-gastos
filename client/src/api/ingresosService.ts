// 📁 src/services/ingresosService.ts
import { api } from "./config";

export interface Ingreso {
    id: number;
    concepto: string;
    monto: number;
    fecha_creacion: string;
}

interface NuevoIngreso {
    concepto: string;
    monto: number;
}

// 🚀 1. DETECCIÓN DE ENTORNO
const esElectron = typeof window !== 'undefined' && (window as any).electronAPI !== undefined;

// 📱 Detectamos si el navegador es un celular o tablet
const esMobile = typeof window !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// 📁 Funciones auxiliares para LocalStorage (Mobile)
const obtenerIngresosLocal = (): Ingreso[] => {
    const datos = localStorage.getItem('local_ingresos');
    return datos ? JSON.parse(datos) : [];
};

const guardarIngresosLocal = (lista: Ingreso[]) => {
    localStorage.setItem('local_ingresos', JSON.stringify(lista));
};

// ==========================================
// 2. LEER INGRESOS
// ==========================================
export const fetchIngresos = async (): Promise<Ingreso[]> => {
    if (esElectron) {
        console.log("🐳 SQLite: Trayendo ingresos por canal IPC...");
        return await (window as any).electronAPI.pedirIngresos();
        
    } else if (esMobile) {
        console.log("📱 Celular (LocalStorage): Cargando ingresos locales...");
        return obtenerIngresosLocal();
        
    } else {
        console.log("🚀 Docker Express (PC Web): Trayendo ingresos por Axios...");
        const res = await api.get('/ingresos');
        return res.data.response || res.data;
    }
};

// ==========================================
// 3. AGREGAR INGRESO
// ==========================================
export const agregarIngresosReq = async (nuevoIngreso: NuevoIngreso): Promise<Ingreso> => {
    if (esElectron) {
        console.log("🐳 SQLite: Guardando nuevo ingreso...", nuevoIngreso);
        return await (window as any).electronAPI.guardarIngreso(nuevoIngreso);
        
    } else if (esMobile) {
        console.log("📱 Celular (LocalStorage): Guardando ingreso local...");
        const ingresoFormateado: Ingreso = {
            id: Date.now(),
            concepto: nuevoIngreso.concepto,
            monto: nuevoIngreso.monto,
            fecha_creacion: new Date().toISOString()
        };
        const listaActual = obtenerIngresosLocal();
        guardarIngresosLocal([ingresoFormateado, ...listaActual]);
        return ingresoFormateado;
        
    } else {
        console.log("🚀 Docker Express (PC Web): Guardando nuevo ingreso...");
        const res = await api.post("/ingresos/agregar", nuevoIngreso);
        return res.data.response || res.data;
    }
};

// ==========================================
// 4. ELIMINAR INGRESO
// ==========================================
export const eliminarIngresoReq = async (id: number): Promise<boolean> => {
    if (esElectron) {
        console.log(`🐳 SQLite: Eliminando ingreso con ID: ${id}`);
        return await (window as any).electronAPI.borrarIngreso(id);
        
    } else if (esMobile) {
        console.log(`📱 Celular (LocalStorage): Eliminando ingreso local con ID: ${id}`);
        const listaActual = obtenerIngresosLocal();
        const listaFiltrada = listaActual.filter(item => item.id !== id);
        guardarIngresosLocal(listaFiltrada);
        return true;
        
    } else {
        console.log(`🚀 Docker Express (PC Web): Eliminando ingreso con ID: ${id}`);
        const res = await api.delete(`/ingresos/${id}`);
        return res.data.response || res.data;
    }
};