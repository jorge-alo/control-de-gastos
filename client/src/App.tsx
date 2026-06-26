import './App.css'
import { useState } from 'react'
import { Suscripciones } from './components/Suscripciones'
import { GastosHormigas } from './components/GastosHormigas'
import { Ingresos } from './components/Ingresos'
import { useFinanzasStore } from './store/useFinanzaStore'

type Tab = 'gastos' | 'suscripciones' | 'ingresos'

export const App = () => {
  const [tabActiva, setTabActiva] = useState<Tab>('gastos')

  const totalIngresos = useFinanzasStore((state) => state.totalIngresos)
  const totalSuscripciones = useFinanzasStore((state) => state.totalSuscripciones)
  const totalGastosHormigas = useFinanzasStore((state) => state.totalGastosHormigas)
  const historicoIngresos = useFinanzasStore((state) => state.historicoIngresos)
  const historicoGastosHormigas = useFinanzasStore((state) => state.historicoGastosHormigas)

  const gastosMesActual = totalGastosHormigas
  const balanceNetoMes = totalIngresos - gastosMesActual
  const esPositivoMes = balanceNetoMes >= 0
  const balanceHistoricoNeto = historicoIngresos - historicoGastosHormigas
  const esPositivoHistorico = balanceHistoricoNeto >= 0

  return (
    <div className='dashboard-container'>
      <header style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1>Panel de Finanzas Personales 📊</h1>
        <p style={{ color: '#6c757d' }}>Monitoreo en tiempo real de tus consumos</p>
      </header>

      {/* RESUMEN DEL MES ACTUAL */}
      <h2 className="seccion-titulo">Estado de Cuenta - Mes Actual</h2>
      <div className="fila-totales-principal" style={{ marginBottom: '25px' }}>
        <div className="tarjeta-total">
          <h3>Ingresos del Mes:</h3>
          <p className="monto-total">${totalIngresos.toLocaleString('es-AR')}</p>
        </div>
        <div className="tarjeta-total" style={{ borderLeftColor: '#dc3545', color: '#dc3545' }}>
          <h3>Gastos del Mes:</h3>
          <p className="monto-total" style={{ color: '#dc3545' }}>${gastosMesActual.toLocaleString('es-AR')}</p>
        </div>
        <div className="tarjeta-total-suscripciones">
          <h3>Fijo Mensual (Suscripciones):</h3>
          <p className="monto-total-fijo">${totalSuscripciones.toLocaleString('es-AR')}</p>
        </div>
        <div className={`tarjeta-balance ${esPositivoMes ? 'positivo' : 'negativo'}`}>
          <h3>Balance del Mes:</h3>
          <p className={`monto-balance ${esPositivoMes ? 'positivo' : 'negativo'}`}>
            ${balanceNetoMes.toLocaleString('es-AR')}
          </p>
        </div>
      </div>

      {/* HISTÓRICO */}
      <h2 className="seccion-titulo">Caja Total Acumulada (Histórico General)</h2>
      <div className="fila-totales-principal historico-section" style={{ marginBottom: '40px' }}>
        <div className="tarjeta-total" style={{ background: 'none', boxShadow: 'none' }}>
          <h4 style={{ margin: 0, color: '#6c757d' }}>Total Ingresado Absoluto:</h4>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#28a745', margin: '5px 0 0 0' }}>
            ${historicoIngresos.toLocaleString('es-AR')}
          </p>
        </div>
        <div className="tarjeta-total" style={{ borderLeftColor: '#dc3545', boxShadow: 'none' }}>
          <h4 style={{ margin: 0, color: '#6c757d' }}>Total Gastado Absoluto:</h4>
          <p style={{ fontSize: '20px', fontWeight: 'bold', color: '#dc3545', margin: '5px 0 0 0' }}>
            ${historicoGastosHormigas.toLocaleString('es-AR')}
          </p>
        </div>
        <div className="tarjeta-total" style={{ background: 'none', boxShadow: 'none' }}>
          <h4 style={{ margin: 0, color: '#495057' }}>Capital Neto Real:</h4>
          <p style={{ fontSize: '22px', fontWeight: 'bold', color: esPositivoHistorico ? '#28a745' : '#dc3545', margin: '5px 0 0 0' }}>
            ${balanceHistoricoNeto.toLocaleString('es-AR')}
          </p>
        </div>
      </div>

      {/* ── TABS (solo visible en mobile) ── */}
      <div className="tabs-mobile">
        <button
          className={`tab-btn ${tabActiva === 'gastos' ? 'activa' : ''}`}
          onClick={() => setTabActiva('gastos')}
        >
          🐜 Gastos
        </button>
        <button
          className={`tab-btn ${tabActiva === 'suscripciones' ? 'activa' : ''}`}
          onClick={() => setTabActiva('suscripciones')}
        >
          💳 Fijos
        </button>
        <button
          className={`tab-btn ${tabActiva === 'ingresos' ? 'activa' : ''}`}
          onClick={() => setTabActiva('ingresos')}
        >
          💰 Ingresos
        </button>
      </div>

      {/* ── LAYOUT DESKTOP: todo visible lado a lado ── */}
      <div className='dasboard-container__data desktop-only'>
        <div className='container-gastos'>
          <div className="fila-modulos">
            <div className="columna-modulo">
              <h2>Gastos Hormiga 🐜</h2>
              <GastosHormigas />
            </div>
            <div className="columna-modulo">
              <h2>Gastos Fijos 💳</h2>
              <Suscripciones />
            </div>
          </div>
        </div>
        <div className="container-ingresos">
          <div className="columna-modulo">
            <h2>Ingresos 💰</h2>
            <Ingresos />
          </div>
        </div>
      </div>

      {/* ── LAYOUT MOBILE: una sección a la vez según tab activa ── */}
      <div className="mobile-only">
        {tabActiva === 'gastos' && (
          <div className="columna-modulo">
            <h2>Gastos Hormiga 🐜</h2>
            <GastosHormigas />
          </div>
        )}
        {tabActiva === 'suscripciones' && (
          <div className="columna-modulo">
            <h2>Gastos Fijos 💳</h2>
            <Suscripciones />
          </div>
        )}
        {tabActiva === 'ingresos' && (
          <div className="columna-modulo">
            <h2>Ingresos 💰</h2>
            <Ingresos />
          </div>
        )}
      </div>
    </div>
  )
}