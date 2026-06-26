import { create } from 'zustand';

// 🚀 Solo dejamos la que realmente usamos para el almacenamiento local
const esMobile = typeof window !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

interface FinanzasState {
    totalIngresos: number;
    totalSuscripciones: number;
    totalGastosHormigas: number;
    historicoIngresos: number;
    historicoGastosHormigas: number;

    setTotalIngresos: (monto: number) => void;
    setTotalSuscripciones: (monto: number) => void;
    setTotalGastosHormigas: (monto: number) => void;
    setHistoricoIngresos: (monto: number) => void;
    setHistoricoGastosHormigas: (monto: number) => void;
}

const obtenerMontoInicial = (key: string): number => {
    if (esMobile) {
        const guardado = localStorage.getItem(key);
        return guardado ? Number(guardado) : 0;
    }
    return 0; 
};

export const useFinanzasStore = create<FinanzasState>((set) => ({
    totalIngresos: obtenerMontoInicial('totalIngresos'),
    totalSuscripciones: obtenerMontoInicial('totalSuscripciones'),
    totalGastosHormigas: obtenerMontoInicial('totalGastosHormigas'),
    historicoIngresos: obtenerMontoInicial('historicoIngresos'),
    historicoGastosHormigas: obtenerMontoInicial('historicoGastosHormigas'),

    setTotalIngresos: (monto) => set(() => {
        if (esMobile) localStorage.setItem('totalIngresos', monto.toString());
        return { totalIngresos: monto };
    }),

    setTotalSuscripciones: (monto) => set(() => {
        if (esMobile) localStorage.setItem('totalSuscripciones', monto.toString());
        return { totalSuscripciones: monto };
    }),

    setTotalGastosHormigas: (monto) => set(() => {
        if (esMobile) localStorage.setItem('totalGastosHormigas', monto.toString());
        return { totalGastosHormigas: monto };
    }),

    setHistoricoIngresos: (monto) => set(() => {
        if (esMobile) localStorage.setItem('historicoIngresos', monto.toString());
        return { historicoIngresos: monto };
    }),

    setHistoricoGastosHormigas: (monto) => set(() => {
        if (esMobile) localStorage.setItem('historicoGastosHormigas', monto.toString());
        return { historicoGastosHormigas: monto };
    })
}));