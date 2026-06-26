import { api } from "./config";

interface Suscrip {
    id: number,
    servicio: string,
    monto: number,
    dia_vencimiento: number
}

// 🚀 1. DETECCIÓN DE ENTORNO
const esElectron = typeof window !== 'undefined' && (window as any).electronAPI !== undefined;

// 📱 Detectamos si el navegador es un celular o tablet
const esMobile = typeof window !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

// 📁 Funciones auxiliares para LocalStorage (Mobile)
const obtenerSuscripcionesLocal = (): Suscrip[] => {
    const datos = localStorage.getItem('local_suscripciones');
    return datos ? JSON.parse(datos) : [];
};

const guardarSuscripcionesLocal = (lista: Suscrip[]) => {
    localStorage.setItem('local_suscripciones', JSON.stringify(lista));
};

export const fetchSuscripciones = async (): Promise<Suscrip[]> => {

    if (esElectron) {
        console.log("🐳 SQLite: Trayendo suscripciones por canal IPC...");
        return await (window as any).electronAPI.pedirSuscripciones();

    } else if (esMobile) {
        console.log("📱 Celular (LocalStorage): Cargando suscripciones locales...");
        return obtenerSuscripcionesLocal();

    } else {
        console.log("🚀 Docker Express: Trayendo suscripciones por Axios...");
        const res = await api.get('/suscripciones');
        return res.data.response || res.data;
    }
}

interface agegarSuscripciones {
    servicio: string
    monto: number
    dia_vencimiento: number
}
export const fetchAgregarSuscripciones = async (agegarSuscripciones: agegarSuscripciones) => {

    if (esElectron) {
        console.log("🐳 SQLite: Guardando nueva suscripcion...", agegarSuscripciones);
        return await (window as any).electronAPI.guardarSuscripcion(agegarSuscripciones);
    } else if (esMobile) {
        console.log("📱 Celular (LocalStorage): Guardando suscripcion...");
        const gastoFormateado: Suscrip = {
            id: Date.now(),
            servicio: agegarSuscripciones.servicio,
            monto: agegarSuscripciones.monto,
            dia_vencimiento: agegarSuscripciones.dia_vencimiento
        };
        const listaActual = obtenerSuscripcionesLocal();
        guardarSuscripcionesLocal([gastoFormateado, ...listaActual]);
        return gastoFormateado;

    } else {
        console.log("🚀 Docker Express: Guardando nueva suscripcion...");
        const res = await api.post("/suscripciones/agregar", agegarSuscripciones);
        return res.data.response || res.data;
    }

}

export const fetchEliminarSuscripciones = async (id: number) => {

    if (esElectron) {
        console.log(`🐳 SQLite: Eliminando suscripcion con ID: ${id}`);
        return await (window as any).electronAPI.borrarSuscripcion(id);
    } else if (esMobile) {
        console.log(`📱 Celular (LocalStorage): Eliminando suscripcion local con ID: ${id}`);
        const listaActual = obtenerSuscripcionesLocal();
        const listaFiltrada = listaActual.filter(item => item.id !== id);
        guardarSuscripcionesLocal(listaFiltrada);
        return true;

    } else {
        console.log(`🚀 Docker Express: Eliminando suscripcion con ID: ${id}`);
        const res = await api.delete(`/suscripciones/${id}`);
        return res.data.response || res.data;
    }

}