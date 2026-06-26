import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import z from 'zod'
import { useFinanzasStore } from '../store/useFinanzaStore'
import { useAgregarIngreso, useEliminarIngreso, useIngresos } from '../hooks/useIngresosQuery'
import toast from 'react-hot-toast'

const ingresoSchema = z.object({
    concepto: z
        .string()
        .min(3, { message: "El concepto debe tener al menos 3 caracteres" })
        .max(50, { message: "El concepto no puede superar los 50 caracteres" }),
    monto: z
        .number({ message: "El monto debe ser un numero" })
        .positive({ message: "El monto debe ser mayor a 0" })

})

type IngresoFormInputs = z.infer<typeof ingresoSchema>

export const Ingresos = () => {
    const [busquedaConcepto, setBusquedaConcepto] = useState("");
    const [fechaDesde, setFechaDesde] = useState("");
    const [fechaHasta, setFechaHasta] = useState("");
    const setTotalIngresos = useFinanzasStore((state) => state.setTotalIngresos)
    const setHistoricoIngresos = useFinanzasStore((state) => state.setHistoricoIngresos);
    const { data: ingresos = [], isLoading, isError } = useIngresos()
    const agregarIngresosMutation = useAgregarIngreso()
    const eliminarIngresosMutation = useEliminarIngreso()

    console.log("Valor de ingresos", ingresos)
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<IngresoFormInputs>({
        resolver: zodResolver(ingresoSchema)
    })



    const onSubmit = (data: IngresoFormInputs) => {
        agregarIngresosMutation.mutate(data, {
            onSuccess: () => {
                reset();
                // 🎉 Si el backend respondió OK, tiramos un hermoso toast verde
                toast.success("¡Ingreso guardado con éxito! 💰");
            }
        })
    }

    const elimiarIngreso = (id: number) => {
        if (!confirm("¿De verdad queres borrar este ingreso?")) return
        eliminarIngresosMutation.mutate(id, {
            onSuccess: () => {
                reset()
                // 🎉 Si el backend respondió OK, tiramos un hermoso toast verde
                toast.success("¡Ingreso eliminado con éxito! 💰");
            }
        })

    }

    const ingresosFiltrados = ingresos.filter((ingreso) => {
        // Obtenemos año y mes actual en formato "YYYY-MM" (Ej: "2026-06")
        const hoy = new Date();
        const añoActual = hoy.getFullYear();
        const mesActual = String(hoy.getMonth() + 1).padStart(2, '0');
        const añoMesActual = `${añoActual}-${mesActual}`;

        // Formateamos la fecha del Ingreso (primeros 7 caracteres son "YYYY-MM")
        const fechaIngresoFormateada = ingreso.fecha_creacion ? ingreso.fecha_creacion.substring(0, 10) : "";
        const añoMesIngreso = fechaIngresoFormateada.substring(0, 7);

        // 1. CONDICIÓN POR DEFECTO: Si no hay filtros de fecha puestos, SOLO muestra el mes actual
        if (!fechaDesde && !fechaHasta) {
            // Si además escribe un concepto, filtra por concepto PERO dentro del mes actual
            if (busquedaConcepto) {
                return añoMesIngreso === añoMesActual &&
                    ingreso.concepto.toLowerCase().includes(busquedaConcepto.toLowerCase());
            }
            return añoMesIngreso === añoMesActual;
        }

        // 2. CONDICIÓN CON FILTROS DE FECHA ACTIVOS: El usuario quiere viajar en el tiempo
        const coincideDesde = fechaDesde ? fechaIngresoFormateada >= fechaDesde : true;
        const coincideHasta = fechaHasta ? fechaIngresoFormateada <= fechaHasta : true;

        if (busquedaConcepto) {
            return coincideDesde && coincideHasta &&
                ingreso.concepto.toLowerCase().includes(busquedaConcepto.toLowerCase());
        }

        return coincideDesde && coincideHasta;
    });

    // 🔥 2. CÁLCULO DEL TOTAL REAL DEL MES ACTUAL (Independiente de los filtros de la lista)
    const totalMesActual = ingresos.reduce((acumulado, ingresoActual) => {
        const hoy = new Date();
        const añoMesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
        const añoMesIngreso = ingresoActual.fecha_creacion ? ingresoActual.fecha_creacion.substring(0, 7) : "";

        // Solo sumamos al total general si el gasto pertenece al mes en curso
        if (añoMesIngreso === añoMesActual) {
            return acumulado + Number(ingresoActual.monto);
        }
        return acumulado;
    }, 0);

    // 🔥 Total Histórico calculado afuera del useEffect
    const totalAbsoluto = ingresos.reduce((acc, curr) => acc + Number(curr.monto), 0);
    // 🔥 3. CONEXIÓN CON EL PADRE: Mandamos el total real del mes actual para el balance general
    useEffect(() => {
        setTotalIngresos(totalMesActual);
        setHistoricoIngresos(totalAbsoluto);
    }, [totalMesActual, setTotalIngresos, totalAbsoluto, setHistoricoIngresos]);


    // Ordenamos los gastos filtrados para que los más nuevos aparezcan ARRIBA de todo
    const ingresosOrdenados = [...ingresosFiltrados].sort((a, b) => b.id - a.id);

    // Si no hay filtros de fecha, recortamos a los últimos 10 para no saturar la pantalla
    const ingresosAExhibir = (!fechaDesde && !fechaHasta)
        ? ingresosOrdenados.slice(0, 10)
        : ingresosOrdenados;

    // 3. CONTROLAMOS LOS ESTADOS AUTOMÁTICOS EN LA INTERFAZ
    if (isLoading) return <div className="seccion-ingresos"><p>Cargando tus ingresos... ⏳</p></div>
    if (isError) return <div className="seccion-ingresos"><p>Error al conectar con el servidor ❌</p></div>
    return (
        <div className="seccion-ingresos">
            <form className='form' onSubmit={handleSubmit(onSubmit)} >
                <h3>Agregar Nuevo Ingreso</h3>

                <div className='container__concepto'>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Concepto:</label>
                    {/* 6. Conectamos el input usando el operador spread (...) y register */}
                    <input
                        type="text"
                        placeholder="Ej: Café, Alfajor..."
                        {...register('concepto')}
                        style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                    />
                    {/* Si hay error específico en concepto, lo mostramos justo abajo del input */}
                    {errors.concepto && (
                        <span style={{ color: 'red', fontSize: '12px' }}>{errors.concepto.message}</span>
                    )}
                </div>

                <div className='container__monto'>
                    <label style={{ display: 'block', marginBottom: '5px' }}>Monto ($):</label>
                    {/* valueAsNumber: true le dice a la librería que transforme el texto del input a número automáticamente */}
                    <input
                        type="number"
                        placeholder="Ej: 1500"
                        {...register('monto', { valueAsNumber: true })}
                        style={{ width: '100%', padding: '8px', boxSizing: 'border-box' }}
                    />
                    {errors.monto && (
                        <span className='error' >{errors.monto.message}</span>
                    )}
                </div>

                <button className='btn-guardar' type="submit" disabled={agregarIngresosMutation.isPending}>
                    {agregarIngresosMutation.isPending ? 'Guardando... ⏳' : 'Guardar Ingreso'}
                </button>
            </form>

            {/* 🔥 BARRA DE BÚSQUEDA Y FILTROS */}
            <div className="barra-filtros">
                <h4>Buscar y Filtrar:</h4>
                <input
                    type="text"
                    placeholder="Buscar por concepto..."
                    value={busquedaConcepto}
                    onChange={(e) => setBusquedaConcepto(e.target.value)}
                    className="input-filtro"
                />
                <div className="rango-fechas">
                    <input
                        type="date"
                        value={fechaDesde}
                        onChange={(e) => setFechaDesde(e.target.value)}
                        className="input-filtro"
                    />
                    <span>al</span>
                    <input
                        type="date"
                        value={fechaHasta}
                        onChange={(e) => setFechaHasta(e.target.value)}
                        className="input-filtro"
                    />
                </div>
            </div>

            <h2>Mis Ingresos Actuales:</h2>
            {ingresosAExhibir.length === 0 ? (
                <p>No se encontraron ingresos para este período.</p>
            ) : (
                /* Agregamos la clase de scroll */
                <ul className="ul contenedor-lista-scroll">
                    {ingresosAExhibir.map((ingreso) => (
                        <li className='li' key={ingreso.id}>
                            <span>
                                <strong>${ingreso.monto}</strong> - {ingreso.concepto}
                                {/* Mostramos la fecha formateada */}
                                <small style={{ color: '#6c757d', marginLeft: '10px' }}>
                                    ({ingreso.fecha_creacion ? ingreso.fecha_creacion.substring(0, 10) : ''})
                                </small>
                            </span>
                            <button className='btn-borrar' disabled={eliminarIngresosMutation.isPending} onClick={() => elimiarIngreso(ingreso.id)}>
                                {eliminarIngresosMutation.isPending ? 'Eliminando... ⏳' : 'Borrar'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
