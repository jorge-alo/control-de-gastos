import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod'
import '../styles/Suscripciones.css'
import { useFinanzasStore } from '../store/useFinanzaStore';
import { useAgregarSuscripcion, useEliminarSuscripcion, useSuscripciones } from '../hooks/useSuscripciones';
import toast from 'react-hot-toast';

const suscripcionesSchema = z.object({
    servicio: z
        .string()
        .min(3, { message: "El servicio debe tener minimo 3 caracteres" })
        .max(50, { message: "El servicio no puede superar los 50 caracteres" }),
    monto: z
        .number({ message: "El monto debe ser un numero" })
        .positive({ message: "El monto debe ser positivo" }),
    dia_vencimiento: z
        .number({ message: "El dia debe ser un numero" })
        .min(1, { message: "El dia minimo es 1" })
        .max(31, { message: "el dia maximo debe ser 31" })
})

type SuscripcionFormInput = z.infer<typeof suscripcionesSchema>;

export const Suscripciones = () => {
    const setTotalSuscripciones = useFinanzasStore((state) => state.setTotalSuscripciones)
    const { data: suscripciones = [], isLoading, isError } = useSuscripciones()
    // 🔥 ESTADO PARA EL BUSCADOR DE SERVICIO
    const [busquedaServicio, setBusquedaServicio] = useState("");
    const agregarSuscripcionMutation = useAgregarSuscripcion()
    const eliminarSuscripcionMutation = useEliminarSuscripcion()

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<SuscripcionFormInput>({
        resolver: zodResolver(suscripcionesSchema)
    })


    const onSubmit = (data: SuscripcionFormInput) => {
        agregarSuscripcionMutation.mutate(data, {
            onSuccess: () => {
                reset()
                // 🎉 Si el backend respondió OK, tiramos un hermoso toast verde
                toast.success("¡Suscipcion guardado con éxito! 💰");
            }
        })
    };

    const eliminarSuscripcion = (id: number) => {
        if (!confirm("¿Eliminar esta suscripción?")) return;
        eliminarSuscripcionMutation.mutate(id, {
            onSuccess: () => {
                reset();
                // 🎉 Si el backend respondió OK, tiramos un hermoso toast verde
                toast.success("¡Suscripcion eliminado con éxito! 💰");
            }
        })

    };

    // 🔥 1. FILTRADO: Solo filtra visualmente en la lista por lo que se escribe en el buscador
    const suscripcionesFiltradas = suscripciones.filter((sub) => {
        return sub.servicio.toLowerCase().includes(busquedaServicio.toLowerCase());
    });

    // 🔥 2. TOTAL REAL: Suma SIEMPRE el 100% de tus servicios activos (sin importar el buscador)
    const totalSuscripcionesReal = suscripciones.reduce((acc, current) => {
        return acc + Number(current.monto);
    }, 0);

    // 🔥 3. CONEXIÓN CON EL PADRE: Mandamos el total mensual comprometido real
    useEffect(() => {
        setTotalSuscripciones(totalSuscripcionesReal);
    }, [totalSuscripcionesReal, setTotalSuscripciones]);

    // Ordenamos para mostrar los últimos agregados arriba
    const suscripcionesOrdenadas = [...suscripcionesFiltradas].sort((a, b) => b.id - a.id);

    // 3. CONTROLAMOS LOS ESTADOS AUTOMÁTICOS EN LA INTERFAZ
    if (isLoading) return <div className="seccion-ingresos"><p>Cargando tus ingresos... ⏳</p></div>
    if (isError) return <div className="seccion-ingresos"><p>Error al conectar con el servidor ❌</p></div>

    return (
        <div className="seccion-suscripciones">

            {/* Formulario */}
            <form onSubmit={handleSubmit(onSubmit)} className="formulario-carga">
                <h3>Nueva Suscripción</h3>

                <div className="campo-form">
                    <label>Servicio (ej: Netflix, Internet):</label>
                    <input type="text" placeholder="Nombre del servicio" {...register('servicio')} />
                    {errors.servicio && <span className="error-texto">{errors.servicio.message}</span>}
                </div>

                <div className="campo-form">
                    <label>Monto ($):</label>
                    <input type="number" placeholder="Ej: 4500" {...register('monto', { valueAsNumber: true })} />
                    {errors.monto && <span className="error-texto">{errors.monto.message}</span>}
                </div>

                <div className="campo-form">
                    <label>Día de vencimiento (1 al 31):</label>
                    <input type="number" placeholder="Ej: 10" {...register('dia_vencimiento', { valueAsNumber: true })} />
                    {errors.dia_vencimiento && <span className="error-texto">{errors.dia_vencimiento.message}</span>}
                </div>

                <button type="submit" className="btn-guardar" disabled={agregarSuscripcionMutation.isPending}>
                    {agregarSuscripcionMutation.isPending ? 'Guardando... ⏳' : 'Guardar Suscripcion'}
                </button>
            </form>

            {/* 🔥 BARRA DE BÚSQUEDA SOLO POR CONCEPTO/SERVICIO */}
            <div className="barra-filtros">
                <h4>Buscar Servicio:</h4>
                <input
                    type="text"
                    placeholder="Filtrar por nombre..."
                    value={busquedaServicio}
                    onChange={(e) => setBusquedaServicio(e.target.value)}
                    className="input-filtro"
                />
            </div>

            {/* Listado con Scroll */}
            <h3>Mis Suscripciones Actuales:</h3>
            {suscripcionesOrdenadas.length === 0 ? (
                <p>No se encontraron suscripciones.</p>
            ) : (
                /* Aplicamos la misma clase de scroll que usamos en gastos hormiga */
                <ul className="ul contenedor-lista-scroll">
                    {suscripcionesOrdenadas.map((sub) => (
                        <li key={sub.id} className="li">
                            <span>
                                <strong>${sub.monto.toLocaleString('es-AR')}</strong> - {sub.servicio} <small style={{ color: '#6c757d' }}>(Vence el día {sub.dia_vencimiento})</small>
                            </span>
                            <button disabled={eliminarSuscripcionMutation.isPending} onClick={() => eliminarSuscripcion(sub.id)} className="btn-borrar">
                               {eliminarSuscripcionMutation.isPending ? 'Eliminando... ⏳' : 'Borrar'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}