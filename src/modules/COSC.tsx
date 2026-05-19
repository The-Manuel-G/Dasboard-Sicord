// @ts-nocheck
'use client'
import { useState, useEffect } from 'react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler, ChartDataLabels);
import DATA from '../data/coscData.json'
import ExpandButton from '../components/ExpandButton2'
import HeaderActions from '../components/HeaderActions'

const PBI_URL = "https://ntppbirpt0001/Reports/powerbi/Proteccion_Integral/Tableros_Produccion/Aseguramiento_de_Ingresos/Revisi%C3%B3n%20de%20Operaciones%20AI";

// ─── ICONOS (SVGs) ────────────────────────────────────────────────────────────
const IconShield = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>;
const IconCheck = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>;
const IconHand = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0"/><path d="M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2"/><path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>;
const IconFilter = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>;

// ─── CHART BASE OPTIONS ───────────────────────────────────────────────────────
const chartBaseOptions = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, datalabels: { display: false } }
};

// ─── COMPONENTE PRINCIPAL ─────────────────────────────────────────────────────
export default function CoscDashboard() {
  const [activeTab, setActiveTab] = useState<'resumen' | 'comparativa' | 'analitica' | 'iso'>('resumen');
  const [year, setYear] = useState<'2026' | '2025' | '2024'>('2026');
  const [isExpanded, setIsExpanded] = useState(false)

  // Responsive: detect small screens to reduce/disable chart labels that overlap
  const [isSmallScreen, setIsSmallScreen] = useState<boolean>(typeof window !== 'undefined' ? window.innerWidth < 768 : false);
  useEffect(() => {
    const onResize = () => setIsSmallScreen(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const currentData = DATA[year];

  // Cálculos dinámicos
  const totalMitigados = currentData.estadoGlobal.noExitosos + currentData.estadoGlobal.retenidos;
  const mitigadosPct = currentData.incidentesReales > 0 ? ((totalMitigados / currentData.incidentesReales) * 100).toFixed(1) : 0;
  
  // Categorías Top
  const topCats = [...currentData.categorias].sort((a, b) => b.total - a.total).slice(0, 5);

  return (
    <div className="min-h-screen font-sans text-black flex flex-col overflow-x-hidden" style={{ background: '#FBF7F2' }}>
      <style>{`
        /* ── HEADER DARK COMPACTO ── */
        .db-topbar-dark {
          background: #0f172a; color: #fff; padding: 0 1.25rem;
          display: flex; gap: 8px; align-items: center; justify-content: space-between;
          height: 38px; position: sticky; top: 0; z-index: 50; box-shadow: 0 2px 8px #0006;
        }

        /* ── HEADER BLANCO COMPACTO Y FILTROS ── */
        .compact-dashboard-header {
          background: #fff; border-bottom: 1px solid #E8DDD3; padding: 0 1.25rem;
          display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;
          position: sticky; top: 38px; z-index: 40; min-height: 48px;
          box-shadow: 0 1px 4px rgba(0,0,0,0.06);
        }

        /* ── CONTENEDOR PRINCIPAL ── */
        .db-inner { 
          flex: 1; width: 100%; max-width: 1600px; margin: 0 auto;
          padding: clamp(10px, 1.5vw, 20px); 
          display: flex; flex-direction: column; gap: clamp(10px, 1.5vw, 20px); 
        }

        /* ══════════════════════════════════════════
           PROJECTOR-READY: Override all Tailwind grays
           ══════════════════════════════════════════ */
        .text-slate-800, .text-slate-700, .text-slate-600,
        .text-slate-500, .text-slate-400, .text-slate-300 {
          color: #000000 !important;
        }
        .text-black { color: #000000 !important; }

        /* ── RESPONSIVIDAD PARA LAPTOPS (12" a 14") Y MÓVILES ── */
        @media (max-width: 1024px) {
          .hide-mobile { display: none !important; }
        }

        @media (max-width: 768px) {
          .compact-dashboard-header { 
            flex-direction: column; align-items: flex-start; 
            padding: 10px 1rem !important; gap: 10px !important; 
            height: auto !important; 
          }
          .compact-dashboard-header > div { width: 100%; flex-wrap: wrap; justify-content: flex-start !important; }
        }
      `}</style>

      {/* ── HEADER DARK (Título y Acciones Globales) ── */}
      <div className="db-topbar-dark">
        <div style={{display:"flex", alignItems:"center", gap:8}} className="min-w-0">
          <span className="text-blue-400 flex-shrink-0"><IconShield /></span>
          <span className="font-black text-[14px] sm:text-sm truncate">
            <span className="hidden sm:inline">Centro Operaciones Seguridad Cibernética (COSC)</span>
            <span className="sm:hidden">COSC</span>
          </span>
          <span className="text-slate-300 text-xs flex-shrink-0 hide-mobile" style={{color:'#e2e8f0'}}>· Resumen {year}</span>
        </div>
        <div style={{display:"flex", alignItems:"center", gap:8}} className="flex-shrink-0">
           <ExpandButton onClick={() => setIsExpanded(v => !v)} label={isExpanded ? 'Contraer' : 'Ampliar'} />
           <HeaderActions pbiUrl={PBI_URL} />
        </div>
      </div>

      {/* ── HEADER COMPACTO BLANCO (Tabs y Filtros) ── */}
      <div className="compact-dashboard-header">
        
        {/* TABS */}
        <div style={{display:"flex", gap:4}}>
          {[ 
            {id:'resumen', l:'📊 Resumen'}, 
            {id:'comparativa', l:'📈 Comparativa'}, 
            {id:'analitica', l:'🔍 Analítica'},
            {id:'iso', l:'📜 ISO 27001'}
          ].map(t=>(
            <button key={t.id} onClick={()=>setActiveTab(t.id as any)} style={{
              padding:"5px 12px", borderRadius:6, border:"none", cursor:"pointer", fontFamily:"inherit",
              fontSize:14, fontWeight:900, background:activeTab===t.id?"#eef2ff":"transparent",
              color:activeTab===t.id?"#4f46e5":"#000000", transition:"all .15s", whiteSpace: "nowrap"
            }}>{t.l}</button>
          ))}
        </div>

        <div className="hide-mobile" style={{width:1, height:20, background:"#e2e8f0"}}/>

        {/* SELECTOR DE AÑO */}
        <div style={{display:"flex", alignItems:"center", gap:8}}>
          <span style={{fontSize:13, fontWeight:900, color:"#000000"}}>Año:</span>
          <select 
            value={year} 
            onChange={(e) => setYear(e.target.value as any)}
            style={{padding:"4px 8px", borderRadius:6, border:"1.5px solid #94a3b8", background:"#fff", fontWeight:800, fontSize:13, color:"#000000", outline:"none", cursor: "pointer"}}
          >
            <option value="2026">2026 (Ene - Feb)</option>
            <option value="2025">2025 (Anual)</option>
            <option value="2024">2024 (Anual)</option>
          </select>
        </div>

      </div>

      <div className="db-inner">
        {/* ─── TAB: RESUMEN ──────────────────────────────────────────────── */}
        {activeTab === 'resumen' && (
          <div className="space-y-4 lg:space-y-5 animate-fade-in">
            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
              <KpiCard title={`Total Incidentes (${year})`} value={currentData.incidentesReales.toLocaleString()} icon={<IconShield />} bg="border-blue-500" text="text-blue-600" />
              <KpiCard title="Avance de Contención" value={`${mitigadosPct}%`} icon={<IconCheck />} bg="border-emerald-500" text="text-emerald-600" />
              <KpiCard title="Mitigados (No Exitosos)" value={totalMitigados.toLocaleString()} icon={<IconHand />} bg="border-amber-500" text="text-amber-600" sub="Interceptados antes de impacto" />
              <KpiCard title="Eventos Totales" value={currentData.eventosTotales.toLocaleString()} icon={<IconFilter />} bg="border-purple-500" text="text-purple-600" sub="Alertas procesadas" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
              {/* Top Categories */}
              <div className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col">
                <h3 className="text-[16px] lg:text-lg font-black text-black mb-0.5">Top Categorías {year}</h3>
                <p className="text-[13px] lg:text-sm text-black font-bold mb-4">Volumen de incidentes por tipología principal</p>
                <div className="h-[220px] md:h-[260px] w-full">
                  <Bar 
                    data={{
                      labels: topCats.map(c => c.cat),
                      datasets: [{
                        label: 'Incidentes',
                        data: topCats.map(c => c.total),
                        backgroundColor: '#3b82f6',
                        borderRadius: 4,
                        barPercentage: 0.6
                      }]
                    }}
                    options={{
                      ...chartBaseOptions,
                      indexAxis: 'y',
                      plugins: { legend: { display: false }, datalabels: { display: true, color: '#fff', font: { weight: 'bold', size: 12 } } },
                      scales: { x: { display: false }, y: { grid: { display: false }, border: { display: false }, ticks: { color: '#000000', font: { size: 13, weight: 900 } } } }
                    }} 
                  />
                </div>
              </div>

              {/* Severidad Global */}
              <div className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col">
                <h3 className="text-[16px] lg:text-lg font-black text-black mb-0.5">Distribución de Severidad</h3>
                <p className="text-[13px] lg:text-sm text-black font-bold mb-4">Impacto clasificado del total de incidentes</p>
                <div className="h-[220px] md:h-[260px] flex justify-center relative w-full">
                  <Doughnut 
                    data={{
                      labels: ['Alta', 'Media', 'Baja'],
                      datasets: [{
                        data: [currentData.severidadGlobal.alta, currentData.severidadGlobal.media, currentData.severidadGlobal.baja],
                        backgroundColor: ['#ef4444', '#f59e0b', '#10b981'],
                        borderWidth: 0
                      }]
                    }}
                    options={{
                      ...chartBaseOptions,
                      cutout: '75%',
                      plugins: {
                        legend: { display: true, position: 'bottom', labels: { boxWidth: 12, color: '#000000', font: { size: 13, weight: 900 } } },
                        datalabels: { display: false }
                      }
                    }} 
                  />
                  <div className="absolute inset-0 pb-6 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xl lg:text-4xl font-black text-black">{currentData.incidentesReales}</span>
                    <span className="text-[12px] lg:text-sm text-black font-black uppercase">Total</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Estado de Incidentes */}
            <div className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col">
              <h3 className="text-[16px] lg:text-lg font-black text-black mb-0.5">Estado General de Resolución</h3>
              <p className="text-[13px] lg:text-sm text-black font-bold mb-3">Visualización de incidentes contenidos vs no retenidos</p>
              <div className="h-[90px] lg:h-[110px] w-full">
                <Bar 
                  data={{
                    labels: ['Estado Global'],
                    datasets: [
                      { label: 'No Exitosos', data: [currentData.estadoGlobal.noExitosos], backgroundColor: '#10b981', borderRadius: { topLeft: 6, bottomLeft: 6 } },
                      { label: 'Retenidos', data: [currentData.estadoGlobal.retenidos], backgroundColor: '#f59e0b' },
                      { label: 'No Retenidos', data: [currentData.estadoGlobal.noRetenidos], backgroundColor: '#ef4444', borderRadius: { topRight: 6, bottomRight: 6 } }
                    ]
                  }}
                  options={{
                    ...chartBaseOptions,
                    indexAxis: 'y',
                    plugins: { 
                      legend: { display: true, position: 'top', labels: { boxWidth: 12, color: '#000000', font: { size: 13, weight: 900 } } },
                      datalabels: { display: true, color: '#fff', font: { weight: 'bold', size: 14 } }
                    },
                    scales: {
                      x: { stacked: true, display: false },
                      y: { stacked: true, display: false }
                    }
                  }} 
                />
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: COMPARATIVA ──────────────────────────────────────────── */}
        {activeTab === 'comparativa' && (
          <div className="space-y-4 lg:space-y-5 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5">
              
              {/* Eventos vs Incidentes */}
              <div className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col">
                <h3 className="text-[16px] lg:text-lg font-black text-black mb-4">Carga Operativa: Eventos vs Incidentes</h3>
                <div className="h-[280px] lg:h-[320px] w-full">
                  <Bar 
                    data={{
                      labels: ['2024', '2025', '2026 (Ene-Feb)'],
                      datasets: [
                        { label: 'Eventos Totales', data: [DATA['2024'].eventosTotales, DATA['2025'].eventosTotales, DATA['2026'].eventosTotales], backgroundColor: '#64748b', borderRadius: 4 },
                        { label: 'Incidentes Reales', data: [DATA['2024'].incidentesReales, DATA['2025'].incidentesReales, DATA['2026'].incidentesReales], backgroundColor: '#3b82f6', borderRadius: 4 }
                      ]
                    }}
                    options={{
                      ...chartBaseOptions,
                      plugins: { 
                        legend: { display: true, position: isSmallScreen ? 'bottom' : 'top', labels: { boxWidth: 12, color: '#000000', font: { size: isSmallScreen ? 11 : 13, weight: 900 } } },
                        datalabels: { display: !isSmallScreen, align: 'end', anchor: 'end', color: '#000000', font: { size: isSmallScreen ? 10 : 12, weight: 900 } }
                      },
                      scales: { y: { beginAtZero: true, grid: { color: '#e2e8f0' }, border: { display: false }, ticks: { color: '#000000', font: { size: isSmallScreen ? 11 : 13, weight: 700 } } }, x: { grid: { display: false }, border: { display: false }, ticks: { color: '#000000', font: { size: isSmallScreen ? 11 : 13, weight: 700 } } } }
                    }} 
                  />
                </div>
              </div>

              {/* Mix Severidad */}
              <div className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col">
                <h3 className="text-[16px] lg:text-lg font-black text-black mb-4">Mix de Severidad Histórico (%)</h3>
                <div className="h-[280px] lg:h-[320px] w-full">
                  <Bar 
                    data={{
                      labels: ['Alta', 'Media', 'Baja'],
                      datasets: [
                        { label: '2024', data: [2.13, 2.98, 94.90], backgroundColor: '#94a3b8', borderRadius: 4 },
                        { label: '2025', data: [0.42, 1.99, 97.59], backgroundColor: '#60a5fa', borderRadius: 4 },
                        { label: '2026', data: [0.21, 0.85, 98.94], backgroundColor: '#2563eb', borderRadius: 4 }
                      ]
                    }}
                    options={{
                      ...chartBaseOptions,
                      plugins: { 
                        legend: { display: true, position: isSmallScreen ? 'bottom' : 'top', labels: { boxWidth: 12, color: '#000000', font: { size: isSmallScreen ? 11 : 13, weight: 900 } } },
                        datalabels: { display: !isSmallScreen, align: 'end', anchor: 'end', formatter: (v: any) => v + '%', color: '#000000', font: { size: isSmallScreen ? 10 : 11, weight: 900 } }
                      },
                      scales: { y: { beginAtZero: true, grid: { color: '#e2e8f0' }, border: { display: false }, max: 115, ticks: { color: '#000000', font: { size: isSmallScreen ? 11 : 13, weight: 700 } } }, x: { grid: { display: false }, border: { display: false }, ticks: { color: '#000000', font: { size: isSmallScreen ? 11 : 13, weight: 700 } } } }
                    }} 
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: ANALÍTICA ────────────────────────────────────────────── */}
        {activeTab === 'analitica' && (
          <div className="space-y-4 lg:space-y-5 animate-fade-in">
            {/* Categorías detalladas */}
            <div className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col">
              <h3 className="text-[16px] lg:text-lg font-black text-black mb-0.5">Desglose de Incidentes por Categoría y Estado</h3>
              <p className="text-[13px] lg:text-sm text-black font-bold mb-4">Detalle de resolución (Mitigados vs No Retenidos) para el año {year}</p>
              <div className="h-[280px] lg:h-[320px] w-full">
                <Bar 
                  data={{
                    labels: currentData.categorias.map((c: any) => c.cat),
                    datasets: [
                      { label: 'No Exitosos', data: currentData.categorias.map((c: any) => c.noEx), backgroundColor: '#10b981' },
                      { label: 'Retenidos', data: currentData.categorias.map((c: any) => c.ret), backgroundColor: '#f59e0b' },
                      { label: 'No Retenidos', data: currentData.categorias.map((c: any) => c.noRet), backgroundColor: '#ef4444' }
                    ]
                  }}
                  options={{
                    ...chartBaseOptions,
                    indexAxis: 'y',
                    plugins: { legend: { display: true, position: 'top', labels: { boxWidth: 12, color: '#000000', font: { size: 13, weight: 900 } } } },
                    scales: { x: { stacked: true, grid: { color: '#e2e8f0' }, ticks: { color: '#000000', font: { size: 13, weight: 700 } } }, y: { stacked: true, grid: { display: false }, ticks: { color: '#000000', font: { size: 13, weight: 700 } } } }
                  }} 
                />
              </div>
            </div>

            {/* Gráfico de Pareto */}
            <div className="bg-white p-4 lg:p-5 rounded-xl shadow-sm border border-slate-100 flex flex-col">
               <div className="flex justify-between items-center mb-4 lg:mb-6">
                <div>
                  <h3 className="text-[16px] lg:text-lg font-black text-black">Análisis de Pareto: Concentración de Riesgo</h3>
                  <p className="text-[13px] lg:text-sm text-black font-bold">Regla 80/20 sobre categorías de incidentes</p>
                </div>
                <span className="bg-indigo-100 text-indigo-700 text-[11px] lg:text-xs font-black px-2.5 py-1 rounded-full uppercase flex-shrink-0">Regla 80/20</span>
              </div>
              <div className="h-[280px] lg:h-[320px] w-full">
                {(() => {
                  let sum = 0;
                  const totalInc = currentData.incidentesReales;
                  const sortedCats = [...currentData.categorias].sort((a,b) => b.total - a.total);
                  const paretoData = sortedCats.map(c => {
                    sum += c.total;
                    return ((sum / totalInc) * 100).toFixed(1);
                  });

                    return (
                      <Line 
                        data={ {
                          labels: sortedCats.map(c => c.cat),
                          datasets: [
                            { type: 'line' as const, label: '% Acumulado', data: paretoData, borderColor: '#f43f5e', backgroundColor: '#f43f5e', yAxisID: 'y1', borderWidth: 2.5, pointRadius: 4 },
                            { type: 'bar' as const, label: 'Volumen', data: sortedCats.map(c => c.total), backgroundColor: '#6366f1', borderRadius: 4, yAxisID: 'y' }
                          ]
                        } as any }
                        options={{
                          ...chartBaseOptions,
                          plugins: { legend: { display: true, position: 'top', labels: { boxWidth: 12, color: '#000000', font: { size: 13, weight: 900 } } }, datalabels: { display: false } },
                          scales: {
                            x: { grid: { display: false }, ticks: { color: '#000000', font: { size: 12, weight: 700 } } },
                            y: { type: 'linear', position: 'left', grid: { color: '#e2e8f0' }, ticks: { color: '#000000', font: { size: 13, weight: 700 } } },
                            y1: { type: 'linear', position: 'right', max: 100, grid: { display: false }, ticks: { color: '#000000', font: { size: 13, weight: 700 } } }
                          }
                        }}
                      />
                    )
                  })()}
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB: ISO 27001 ────────────────────────────────────────────── */}
        {activeTab === 'iso' && (
          <div className="space-y-4 lg:space-y-5 animate-fade-in">
             <div className="bg-white p-6 lg:p-8 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-8 lg:gap-12">
                <div className="w-full md:w-1/2">
                  <h2 className="text-xl lg:text-2xl font-black text-black mb-2">Cumplimiento ISO 27001:2022</h2>
                  <p className="text-[14px] lg:text-[15px] text-black font-bold mb-6">El Sistema de Gestión de Seguridad de la Información se mantiene alineado y operando según los objetivos establecidos.</p>
                  
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <span className="block text-[12px] font-black text-black uppercase">Estatus Actual</span>
                      <span className="block text-lg lg:text-xl font-black text-emerald-600">Certificación Vigente</span>
                    </div>
                    <div className="w-12 h-12 lg:w-16 lg:h-16 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 flex-shrink-0">
                      <IconCheck />
                    </div>
                  </div>
                </div>

                <div className="w-full md:w-1/2">
                   <h3 className="text-[16px] lg:text-lg font-black text-black mb-4">Progreso de Fases Normativas</h3>
                   <div className="space-y-3 lg:space-y-4">
                     {["Talleres de sensibilización", "Análisis brechas (GAP)", "Análisis y gestión riesgos", "Auditoría interna"].map((fase, i) => (
                       <div key={i} className="flex flex-col gap-1">
                         <div className="flex justify-between text-[14px] lg:text-[15px]">
                           <span className="font-bold text-black">{fase}</span>
                           <span className="font-black text-blue-600">100%</span>
                         </div>
                         <div className="w-full bg-slate-100 rounded-full h-1.5 lg:h-2">
                           <div className="bg-blue-600 h-1.5 lg:h-2 rounded-full" style={{ width: '100%' }}></div>
                         </div>
                       </div>
                     ))}
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── UTILS COMPONENTES SECUNDARIOS ───────────────────────────────────────────
function KpiCard({ title, value, icon, bg, text, sub }: any) {
  return (
    <div className={`bg-white rounded-lg shadow-sm border-l-[3px] ${bg} border-y border-r border-slate-100`} style={{padding:'10px 14px'}}>
      <div className="flex justify-between items-center gap-3">
        <div style={{minWidth:0, flex:1}}>
          <p className="font-black text-black uppercase" style={{fontSize:10, letterSpacing:'0.06em', lineHeight:1.3, marginBottom:2}}>{title}</p>
          <h3 className="font-black text-black" style={{fontSize:'clamp(20px, 2.2vw, 26px)', lineHeight:1, marginTop:2}}>{value}</h3>
          {sub && <p className={`font-bold ${text}`} style={{fontSize:11, lineHeight:1.3, marginTop:3}}>{sub}</p>}
        </div>
        <div className={`bg-slate-50 rounded-lg flex-shrink-0 ${text}`} style={{padding:8, display:'flex', alignItems:'center', justifyContent:'center'}}>
          {icon}
        </div>
      </div>
    </div>
  );
}