import { zodResolver } from "@hookform/resolvers/zod"
import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import z from 'zod'
import { useFinanzasStore } from "../store/useFinanzaStore"
import { useCargarGastos, useEliminarGasto, useGastos } from "../hooks/useGastosHormigas"
import toast from "react-hot-toast"

const gastoSchema = z.object({
    concepto: z
        .string()
        .min(3, { message: "El concepto debe tener al menos 3 caracteres" })
        .max(50, { message: "El concepto no puede superar los 50 caracteres" }),
    monto: z
        .number({ message: "El monto debe ser un numero" })
        .positive({ message: "El monto debe ser mayor a 0" })

})

type GastoFormInputs = z.infer<typeof gastoSchema>


export const GastosHormigas = () => {
    // 🔥 NUEVOS ESTADOS PARA LOS FILTROS
    const [busquedaConcepto, setBusquedaConcepto] = useState("");
    const [fechaDesde, setFechaDesde] = useState("");
    const [fechaHasta, setFechaHasta] = useState("");
    const setTotalGastosHormigas = useFinanzasStore((state) => state.setTotalGastosHormigas);
    const setHistoricoGastosHormigas = useFinanzasStore((state) => state.setHistoricoGastosHormigas);
    const { data: gastos = [], isLoading, isError } = useGastos();
    const cargarGastoHormigaMutation = useCargarGastos()
    const eliminarGastoHormiga = useEliminarGasto();
    console.log("Valor de gastos", gastos)
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm<GastoFormInputs>({
        resolver: zodResolver(gastoSchema)
    })


    const onSubmit = (data: GastoFormInputs) => {
        cargarGastoHormigaMutation.mutate(data, {
            onSuccess: () => {
                reset();
                // 🎉 Si el backend respondió OK, tiramos un hermoso toast verde
                toast.success("¡Gasto hormiga guardado con éxito! 💰");
            }
        })
    }

    const elimiarGasto = (id: number) => {
        if (!confirm("¿De verdad queres borrar este gasto?")) return
        eliminarGastoHormiga.mutate(id, {
            onSuccess: () => {
                reset();
                // 🎉 Si el backend respondió OK, tiramos un hermoso toast verde
                toast.success("¡Gasto hormiga eliminada con éxito! 💰");
            }
        })

    }

    // 🔥 NUEVA LÓGICA DE FILTRADO INTELIGENTE
    const gastosFiltrados = gastos.filter((gasto) => {
        // Obtenemos año y mes actual en formato "YYYY-MM" (Ej: "2026-06")
        const hoy = new Date();
        const añoActual = hoy.getFullYear();
        const mesActual = String(hoy.getMonth() + 1).padStart(2, '0');
        const añoMesActual = `${añoActual}-${mesActual}`;

        // Formateamos la fecha del gasto (primeros 7 caracteres son "YYYY-MM")
        const fechaGastoFormateada = gasto.fecha ? gasto.fecha.substring(0, 10) : "";
        const añoMesGasto = fechaGastoFormateada.substring(0, 7);

        // 1. CONDICIÓN POR DEFECTO: Si no hay filtros de fecha puestos, SOLO muestra el mes actual
        if (!fechaDesde && !fechaHasta) {
            // Si además escribe un concepto, filtra por concepto PERO dentro del mes actual
            if (busquedaConcepto) {
                return añoMesGasto === añoMesActual &&
                    gasto.concepto.toLowerCase().includes(busquedaConcepto.toLowerCase());
            }
            return añoMesGasto === añoMesActual;
        }

        // 2. CONDICIÓN CON FILTROS DE FECHA ACTIVOS: El usuario quiere viajar en el tiempo
        const coincideDesde = fechaDesde ? fechaGastoFormateada >= fechaDesde : true;
        const coincideHasta = fechaHasta ? fechaGastoFormateada <= fechaHasta : true;

        if (busquedaConcepto) {
            return coincideDesde && coincideHasta &&
                gasto.concepto.toLowerCase().includes(busquedaConcepto.toLowerCase());
        }

        return coincideDesde && coincideHasta;
    });

    // 🔥 2. CÁLCULO DEL TOTAL REAL DEL MES ACTUAL (Independiente de los filtros de la lista)
    const totalMesActual = gastos.reduce((acumulado, gastoActual) => {
        const hoy = new Date();
        const añoMesActual = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
        const añoMesGasto = gastoActual.fecha ? gastoActual.fecha.substring(0, 7) : "";

        // Solo sumamos al total general si el gasto pertenece al mes en curso
        if (añoMesGasto === añoMesActual) {
            return acumulado + Number(gastoActual.monto);
        }
        return acumulado;
    }, 0);

    // 🔥 Calculamos el total de TODOS los gastos hormiga existentes en la base de datos
    const totalAbsoluto = gastos.reduce((acc, curr) => acc + Number(curr.monto), 0);
    // 🔥 3. CONEXIÓN CON EL PADRE: Mandamos el total real del mes actual para el balance general
    useEffect(() => {
        setTotalGastosHormigas(totalMesActual);
        setHistoricoGastosHormigas(totalAbsoluto);
    }, [totalMesActual, setTotalGastosHormigas, totalAbsoluto, setHistoricoGastosHormigas]);

    // Ordenamos los gastos filtrados para que los más nuevos aparezcan ARRIBA de todo
    const gastosOrdenados = [...gastosFiltrados].sort((a, b) => b.id - a.id);

    // Si no hay filtros de fecha, recortamos a los últimos 10 para no saturar la pantalla
    const gastosAExhibir = (!fechaDesde && !fechaHasta)
        ? gastosOrdenados.slice(0, 10)
        : gastosOrdenados;

    // 3. CONTROLAMOS LOS ESTADOS AUTOMÁTICOS EN LA INTERFAZ
    if (isLoading) return <div className="seccion-ingresos"><p>Cargando tus ingresos... ⏳</p></div>
    if (isError) return <div className="seccion-ingresos"><p>Error al conectar con el servidor ❌</p></div>

    return (
        <div className="seccion-gastosHormigas">
            <form className='form' onSubmit={handleSubmit(onSubmit)} >
                <h3>Agregar Nuevo Gasto</h3>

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

                <button className='btn-guardar' type="submit" disabled={cargarGastoHormigaMutation.isPending} >
                    {cargarGastoHormigaMutation.isPending ? 'Guardando... ⏳' : 'Guardar Gasto'}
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
            <h2>Mis Gastos Actuales:</h2>
            {gastosAExhibir.length === 0 ? (
                <p>No se encontraron gastos para este período.</p>
            ) : (
                <ul className="ul contenedor-lista-scroll">
                    {gastosAExhibir.map((gasto) => (
                        <li className="li" key={gasto.id}>
                            <span>
                                <strong>${gasto.monto}</strong> - {gasto.concepto}
                                <small style={{ color: '#6c757d', marginLeft: '10px' }}>
                                    ({gasto.fecha ? gasto.fecha.substring(0, 10) : ''})
                                </small>
                            </span>
                            <button className="btn-borrar" onClick={() => elimiarGasto(gasto.id)}>
                                {eliminarGastoHormiga.isPending ? 'Eliminando... ⏳' : 'Borrar'}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
