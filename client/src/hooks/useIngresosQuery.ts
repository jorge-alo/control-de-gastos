import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { agregarIngresosReq, eliminarIngresoReq, fetchIngresos } from '../api/ingresosService';
import toast from 'react-hot-toast';

export const useIngresos = () => {
    return useQuery({
        queryKey: ['ingresos'],
        queryFn: fetchIngresos
    })
}

export const useAgregarIngreso = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: agregarIngresosReq,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ingresos'] })
        },
        onError: (error: any) => {
            // 🚨 Si el IPC o Axios fallan, este bloque salta automáticamente
            console.error("Error en mutación agregarIngreso:", error);
            toast.error(error.message || "Hubo un problema al guardar el ingreso ❌");
        }
    })
}

export const useEliminarIngreso = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: eliminarIngresoReq,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['ingresos'] })
        },
        onError: (error: any) => {
            console.error("Error en mutación eliminarIngreso:", error);
            toast.error(error.message || "No se pudo eliminar el ingreso ❌");
        }
    })
}