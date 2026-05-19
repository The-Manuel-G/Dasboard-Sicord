'use client'
import "../index.css";
import { useState } from 'react'
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler,
} from 'chart.js'
import { Bar, Line, Doughnut } from 'react-chartjs-2'
import ChartDataLabels from 'chartjs-plugin-datalabels'

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler, ChartDataLabels)

const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
import DATA from '../data/soieData.json'
import ExpandButton from '../components/ExpandButton2'
import HeaderActions from '../components/HeaderActions'

const PBI_URL = "https://ntppbirpt0001/Reports/powerbi/Proteccion_Integral/Tableros_Produccion/Aseguramiento_de_Ingresos/Revisi%C3%B3n%20de%20Operaciones%20AI";

// ─── PALETA DE COLORES SUAVE ANTI-FATIGA ─────────────────────────────────────
const COLORS = {
  // Primarios suaves (menos saturados)
  primary: '#5B8DBE',      // Azul acero suave (antes #3b82f6)
  primaryLight: '#E8F0F8', // Fondo azul muy suave
  primaryDark: '#3D6A96',  // Azul acero oscuro
  
  // Secundarios
  secondary: '#7B8FA8',    // Gris azulado suave
  accent: '#6B9E8E',       // Verde menta suave (antes #10b981)
  accentLight: '#E8F2EE',  // Fondo verde muy suave
  
  // Estado
  success: '#5A9E7A',      // Verde bosque suave
  warning: '#C49A5E',      // Ámbar suave (antes #f97316)
  danger: '#B87070',       // Rojo terracota suave (antes #ef4444)
  dangerLight: '#F5E8E8',  // Fondo rojo muy suave
  
  // Neutros anti-fatiga
  bgMain: '#F5F7FA',       // Fondo principal gris muy claro (antes #f0f4f8)
  bgCard: '#FFFFFF',       // Tarjetas blancas
  bgSidebar: '#F0F2F5',    // Sidebar gris suave
  
  // Texto
  textMain: '#2D3748',     // Texto principal gris oscuro (no negro puro)
  textSecondary: '#4A5568', // Texto secundario
  textMuted: '#718096',    // Texto terciario
  
  // Bordes
  borderLight: '#E2E8F0',  // Borde estándar
  borderSoft: '#EDF2F7',   // Borde muy suave
  
  // Charts - paleta pastel para gráficos
  chartPalette: [
    '#7BA7D9', // Azul suave
    '#8FB8A8', // Verde menta
    '#D4A5A5', // Rosa polvo
    '#C9B8D9', // Lavanda
    '#D9C9A5', // Arena
    '#A5C9D4', // Cielo
    '#B8A5C9', // Malva
    '#C9D4A5', // Verde lima suave
    '#D4A5C9', // Rosa antiguo
    '#A5D4C9', // Turquesa suave
  ],
  
  // Urgentes - rojos suaves
  urgentPalette: [
    '#B87070', // Terracota
    '#C98B8B', // Rosa polvo
    '#D4A5A5', // Rosa suave
    '#C9A5A5', // Rosa grisáceo
  ],
}

// ─── ICONS ───────────────────────────────────────────────────────────────────
const IconActivity = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>
const IconLayers = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></svg>
const IconCheckCircle = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
const IconAlertCircle = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
const IconTrendingUp = () => <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>
const IconBarChart2 = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /><line x1="2" y1="20" x2="22" y2="20" /></svg>
const IconPieChart = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83" /><path d="M22 12A10 10 0 0 0 12 2v10z" /></svg>
const IconZap = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
const IconLayoutDashboard = () => <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
const IconBarChart = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="20" x2="12" y2="10" /><line x1="18" y1="20" x2="18" y2="4" /><line x1="6" y1="20" x2="6" y2="16" /><line x1="2" y1="20" x2="22" y2="20" /></svg>
const IconBuilding2 = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /></svg>
const IconCalendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
const IconSiren = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 12a5 5 0 0 1 5-5v0a5 5 0 0 1 5 5v6H7v-6z" /><path d="M5 20a7 7 0 0 1 14 0" /><line x1="12" y1="2" x2="12" y2="4" /></svg>
const IconMaximize = () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>
const IconX = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>

/* ═══════════════════════════════════════
   TICK STYLES - Anti-fatiga
   ═══════════════════════════════════════ */
const TICK_STYLE = { 
  color: COLORS.textSecondary, 
  font: { size: 12, weight: 600 } 
}
const LEGEND_STYLE = { 
  color: COLORS.textMain, 
  font: { size: 12, weight: 700 } 
}
const DATALABEL_STYLE = { 
  color: COLORS.textMain, 
  font: { weight: 'bold' as const, size: 11 } 
}

// ─── BASE OPTIONS ─────────────────────────────────────────────────────────────
const base = { 
  responsive: true, 
  maintainAspectRatio: false, 
  plugins: { 
    legend: { display: false }, 
    datalabels: { display: false } 
  } 
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
function ChartModal({ title, icon, onClose, children }: any) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" 
      style={{ 
        backgroundColor: 'rgba(45, 55, 72, 0.4)', 
        backdropFilter: 'blur(6px)' 
      }}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl flex flex-col" 
        style={{ height: '85vh', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)' }}>
        <div className="flex justify-between items-center px-6 py-4 border-b flex-shrink-0"
          style={{ borderColor: COLORS.borderSoft }}>
          <h3 className="text-lg font-bold flex items-center gap-2" style={{ color: COLORS.textMain }}>
            <span className="p-1.5 rounded-lg" style={{ background: COLORS.primaryLight, color: COLORS.primaryDark }}>
              {icon}
            </span>
            {title}
          </h3>
          <button 
            onClick={onClose} 
            className="p-2 rounded-lg transition-colors"
            style={{ color: COLORS.textSecondary }}
            onMouseEnter={(e) => e.currentTarget.style.background = COLORS.bgSidebar}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <IconX />
          </button>
        </div>
        <div className="flex-1 p-6 relative min-h-0">
          {children}
        </div>
      </div>
    </div>
  )
}

// ─── CHART CARD ───────────────────────────────────────────────────────────────
function ChartCard({ title, icon, iconColor, height, badge, children, modalContent }: any) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className={`bg-white rounded-xl p-3 shadow-sm flex flex-col ${height}`}
        style={{ 
          border: `1px solid ${COLORS.borderSoft}`,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)'
        }}>
        <div className="flex justify-between items-center mb-2 flex-shrink-0">
          <h3 className="text-[14px] font-bold flex items-center gap-2" style={{ color: COLORS.textMain }}>
            <span style={{ color: iconColor ?? COLORS.primary }}>{icon}</span>
            {title}
          </h3>
          <div className="flex items-center gap-2">
            {badge}
            <ExpandButton
              onClick={() => setOpen(true)}
              title="Ver en pantalla completa"
              className="p-1.5 rounded-lg transition-colors"
              style={{ color: COLORS.textMuted }}
              onMouseEnter={(e: any) => e.currentTarget.style.background = COLORS.bgSidebar}
              onMouseLeave={(e: any) => e.currentTarget.style.background = 'transparent'}
              icon={<IconMaximize />}
              label=""
            />
          </div>
        </div>
        <div className="flex-1 relative min-h-0">{children}</div>
      </div>
      {open && (
        <ChartModal title={title} icon={icon} iconColor={iconColor} onClose={() => setOpen(false)}>
          {modalContent ?? children}
        </ChartModal>
      )}
    </>
  )
}

// ─── KPI CARD (Anti-fatiga) ───────────────────────────────────────────────────
function KpiCard({ title, value, icon, iconBg, iconColor, badge, badgeColor, sub }: any) {
  return (
    <div className="bg-white rounded-lg shadow-sm" 
      style={{ 
        padding: '12px 16px',
        border: `1px solid ${COLORS.borderSoft}`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}>
      <div className="flex justify-between items-center gap-3">
        <div style={{minWidth:0, flex:1}}>
          <p className="font-bold uppercase" 
            style={{
              fontSize: 10, 
              letterSpacing: '0.06em', 
              lineHeight: 1.3, 
              marginBottom: 4,
              color: COLORS.textMuted
            }}>
            {title}
          </p>
          <h3 className="font-bold" 
            style={{
              fontSize: 'clamp(22px, 2.4vw, 30px)', 
              lineHeight: 1, 
              marginTop: 2,
              color: COLORS.textMain
            }}>
            {value}
          </h3>
          <div className="flex items-center gap-2 flex-wrap" style={{marginTop: 6}}>
            <span className="px-2 py-0.5 rounded font-bold flex items-center gap-1" 
              style={{
                fontSize: 11,
                background: badgeColor?.bg || COLORS.primaryLight,
                color: badgeColor?.text || COLORS.primaryDark
              }}>
              {badge.startsWith('+') && <IconTrendingUp />}{badge}
            </span>
            <span className="font-semibold" 
              style={{fontSize: 11, color: COLORS.textMuted}}>
              {sub}
            </span>
          </div>
        </div>
        <div className="rounded-lg flex-shrink-0" 
          style={{
            padding: 10,
            background: iconBg || COLORS.primaryLight,
            color: iconColor || COLORS.primary
          }}>
          {icon}
        </div>
      </div>
    </div>
  )
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function Soie({ onClose }: { onClose?: () => void }) {
  const [page, setPage] = useState<'main' | 'comparison'>('main')
  const [year, setYear] = useState<'2025' | '2024'>('2025')
  const [month, setMonth] = useState<'all' | string>('all')
  const d = DATA[year]
  const pct = '+12%'

  return (
    <div className="w-full min-h-screen font-sans" style={{ background: COLORS.bgMain }}>
      <style>{`
        /* Anti-fatiga: Override de colores de texto */
        .text-slate-800, .text-slate-700, .text-slate-600,
        .text-slate-500, .text-slate-400, .text-slate-300,
        .text-black {
          color: ${COLORS.textMain} !important;
        }
        
        /* Scrollbar suave */
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${COLORS.borderLight}; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: ${COLORS.secondary}; }
      `}</style>

      {/* TOOLBAR */}
      <div className="px-4 py-2 flex flex-wrap justify-between items-center gap-2 border-b"
        style={{ 
          background: COLORS.bgCard, 
          borderColor: COLORS.borderLight,
          boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
        }}>
        <div className="flex items-center gap-2">
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg font-bold text-sm transition-colors flex items-center gap-2"
              style={{ 
                background: COLORS.bgSidebar, 
                color: COLORS.textMain,
                border: `1px solid ${COLORS.borderLight}`
              }}
              title="Volver"
            >
              ← Volver
            </button>
          )}
          <div className="p-1.5 rounded-lg" style={{ background: COLORS.primaryLight, color: COLORS.primary }}>
            <IconActivity />
          </div>
          <span className="font-bold text-sm tracking-wide" style={{ color: COLORS.textMain }}>SOIE</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <select 
            value={year} 
            onChange={(e) => setYear(e.target.value as any)}
            className="px-3 py-1.5 rounded-lg font-bold text-sm cursor-pointer outline-none transition-colors"
            style={{ 
              background: COLORS.bgSidebar, 
              color: COLORS.textMain,
              border: `1px solid ${COLORS.borderLight}`
            }}>
            <option value="2025">2025</option>
            <option value="2024">2024</option>
          </select>

          <select 
            value={month} 
            onChange={(e) => setMonth(e.target.value as any)}
            className="px-3 py-1.5 rounded-lg font-bold text-sm cursor-pointer outline-none"
            style={{ 
              background: COLORS.bgSidebar, 
              color: COLORS.textMain,
              border: `1px solid ${COLORS.borderLight}`
            }}>
            <option value="all">Todos</option>
            {months.map((m, i) => <option key={m} value={String(i)}>{m}</option>)}
          </select>
          <button 
            onClick={() => setPage('main')}
            className="px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all"
            style={page === 'main' 
              ? { background: COLORS.primary, color: '#fff' } 
              : { background: 'transparent', color: COLORS.textSecondary }
            }
            onMouseEnter={(e) => {
              if (page !== 'main') e.currentTarget.style.background = COLORS.bgSidebar;
            }}
            onMouseLeave={(e) => {
              if (page !== 'main') e.currentTarget.style.background = 'transparent';
            }}>
            <IconLayoutDashboard /> Tablero General
          </button>
          <button 
            onClick={() => setPage('comparison')}
            className="px-3 py-1.5 rounded-lg text-sm font-bold flex items-center gap-1.5 transition-all"
            style={page === 'comparison' 
              ? { background: COLORS.primary, color: '#fff' } 
              : { background: 'transparent', color: COLORS.textSecondary }
            }
            onMouseEnter={(e) => {
              if (page !== 'comparison') e.currentTarget.style.background = COLORS.bgSidebar;
            }}
            onMouseLeave={(e) => {
              if (page !== 'comparison') e.currentTarget.style.background = 'transparent';
            }}>
            <IconBarChart2 /> Comparativas
          </button>
          <HeaderActions pbiUrl={PBI_URL} />
        </div>
      </div>

      <div className="p-4 w-full max-w-[1400px] mx-auto">
        {page === 'main'
          ? <MainDashboard year={year} d={d} pct={pct} month={month} onGoComparison={() => setPage('comparison')} />
          : <ComparisonDashboard year={year} d={d} prev={DATA['2024']} month={month} />}
      </div>
    </div>
  )
}

// ─── MAIN DASHBOARD ───────────────────────────────────────────────────────────
function MainDashboard({ year, d, pct, month, onGoComparison }: any) {
  const mIndex = month === 'all' ? null : parseInt(month, 10)

  const monthlyLabels = mIndex === null ? months : [months[mIndex]]
  const monthlyValues = mIndex === null ? d.monthlyTotal : [d.monthlyTotal[mIndex]]

  const monthlyData = {
    labels: monthlyLabels,
    datasets: [{ 
      label: `Solicitudes ${year}`, 
      data: monthlyValues, 
      backgroundColor: COLORS.primary, 
      borderRadius: 6,
      borderSkipped: false
    }],
  }
  const monthlyOpts = {
    ...base,
    plugins: { 
      ...base.plugins, 
      datalabels: { 
        display: true, 
        color: COLORS.textMain, 
        anchor: 'end' as const, 
        align: 'top' as const, 
        offset: 4, 
        font: { weight: 700 as const, size: 11 }, 
        formatter: Math.round 
      } 
    },
    scales: { 
      y: { 
        beginAtZero: true, 
        grace: '15%', 
        grid: { color: COLORS.borderSoft }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      }, 
      x: { 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      } 
    },
  }

  const instData = { 
    labels: d.instLabels, 
    datasets: [{ 
      data: d.instValues, 
      backgroundColor: COLORS.chartPalette.slice(0, d.instLabels.length), 
      borderWidth: 0,
      hoverOffset: 8
    }] 
  }
  const instOpts = {
    responsive: true, 
    maintainAspectRatio: false, 
    cutout: '60%',
    plugins: {
      legend: { 
        position: 'right' as const, 
        labels: { 
          boxWidth: 12, 
          padding: 15,
          ...LEGEND_STYLE 
        } 
      },
      datalabels: { 
        display: true, 
        color: '#fff', 
        font: { weight: 'bold' as const, size: 11 }, 
        formatter: (v: number) => { 
          const t = d.instValues.reduce((a: number, b: number) => a + b, 0); 
          return v > 1000 ? Math.round((v / t) * 100) + '%' : '' 
        } 
      },
    },
  }

  const slaLabels = mIndex === null ? months : [months[mIndex]]
  const slaValues = mIndex === null ? d.sla : [d.sla[mIndex]]

  const slaData = {
    labels: slaLabels,
    datasets: [{ 
      label: 'SLA', 
      data: slaValues, 
      borderColor: COLORS.success, 
      backgroundColor: 'rgba(90, 158, 122, 0.08)', 
      borderWidth: 2.5, 
      tension: 0.4, 
      fill: true, 
      pointBackgroundColor: '#fff', 
      pointBorderColor: COLORS.success, 
      pointBorderWidth: 2,
      pointRadius: 4,
      pointHoverRadius: 6
    }],
  }
  const slaOpts = {
    ...base,
    plugins: { 
      ...base.plugins, 
      datalabels: { 
        display: true, 
        align: 'top' as const, 
        color: COLORS.success, 
        font: { weight: 700 as const, size: 10 }, 
        formatter: (v: number) => v < 100 ? v : '' 
      } 
    },
    scales: { 
      y: { 
        min: 98.5, 
        max: 100.2, 
        grid: { color: COLORS.borderSoft }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      }, 
      x: { 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      } 
    },
  }

  const urgData = { 
    labels: d.urgentLabels, 
    datasets: [{ 
      data: d.urgentValues, 
      backgroundColor: COLORS.urgentPalette, 
      borderWidth: 0,
      hoverOffset: 6
    }] 
  }
  const urgOpts = {
    responsive: true, 
    maintainAspectRatio: false, 
    cutout: '60%',
    plugins: {
      legend: { 
        position: 'bottom' as const, 
        labels: { 
          usePointStyle: true, 
          padding: 12, 
          ...LEGEND_STYLE 
        } 
      },
      datalabels: { 
        display: true, 
        color: '#fff', 
        font: { weight: 'bold' as const, size: 12 }, 
        formatter: (v: number) => v > 10 ? v : '' 
      },
    },
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-3 gap-2"
        style={{ borderColor: COLORS.borderLight }}>
        <div>
          <h2 className="text-xl font-bold" style={{ color: COLORS.textMain }}>Resumen Operativo</h2>
          <p className="text-[13px] font-semibold mt-1" style={{ color: COLORS.textMuted }}>
            Monitoreo de Solicitudes y Efectividad
          </p>
        </div>
        <span className="text-[13px] font-bold px-3 py-1.5 rounded-lg border"
          style={{ 
            color: COLORS.textMain, 
            background: COLORS.bgCard,
            borderColor: COLORS.borderLight,
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
          }}>
          {mIndex === null ? 'Enero - Diciembre' : months[mIndex]}
        </span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard 
          title="Total Solicitudes" 
          value={d.totalSolicitudes.toLocaleString()} 
          icon={<IconLayers />} 
          iconBg={COLORS.primaryLight} 
          iconColor={COLORS.primary} 
          badge={pct} 
          badgeColor={{ bg: COLORS.accentLight, text: COLORS.success }} 
          sub={`vs año anterior (${d.totalPrevious.toLocaleString()})`} 
        />
        <KpiCard 
          title="Efectividad SLA" 
          value={`${d.slaAvg}%`} 
          icon={<IconCheckCircle />} 
          iconBg={COLORS.accentLight} 
          iconColor={COLORS.success} 
          badge="Meta: 99.0%" 
          badgeColor={{ bg: COLORS.accentLight, text: COLORS.success }} 
          sub="Cumplimiento OK" 
        />
        <KpiCard 
          title="Urgentes" 
          value={d.urgentTotal.toLocaleString()} 
          icon={<IconAlertCircle />} 
          iconBg={COLORS.dangerLight} 
          iconColor={COLORS.danger} 
          badge="Prioridad Alta" 
          badgeColor={{ bg: COLORS.dangerLight, text: COLORS.danger }} 
          sub="Incremento vs año anterior" 
        />
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ChartCard 
            title={`Volumen Mensual ${year}`} 
            icon={<IconBarChart2 />} 
            iconColor={COLORS.primary} 
            height="h-[260px]"
            modalContent={<Bar data={monthlyData} options={monthlyOpts} />}>
            <Bar data={monthlyData} options={monthlyOpts} />
          </ChartCard>
        </div>
        <div className="lg:col-span-1">
          <ChartCard 
            title={`Distribución por Institución (${year})`} 
            icon={<IconPieChart />} 
            iconColor={COLORS.secondary} 
            height="h-[260px]"
            modalContent={<Doughnut data={instData} options={instOpts} />}>
            <Doughnut data={instData} options={instOpts} />
          </ChartCard>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <ChartCard 
            title="Evolución Efectividad SLA" 
            icon={<IconActivity />} 
            iconColor={COLORS.success} 
            height="h-[240px]"
            badge={
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                style={{ 
                  color: COLORS.success, 
                  background: COLORS.accentLight 
                }}>
                Objetivo: 99%
              </span>
            }
            modalContent={<Line data={slaData} options={slaOpts} />}>
            <Line data={slaData} options={slaOpts} />
          </ChartCard>
        </div>
        <div className="lg:col-span-1">
          <ChartCard 
            title="Resumen Urgentes" 
            icon={<IconZap />} 
            iconColor={COLORS.warning} 
            height="h-[240px]"
            badge={
              <button 
                onClick={onGoComparison} 
                className="text-[11px] font-bold transition-colors"
                style={{ color: COLORS.primary }}
                onMouseEnter={(e) => e.currentTarget.style.color = COLORS.primaryDark}
                onMouseLeave={(e) => e.currentTarget.style.color = COLORS.primary}>
                Ver detalle →
              </button>
            }
            modalContent={<Doughnut data={urgData} options={urgOpts} />}>
            <Doughnut data={urgData} options={urgOpts} />
          </ChartCard>
        </div>
      </div>
    </div>
  )
}

// ─── COMPARISON DASHBOARD ─────────────────────────────────────────────────────
function ComparisonDashboard({ year, d, prev, month }: any) {
  const mIndex = month === 'all' ? null : parseInt(month, 10)

  const totalData = {
    labels: ['Total Solicitudes'],
    datasets: [
      { 
        label: '2024', 
        data: [prev.totalSolicitudes], 
        backgroundColor: COLORS.secondary, 
        borderRadius: 6, 
        barPercentage: 0.7, 
        categoryPercentage: 0.5 
      },
      { 
        label: year, 
        data: [d.totalSolicitudes], 
        backgroundColor: COLORS.primary, 
        borderRadius: 6, 
        barPercentage: 0.7, 
        categoryPercentage: 0.5 
      },
    ],
  }
  const totalOpts = {
    ...base,
    plugins: { 
      legend: { 
        display: true, 
        position: 'top' as const, 
        labels: LEGEND_STYLE 
      }, 
      datalabels: { 
        display: true, 
        color: COLORS.textMain, 
        anchor: 'end' as const, 
        align: 'top' as const, 
        font: { weight: 700 as const, size: 13 }, 
        formatter: (v: number) => v.toLocaleString() 
      } 
    },
    scales: { 
      y: { 
        beginAtZero: true, 
        grace: '20%', 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      }, 
      x: { 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      } 
    },
  }

  const instCompData = {
    labels: d.instLabels,
    datasets: [
      { 
        label: '2024', 
        data: prev.instValues, 
        backgroundColor: COLORS.secondary, 
        borderRadius: 4, 
        barPercentage: 0.8 
      },
      { 
        label: year, 
        data: d.instValues, 
        backgroundColor: COLORS.primary, 
        borderRadius: 4, 
        barPercentage: 0.8 
      },
    ],
  }
  const instCompOpts = {
    ...base,
    plugins: { 
      legend: { 
        display: true, 
        position: 'top' as const, 
        labels: LEGEND_STYLE 
      }, 
      datalabels: { 
        display: true, 
        anchor: 'end' as const, 
        align: 'top' as const, 
        ...DATALABEL_STYLE, 
        formatter: (v: number) => v > 500 ? (v / 1000).toFixed(1) + 'k' : '' 
      } 
    },
    scales: { 
      x: { 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      }, 
      y: { 
        beginAtZero: true, 
        grace: '15%', 
        grid: { color: COLORS.borderSoft }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      } 
    },
  }

  const monthCompLabels = mIndex === null ? months : [months[mIndex]]
  const prevMonthValues = mIndex === null ? prev.monthlyTotal : [prev.monthlyTotal[mIndex]]
  const currMonthValues = mIndex === null ? d.monthlyTotal : [d.monthlyTotal[mIndex]]

  const monthCompData = {
    labels: monthCompLabels,
    datasets: [
      { 
        label: '2024', 
        data: prevMonthValues, 
        borderColor: COLORS.warning, 
        backgroundColor: 'transparent', 
        borderWidth: 2, 
        borderDash: [5, 5], 
        pointRadius: 3, 
        pointBackgroundColor: '#fff', 
        pointBorderColor: COLORS.warning, 
        tension: 0.4 
      },
      { 
        label: year, 
        data: currMonthValues, 
        borderColor: COLORS.primary, 
        backgroundColor: 'rgba(91, 141, 190, 0.08)', 
        fill: true, 
        borderWidth: 2.5, 
        tension: 0.4, 
        pointRadius: 4, 
        pointBackgroundColor: '#fff', 
        pointBorderWidth: 2,
        pointBorderColor: COLORS.primary
      },
    ],
  }
  const monthCompOpts = {
    ...base,
    plugins: { 
      legend: { 
        display: true, 
        position: 'top' as const, 
        labels: LEGEND_STYLE 
      }, 
      datalabels: { 
        display: true, 
        align: 'top' as const, 
        offset: 3, 
        backgroundColor: 'rgba(255,255,255,0.9)', 
        borderRadius: 4, 
        color: (ctx: any) => ctx.dataset.borderColor, 
        font: { weight: 700 as const, size: 10 }, 
        formatter: (v: number, ctx: any) => ctx.datasetIndex === 1 ? v : '' 
      } 
    },
    scales: { 
      y: { 
        beginAtZero: false, 
        grace: '15%', 
        grid: { color: COLORS.borderSoft }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      }, 
      x: { 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      } 
    },
  }

  const urgLabels = mIndex === null ? months : [months[mIndex]]
  const prevUrgValues = mIndex === null ? prev.urgentMonthly : [prev.urgentMonthly[mIndex]]
  const currUrgValues = mIndex === null ? d.urgentMonthly : [d.urgentMonthly[mIndex]]

  const urgMonthData = {
    labels: urgLabels,
    datasets: [
      { 
        label: '2024', 
        data: prevUrgValues, 
        backgroundColor: COLORS.warning, 
        borderRadius: 4, 
        barPercentage: 0.8 
      },
      { 
        label: year, 
        data: currUrgValues, 
        backgroundColor: COLORS.primary, 
        borderRadius: 4, 
        barPercentage: 0.8 
      },
    ],
  }
  const urgMonthOpts = {
    ...base,
    plugins: { 
      legend: { 
        display: true, 
        position: 'top' as const, 
        labels: LEGEND_STYLE 
      }, 
      datalabels: { 
        display: true, 
        anchor: 'end' as const, 
        align: 'top' as const, 
        ...DATALABEL_STYLE, 
        formatter: (v: number) => v > 0 ? v : '' 
      } 
    },
    scales: { 
      y: { 
        beginAtZero: true, 
        grace: '15%', 
        grid: { color: COLORS.borderSoft }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      }, 
      x: { 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      } 
    },
  }

  const urgInstData = {
    labels: ['PN', 'DNI', 'DNCD', 'MP'],
    datasets: [
      { 
        label: '2024', 
        data: prev.urgentInstValues, 
        backgroundColor: COLORS.secondary, 
        borderRadius: 4, 
        barPercentage: 0.7 
      },
      { 
        label: year, 
        data: d.urgentInstValues, 
        backgroundColor: COLORS.danger, 
        borderRadius: 4, 
        barPercentage: 0.7 
      },
    ],
  }
  const urgInstOpts = {
    indexAxis: 'y' as const, 
    responsive: true, 
    maintainAspectRatio: false,
    plugins: { 
      legend: { 
        display: true, 
        position: 'top' as const, 
        labels: LEGEND_STYLE 
      }, 
      datalabels: { 
        display: true, 
        anchor: 'end' as const, 
        align: 'end' as const, 
        ...DATALABEL_STYLE, 
        formatter: (v: number) => v > 0 ? v : '' 
      } 
    },
    scales: { 
      x: { 
        beginAtZero: true, 
        grace: '15%', 
        grid: { color: COLORS.borderSoft }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      }, 
      y: { 
        grid: { display: false }, 
        border: { display: false }, 
        ticks: TICK_STYLE 
      } 
    },
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b pb-3 gap-2"
        style={{ borderColor: COLORS.borderLight }}>
        <div>
          <h2 className="text-xl font-bold" style={{ color: COLORS.textMain }}>Análisis Comparativo</h2>
          <p className="text-[13px] font-semibold mt-1" style={{ color: COLORS.textMuted }}>
            Comparativa 2024 vs {year} y Servicios Urgentes
          </p>
        </div>
        <span className="text-[13px] font-bold px-3 py-1.5 rounded-lg border"
          style={{ 
            color: COLORS.textMain, 
            background: COLORS.bgCard,
            borderColor: COLORS.borderLight,
            boxShadow: '0 1px 2px rgba(0,0,0,0.04)'
          }}>
          {mIndex === null ? 'Año Completo' : months[mIndex]}
        </span>
      </div>

      {/* Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard 
          title="Total Solicitudes: 2024 vs 2025" 
          icon={<IconBarChart />} 
          iconColor={COLORS.primary} 
          height="h-[280px]"
          modalContent={<Bar data={totalData} options={totalOpts} />}>
          <Bar data={totalData} options={totalOpts} />
        </ChartCard>
        <ChartCard 
          title="Distribución por Institución" 
          icon={<IconBuilding2 />} 
          iconColor={COLORS.success} 
          height="h-[280px]"
          modalContent={<Bar data={instCompData} options={instCompOpts} />}>
          <Bar data={instCompData} options={instCompOpts} />
        </ChartCard>
      </div>

      {/* Row 2 */}
      <ChartCard 
        title="Tendencia de Volumen Mensual" 
        icon={<IconCalendar />} 
        iconColor={COLORS.primary} 
        height="h-[280px]"
        modalContent={<Line data={monthCompData} options={monthCompOpts} />}>
        <Line data={monthCompData} options={monthCompOpts} />
      </ChartCard>

      {/* Urgentes */}
      <div className="pt-2 border-b pb-2" style={{ borderColor: COLORS.borderLight }}>
        <h3 className="text-base font-bold" style={{ color: COLORS.textMain }}>Servicios Urgentes</h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard 
          title="Servicios Urgentes Mensuales" 
          icon={<IconBarChart2 />} 
          iconColor={COLORS.warning} 
          height="h-[280px]"
          modalContent={<Bar data={urgMonthData} options={urgMonthOpts} />}>
          <Bar data={urgMonthData} options={urgMonthOpts} />
        </ChartCard>

        <UrgInstCard year={year} urgInstData={urgInstData} urgInstOpts={urgInstOpts} />
      </div>
    </div>
  )
}

// Card especial para urgentes por institución
function UrgInstCard({ year, urgInstData, urgInstOpts }: any) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="bg-white rounded-xl p-3 shadow-sm h-[280px] flex flex-col"
        style={{ 
          border: `1px solid ${COLORS.borderSoft}`,
          borderLeft: `3px solid ${COLORS.danger}`,
          boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
        }}>
        <div className="flex justify-between items-center mb-2 flex-shrink-0">
          <h3 className="text-[14px] font-bold flex items-center gap-2" style={{ color: COLORS.textMain }}>
            <span className="p-1.5 rounded-lg" style={{ background: COLORS.dangerLight, color: COLORS.danger }}>
              <IconSiren />
            </span>
            Urgentes por Institución ({year})
          </h3>
          <ExpandButton
            onClick={() => setOpen(true)}
            title="Ver en pantalla completa"
            className="p-1.5 rounded-lg transition-colors"
            style={{ color: COLORS.textMuted }}
            onMouseEnter={(e: any) => e.currentTarget.style.background = COLORS.bgSidebar}
            onMouseLeave={(e: any) => e.currentTarget.style.background = 'transparent'}
            icon={<IconMaximize />}
            label=""
          />
        </div>
        <div className="flex-1 relative min-h-0">
          <Bar data={urgInstData} options={urgInstOpts} />
        </div>
      </div>
      {open && (
        <ChartModal 
          title={`Urgentes por Institución (${year})`} 
          icon={<IconSiren />} 
          iconColor="text-red-600" 
          onClose={() => setOpen(false)}>
          <Bar data={urgInstData} options={urgInstOpts} />
        </ChartModal>
      )}
    </>
  )
}