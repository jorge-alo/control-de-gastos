// 📁 src/services/ingresosService.ts
import { api } from "./config";

export interface Gastos {
    id: number;
    concepto: string;
    monto: number;
    fecha: string;
}

interface NuevoGasto {
    concepto: string;
    monto: number;
}

// 🚀 1. DETECCIÓN DE ENTORNO
const esElectron = typeof window !== 'undefined' && (window as any).electronAPI !== undefined;

// 📱 Detectamos si el navegador es un celular o tablet
const esMobile = typeof window !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// 📁 Funciones auxiliares para LocalStorage (Mobile)
const obtenerGastosLocal = (): Gastos[] => {
    const datos = localStorage.getItem('local_gastos');
    return datos ? JSON.parse(datos) : [];
};

const guardarGastosLocal = (lista: Gastos[]) => {
    localStorage.setItem('local_gastos', JSON.stringify(lista));
};

// 2. LEER GASTOS
export const fetchGastosHormigas = async (): Promise<Gastos[]> => {
    if (esElectron) {
        console.log("🐳 SQLite: Trayendo gastos hormigas por canal IPC...");
        return await (window as any).electronAPI.pedirGastosHormigas();

    } else if (esMobile) {
        console.log("📱 Celular (LocalStorage): Cargando gastos locales...");
        return obtenerGastosLocal();
        
    }  else {
        console.log("🚀 Docker Express: Trayendo gastos hormigas por Axios...");
        const res = await api.get('/gastos-hormigas');
        return res.data.response || res.data;
    }
};

// 3. AGREGAR GASTOS
export const fetchCargarGastoHormiga = async (nuevoGasto: NuevoGasto) => {
    if (esElectron) {
        console.log("🐳 SQLite: Guardando nuevo gasto hormiga...", nuevoGasto);
        return await (window as any).electronAPI.guardarGastoHormiga(nuevoGasto);
    } else if (esMobile) {
            console.log("📱 Celular (LocalStorage): Guardando gasto local...");
            const gastoFormateado: Gastos = {
                id: Date.now(),
                concepto: nuevoGasto.concepto,
                monto: nuevoGasto.monto,
                fecha: new Date().toISOString()
            };
            const listaActual = obtenerGastosLocal();
            guardarGastosLocal([gastoFormateado, ...listaActual]);
            return gastoFormateado;
            
        } else {
        console.log("🚀 Docker Express: Guardando nuevo gasto hormiga...");
        const res = await api.post("/gastos-hormigas/crear", nuevoGasto);
        return res.data.response || res.data;
    }
};

// 4. ELIMINAR INGRESO
export const fetchEliminarGastoHormiga = async (id: number) => {
    if (esElectron) {
        console.log(`🐳 SQLite: Eliminando gasto hormiga con ID: ${id}`);
        return await (window as any).electronAPI.borrarGastoHormiga(id);
    } else if (esMobile) {
        console.log(`📱 Celular (LocalStorage): Eliminando gasto local con ID: ${id}`);
        const listaActual = obtenerGastosLocal();
        const listaFiltrada = listaActual.filter(item => item.id !== id);
        guardarGastosLocal(listaFiltrada);
        return true;
        
    } else {
        console.log(`🚀 Docker Express: Eliminando gasto hormiga con ID: ${id}`);
        const res = await api.delete(`/gastos-hormigas/${id}`);
        return res.data.response || res.data;
    }
};