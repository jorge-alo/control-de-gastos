import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchCargarGastoHormiga, fetchEliminarGastoHormiga, fetchGastosHormigas } from '../api/gastoHormigaService';
import toast from 'react-hot-toast';



export const useGastos = () => {
    return useQuery({
        queryKey: ['gastos'],
        queryFn: fetchGastosHormigas
    })
}

export const useCargarGastos = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: fetchCargarGastoHormiga,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['gastos'] })
        },
        onError: (error: any) => {
            // 🚨 Si el IPC o Axios fallan, este bloque salta automáticamente
            console.error("Error en mutación useCargarGastos:", error);
            toast.error(error.message || "Hubo un problema al guardar el gasto ❌");
        }
    })
}

export const useEliminarGasto = () => {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: fetchEliminarGastoHormiga,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['gastos'] })
        },
        onError: (error: any) => {
            console.error("Error en mutación eliminarGasto:", error);
            toast.error(error.message || "No se pudo eliminar el gasto ❌");
        }
    })
}