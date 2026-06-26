import axios from 'axios'
import toast from 'react-hot-toast';

export const api = axios.create({
    baseURL: 'http://localhost:3000/api'
})

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const mensajeError = error.response?.data?.message || "Hubo un problema de conexión.";

        // 🚀 ¡CHAU ALERT! Ahora usamos el toast estético para los errores globales
        toast.error(`Error: ${mensajeError}`, {
            style: {
                background: '#333',
                color: '#fff',
            },
        });

        return Promise.reject(error);
    }
);
