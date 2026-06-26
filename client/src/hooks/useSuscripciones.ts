import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchAgregarSuscripciones, fetchEliminarSuscripciones, fetchSuscripciones } from '../api/suscripcionesService';
import toast from 'react-hot-toast';




export const useSuscripciones = () => {
    return useQuery({
        queryKey: ['suscripciones'],
        queryFn: fetchSuscripciones
    })
}

export const useAgregarSuscripcion = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: fetchAgregarSuscripciones,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suscripciones'] })
        },
        onError: (error: any) => {
            // 🚨 Si el IPC o Axios fallan, este bloque salta automáticamente
            console.error("Error en mutación useAgregarSuscripcion:", error);
            toast.error(error.message || "Hubo un problema al guardar la suscripcion ❌");
        }
    })
}

export const useEliminarSuscripcion = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: fetchEliminarSuscripciones,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suscripciones'] })
        },
        onError: (error: any) => {
            console.error("Error en mutación useEliminarSuscripcion:", error);
            toast.error(error.message || "No se pudo eliminar la suscripcion ❌");
        }
    })
}