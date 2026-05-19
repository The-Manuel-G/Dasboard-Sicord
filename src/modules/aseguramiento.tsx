// @ts-nocheck
"use client";
import { useEffect, useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LabelList, Cell
} from 'recharts';
import ExpandButton from '../components/ExpandButton2';
import HeaderActions from '../components/HeaderActions';
import {
  AlertTriangle, DollarSign, Activity, Target, ShieldCheck,
  Info, X, Table as TableIcon, LayoutDashboard, Database
} from 'lucide-react';

/* ═══════════════════════════════════════
   DATA (SICORP - Aseguramiento de Ingresos)
   ═══════════════════════════════════════ */
const dataMetricas = [
  { periodo: 'Feb 2025', valor: 1.11, label: '1.11%' },
  { periodo: 'Ene 2026', valor: 1.04, label: '1.04%' },
  { periodo: 'Feb 2026', valor: 0.31, isCurrent: true, label: '0.31%*' },
];

const dataProcedimientos = [
  { tipo: 'Plan 2026', valor: 450 },
  { tipo: 'Plan YTD',  valor: 75  },
  { tipo: 'Result. YTD', valor: 72, isCurrent: true },
];

const metricasRojo = [
  { 
    codigo: 'Pp7', 
    titulo: 'Antigüedad Media de Rechazos Tasación', 
    texto: 'Incremento por avería energética el 23 de febrero. Alto volumen de llamadas.',
    impacto: 'ALTO'
  },
  { 
    codigo: 'T7',  
    titulo: 'Variación de Montos Tasados (Fija)',  
    texto: 'Afectada por procesamiento de facturación Cloud los días 3 de cada mes.',
    impacto: 'MEDIO'
  },
];

const dataImpacto = [
  { item: 'Cuantificación de Brecha', rd2025: 272020, rd2026: 4315  },
  { item: 'Fuga de Ingresos',         rd2025: 5100,   rd2026: 646   },
  { item: 'Prevención de Fuga',       rd2025: 15300,  rd2026: 5365  },
  { item: 'Recuperación de Ingresos', rd2025: 0,      rd2026: 0     },
  { item: 'Afectación de Clientes',   rd2025: 0,      rd2026: 0     },
];

const dataControles = [
  { name: '1. Prepago',          segmento:'Móvil',  ingresos: -2.58,  controles: 73,  ene25: 36.99, ene26: 38.36, varEjecucion: 1.37  },
  { name: '2. Datos Fijo',       segmento:'Fijo',   ingresos:  0.14,  controles: 52,  ene25: 52.00, ene26: 54.00, varEjecucion: 2.00  },
  { name: '3. Datos Móvil',      segmento:'Móvil',  ingresos:  6.03,  controles: 83,  ene25: 40.96, ene26: 45.78, varEjecucion: 4.82  },
  { name: '4. Pospago Móvil',    segmento:'Móvil',  ingresos:  4.07,  controles: 102, ene25: 48.04, ene26: 49.02, varEjecucion: 0.98  },
  { name: '5. Claro TV',         segmento:'TV',     ingresos:  1.41,  controles: 165, ene25: 44.85, ene26: 56.36, varEjecucion: 11.51 },
  { name: '6. Pospago Fijo',     segmento:'Fijo',   ingresos: -0.84,  controles: 62,  ene25: 59.68, ene26: 59.68, varEjecucion: 0.00  },
  { name: '7. Venta Equipos Móvil', segmento:'Móvil', ingresos: -23.01, controles: 15,  ene25: 60.00, ene26: 66.67, varEjecucion: 6.67  },
  { name: '8. Otros / Call Center', segmento:'Otros', ingresos: -42.60, controles: 5,   ene25: 100.00, ene26: 100.00, varEjecucion: 0.00 },
  { name: '9. Interconexión',    segmento:'Otros',  ingresos:  11.71, controles: 49,  ene25: 30.61, ene26: 32.65, varEjecucion: 2.04  },
  { name: '10. Roaming',         segmento:'Móvil',  ingresos:  8.89,  controles: 21,  ene25: 85.71, ene26: 90.48, varEjecucion: 4.77  },
  { name: '11. Venta Equipos Fijo', segmento:'Fijo',  ingresos: -38.85, controles: 10,  ene25: 90.00, ene26: 90.00, varEjecucion: 0.00  },
  { name: '12. Conexión',        segmento:'Fijo',   ingresos: -48.95, controles: 0,   ene25: 0,     ene26: 0,     varEjecucion: 0     },
];

/* ═══════════════════════════════════════
   UTILIDADES
   ═══════════════════════════════════════ */
const fmt = (v: number) =>
  v === 0 ? '—' : new Intl.NumberFormat('es-DO',{ style:'currency', currency:'DOP', maximumFractionDigits:0 }).format(v);

const getIngresosColor = (v: number) => {
  if (v >= 0)   return { bg: '#f0f9ff', text: '#0284c7', border: '#bae6fd' };
  return { bg: '#fef2f2', text: '#dc2626', border: '#fecaca' }; 
};

type Tab = 'resumen' | 'controles';

/* ═══════════════════════════════════════
   MODAL PANTALLA COMPLETA
   ═══════════════════════════════════════ */
function ChartModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="modal-close-btn" onClick={onClose}><X size={24}/></button>
        </div>
        <div className="modal-content-area">{children}</div>
      </div>
    </div>
  );
}

const PBI_URL = "https://ntppbirpt0001/Reports/powerbi/Proteccion_Integral/Tableros_Produccion/Aseguramiento_de_Ingresos/Revisi%C3%B3n%20de%20Operaciones%20AI";

/* ═══════════════════════════════════════
   DASHBOARD PRINCIPAL
   ═══════════════════════════════════════ */
export default function Dashboard({ onClose }: { onClose?: () => void }) {
  const [tab, setTab] = useState<Tab>('resumen');
  const [modalChart, setModalChart] = useState<string|null>(null);
  const [notasAbiertas, setNotasAbiertas] = useState(false);
  // filtros adicionales solicitados
  const [selectedMonth, setSelectedMonth] = useState<string>('All'); // 'All' o 'Ene'
  const [selectedYears, setSelectedYears] = useState<string[]>([]); // puede estar vacío por diseño

  /* ── GRÁFICAS ADAPTADAS ── */
  const ChartMetricas = () => (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={dataMetricas} margin={{ top: 30, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="periodo" axisLine={{ stroke: '#cbd5e1', strokeWidth: 1 }} tickLine={false} tick={{ fill: '#475569', fontSize: 13, fontWeight: 700 }} dy={10} />
        <YAxis hide={true} />
        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ fontWeight: 800, color: '#0f172a', fontSize: 14, borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
        <Bar dataKey="valor" radius={[6, 6, 0, 0]} maxBarSize={55}>
          {dataMetricas.map((e, i) => <Cell key={i} fill={e.isCurrent ? '#4f46e5' : '#94a3b8'} />)}
          <LabelList dataKey="label" position="top" style={{ fill: '#0f172a', fontWeight: 800, fontSize: 14 }} dy={-4} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  const ChartProcedimientos = () => (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={dataProcedimientos} margin={{ top: 30, right: 10, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
        <XAxis dataKey="tipo" axisLine={{ stroke: '#cbd5e1', strokeWidth: 1 }} tickLine={false} tick={{ fill: '#475569', fontSize: 13, fontWeight: 700 }} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#475569', fontSize: 13, fontWeight: 700 }} />
        <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ fontWeight: 800, color: '#0f172a', fontSize: 14, borderRadius: '8px', border: '1px solid #cbd5e1', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
        <Bar dataKey="valor" radius={[6, 6, 0, 0]} maxBarSize={55}>
          {dataProcedimientos.map((e, i) => <Cell key={i} fill={e.isCurrent ? '#0ea5e9' : '#94a3b8'} />)}
          <LabelList dataKey="valor" position="top" style={{ fill: '#0f172a', fontWeight: 800, fontSize: 14 }} dy={-4} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );

  return (
    <div className="powerapps-viewport">
      <style>{`
        /* VARIABLES DE DISEÑO MODERNO */
        :root {
          --bg-outer: #f8fafc;       
          --bg-app: #ffffff;         
          --border-main: #cbd5e1;    
          --text-main: #0f172a;      
          --text-sub: #475569;       
          --brand-indigo: #4f46e5;   
          --brand-cyan: #0ea5e9;     
        }

        * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; }

        /* CONTENEDOR RAIZ ADAPTADO PARA POWER APPS */
        .powerapps-viewport {
          position: absolute; inset: 0; width: 100%; height: 100%;
          background: var(--bg-outer); display: flex;
          overflow: hidden;
        }

        /* CONTENEDOR PRINCIPAL: ALTO FLUIDO */
        .app-container {
          width: 100%; height: 100%;
          background: var(--bg-app); display: flex; flex-direction: column;
          overflow: hidden;
        }

        /* MEDIA QUERY PARA MÓVILES MUY PEQUEÑOS (Quita bordes exteriores) */
        @media (max-width: 768px) {
          .powerapps-viewport { padding: 0; }
          .app-container { border-radius: 0; border: none; }
        }

        /* CABECERA (HEADER) ADAPTABLE */
        .header {
          padding: 6px 10px; border-bottom: 1px solid var(--border-main);
          display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center;
          background: #ffffff; flex-shrink: 0; gap: 6px;
        }
        .header-title { font-size: 16px; font-weight: 900; color: var(--text-main); display: flex; align-items: center; gap: 6px; }
        
        .nav-tabs { display: flex; gap: 4px; background: #f1f5f9; padding: 2px; border-radius: 6px; border: 1px solid var(--border-main); flex-wrap: wrap; }
        .tab-btn {
          padding: 5px 10px; border-radius: 5px; font-weight: 700; font-size: 12px;
          border: none; cursor: pointer; background: transparent; color: var(--text-sub);
          display: flex; align-items: center; gap: 4px; transition: all 0.2s ease;
        }
        .tab-btn:hover { color: var(--text-main); }
        .tab-btn.active { background: #ffffff; color: var(--brand-indigo); box-shadow: 0 2px 4px rgba(0,0,0,0.05); }

        /* ÁREA DINÁMICA: SCROLL INTERNO HABILITADO */
        .main-content {
          flex: 1; min-height: 0;
          display: flex; flex-direction: column; padding: 12px; gap: 12px;
          background: #f8fafc; overflow: hidden;
        }

        @media (min-width: 1024px) {
          .header { padding: 8px 14px; }
          .main-content { padding: 16px; gap: 16px; }
        }

        /* GRID RESPONSIVO: AUTO-COLAPSIBLE A 1 COLUMNA */
        .grid-responsive {
          display: grid;
          grid-template-columns: 1fr 1fr;
          grid-template-rows: 1fr 1fr;
          gap: 12px;
          flex: 1; min-height: 0;
        }
        @media (max-width: 900px) {
          .grid-responsive { grid-template-columns: 1fr; grid-template-rows: auto; }
        }

        /* TARJETAS CON ALTURA MÍNIMA SEGURA */
        .card {
          background: #ffffff; border: 1px solid var(--border-main); border-radius: 10px;
          display: flex; flex-direction: column; overflow: hidden;
          box-shadow: 0 1px 2px rgba(0,0,0,0.04);
          min-height: 0;
        }
        
        .card-chart {
          min-height: 0;
        }
        
        .card-header {
          padding: 10px 12px; border-bottom: 1px solid var(--border-main); background: #ffffff;
          display: flex; justify-content: space-between; align-items: center; flex-shrink: 0;
        }
        .card-title { font-size: 16px; font-weight: 800; color: var(--text-main); display: flex; align-items: center; gap: 8px; }
        .card-body {
          flex: 1; padding: 12px; display: flex; flex-direction: column;
          min-height: 0;
        }

        /* WRAPPER PARA TABLAS RESPONSIVAS */
        .table-wrapper {
          width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch;
        }

        /* TABLAS ADAPTABLES */
        .table-compact { width: 100%; border-collapse: collapse; min-width: 600px; }
        .table-compact th {
          background: #f8fafc; padding: 12px 14px; text-align: left; font-size: 13px;
          font-weight: 800; color: var(--text-sub); border-bottom: 1px solid var(--border-main);
          white-space: nowrap;
        }
        .table-compact td {
          padding: 14px 16px; font-size: 16px; font-weight: 700; color: var(--text-main);
          border-bottom: 1px solid var(--border-main);
        }
        .table-compact tbody tr:hover { background: #f1f5f9; transition: background 0.2s ease; }

        /* ALERTAS INTERNAS */
        .alert-box {
          border-left: 4px solid #ef4444; background: #ffffff; border-radius: 8px;
          padding: 14px; margin-bottom: 12px; 
          border-top: 1px solid var(--border-main);
          border-right: 1px solid var(--border-main); 
          border-bottom: 1px solid var(--border-main);
        }
        .alert-h { font-size: 16px; font-weight: 900; color: #b91c1c; display: flex; justify-content: space-between; margin-bottom: 6px; }
        .alert-p { font-size: 15px; font-weight: 600; color: var(--text-sub); line-height: 1.5; }

        /* FOOTER DE NOTAS */
        .notes-footer {
          background: #ffffff; border: 1px solid var(--border-main); border-radius: 10px;
          padding: 10px 14px; flex-shrink: 0; cursor: pointer; display: flex; flex-direction: column;
        }
        .notes-h { font-size: 15px; font-weight: 800; color: var(--text-sub); display: flex; justify-content: space-between; align-items: center; }
        .notes-content { font-size: 14px; font-weight: 600; color: var(--text-sub); margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--border-main); line-height: 1.5; }

        /* MODAL */
        .modal-backdrop { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.7); z-index: 999; display: flex; align-items: center; justify-content: center; padding: 16px; }
        .modal-container { background: #ffffff; width: 100%; max-width: 1000px; max-height: 90vh; border-radius: 12px; border: 1px solid var(--border-main); display: flex; flex-direction: column; overflow: hidden; }
        .modal-header { padding: 16px 20px; border-bottom: 1px solid var(--border-main); background: #ffffff; display: flex; justify-content: space-between; align-items: center; }
        .modal-title { font-size: 20px; font-weight: 900; color: var(--text-main); }
        .modal-close-btn { background: #f1f5f9; border: none; border-radius: 8px; padding: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--text-main); }
        .modal-content-area { flex: 1; padding: 20px; overflow-y: auto; }
      `}</style>

      <div className="app-container">
        
        {/* HEADER */}
        <header className="header">
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {onClose && (
              <button onClick={onClose} style={{
                display: 'flex', alignItems: 'center', gap: 4,
                padding: '5px 10px', borderRadius: 6, border: '1px solid #e2e8f0',
                background: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 700, color: '#334155'
              }}>← Volver</button>
            )}
            <div className="header-title">
              <ShieldCheck size={20} color="#4f46e5" strokeWidth={2.5} />
              Aseguramiento de Ingresos
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <div className="nav-tabs">
              <button onClick={() => setTab('resumen')} className={`tab-btn ${tab === 'resumen' ? 'active' : ''}`}>
                <LayoutDashboard size={14} /> Resumen
              </button>
              <button onClick={() => setTab('controles')} className={`tab-btn ${tab === 'controles' ? 'active' : ''}`}>
                <Database size={14} /> Controles
              </button>
            </div>
            <HeaderActions pbiUrl={PBI_URL} />
          </div>
        </header>

        {/* MAIN CONTENEDOR FLEXIBLE CON SCROLL INTERNO */}
        <main className="main-content">
          
          {tab === 'resumen' ? (
            <div className="grid-responsive flex-1 w-full h-full">
              
              {/* 1. MÉTRICAS */}
              <div className="card card-chart flex flex-col h-full w-full">
                <div className="card-header">
                  <div className="card-title"><Activity size={18} color="#4f46e5"/> Evolución de Métricas</div>
                  <ExpandButton onClick={() => setModalChart('Evolución de Métricas')} />
                </div>
                <div className="card-body flex-1 min-h-0 flex flex-col">
                  <div className="flex-1 min-h-[200px]">
                    <ChartMetricas />
                  </div>
                </div>
              </div>

              {/* 2. PROCEDIMIENTOS */}
              <div className="card card-chart flex flex-col h-full w-full">
                <div className="card-header">
                  <div className="card-title"><Target size={18} color="#0ea5e9"/> Procedimientos YTD</div>
                  <ExpandButton onClick={() => setModalChart('Procedimientos YTD')} />
                </div>
                <div className="card-body flex-1 min-h-0 flex flex-col">
                  <div className="flex-1 min-h-[200px]">
                    <ChartProcedimientos />
                  </div>
                </div>
              </div>

              {/* 3. ALERTAS ROJAS */}
              <div className="card flex flex-col h-full w-full">
                <div className="card-header">
                  <div className="card-title" style={{ color: '#ef4444' }}><AlertTriangle size={18}/> Métricas Críticas (Atención)</div>
                </div>
                <div className="card-body">
                  {metricasRojo.map((m, i) => (
                    <div key={i} className="alert-box">
                      <div className="alert-h">
                        <span>[{m.codigo}] {m.titulo}</span>
                        <span style={{ fontSize: 12, background: '#fee2e2', padding: '2px 8px', borderRadius: '12px' }}>{m.impacto}</span>
                      </div>
                      <div className="alert-p">{m.texto}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4. IMPACTO FINANCIERO */}
              <div className="card flex flex-col h-full w-full">
                <div className="card-header">
                  <div className="card-title"><DollarSign size={18} color="#d97706"/> Impacto Financiero (DOP)</div>
                </div>
                <div className="card-body" style={{ padding: 0 }}>
                  <div className="table-wrapper">
                    <table className="table-compact">
                      <thead>
                        <tr><th>Concepto Evaluado</th><th style={{textAlign:'right'}}>Acumulado 2025</th><th style={{textAlign:'right', color:'#d97706'}}>YTD 2026</th></tr>
                      </thead>
                      <tbody>
                        {dataImpacto.map((row, i) => (
                          <tr key={i}>
                            <td style={{color: '#475569'}}>{row.item}</td>
                            <td className='text-2xl font-bold text-slate-900 text-right' style={{fontFamily: 'monospace'}}>{fmt(row.rd2025)}</td>
                            <td className='text-2xl font-bold text-amber-600 text-right' style={{fontFamily: 'monospace'}}>{fmt(row.rd2026)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            
            /* VISTA DE TABLA COMPLETA */
            <div className="card" style={{ flex: 1, minHeight: 0 }}>
              <div className="card-header">
                <div className="card-title"><TableIcon size={18}/> Ejecución Detallada de Controles vs Ingresos</div>
              </div>
              <div className="card-body" style={{ padding: 0 }}>
                <div style={{ padding: 12, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <strong style={{ color: '#475569' }}>Filtro Mes:</strong>
                    <select value={selectedMonth} onChange={e=>setSelectedMonth(e.target.value)} style={{ padding: '6px 8px', borderRadius: 6, border: '1px solid #cbd5e1' }}>
                      <option value="All">Todos</option>
                      <option value="Ene">Ene (solo ejemplo disponible)</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <strong style={{ color: '#475569' }}>Filtro Años:</strong>
                    {[ '2025', '2026' ].map(y=> (
                      <label key={y} style={{ display:'flex', alignItems:'center', gap:6 }}>
                        <input type="checkbox" checked={selectedYears.includes(y)} onChange={()=>{
                          setSelectedYears(prev => prev.includes(y) ? prev.filter(x=>x!==y) : [...prev,y]);
                        }} />
                        <span style={{ fontWeight:700 }}>{y}</span>
                      </label>
                    ))}
                    <button onClick={()=>setSelectedYears([])} style={{ marginLeft:8, padding:'6px 10px', borderRadius:6, border:'1px dashed #cbd5e1', background:'transparent' }}>Limpiar</button>
                  </div>
                </div>
                <div className="table-wrapper" style={{ height: '100%' }}>
                  <table className="table-compact">
                    <thead>
                      <tr>
                        <th>Segmento</th>
                        <th style={{textAlign:'center'}}>Var. Ingresos</th>
                        <th style={{textAlign:'center'}}>Total Controles</th>
                        {/* Mostrar columnas por año según filtro; si selectedYears está vacío mostramos todas las columnas disponibles */}
                        { (selectedYears.length === 0 || selectedYears.includes('2025')) && <th style={{textAlign:'center'}}>Ene 25</th> }
                        { (selectedYears.length === 0 || selectedYears.includes('2026')) && <th style={{textAlign:'center'}}>Ene 26</th> }
                        <th style={{textAlign:'center'}}>Var. Ejecución</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dataControles.map((row, i) => {
                        const c = getIngresosColor(row.ingresos);
                        return (
                          <tr key={i}>
                            <td style={{ color: '#0f172a' }}>{row.name} <span style={{fontSize:13, color:'#64748b', marginLeft: 4}}>({row.segmento})</span></td>
                            <td style={{textAlign:'center'}}>
                              <span style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}`, padding: '4px 10px', borderRadius: 6, fontSize: 14 }}>
                                {row.ingresos > 0 ? '+' : ''}{row.ingresos.toFixed(2)}%
                              </span>
                            </td>
                            <td style={{textAlign:'center', fontWeight:800, color:'#0f172a'}}>{row.controles || '—'}</td>
                            { (selectedYears.length === 0 || selectedYears.includes('2025')) && (
                              <td style={{textAlign:'center', color:'#475569'}}>{selectedMonth === 'All' || selectedMonth === 'Ene' ? (row.ene25 > 0 ? `${row.ene25.toFixed(2)}%` : '—') : '—'}</td>
                            ) }
                            { (selectedYears.length === 0 || selectedYears.includes('2026')) && (
                              <td style={{textAlign:'center', color:'#475569'}}>{selectedMonth === 'All' || selectedMonth === 'Ene' ? (row.ene26 > 0 ? `${row.ene26.toFixed(2)}%` : '—') : '—'}</td>
                            ) }
                            <td style={{textAlign:'center', fontWeight:800, color: row.varEjecucion > 0 ? '#10b981' : '#0f172a'}}>
                              {row.varEjecucion > 0 ? `+${row.varEjecucion.toFixed(2)}` : row.varEjecucion.toFixed(2)}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* NOTAS METODOLÓGICAS */}
          <div className="notes-footer" onClick={() => setNotasAbiertas(!notasAbiertas)}>
            <div className="notes-h">
              <span style={{ display:'flex', gap:8, alignItems:'center' }}><Info size={18}/> Notas y Contexto Operativo</span>
              <span style={{ fontSize: 13 }}>{notasAbiertas ? '▲ Ocultar' : '▼ Expandir'}</span>
            </div>
            {notasAbiertas && (
              <div className="notes-content">
                • Cifras de febrero 2026 con estatus preliminar hasta cierre contable. <br/>
                • Cuantificación financiera expresada en Pesos Dominicanos (DOP). <br/>
                • Variación de ingresos calculada contrastando la ejecución real vs presupuestos.
              </div>
            )}
          </div>

        </main>
      </div>

      {/* MODAL PANTALLA COMPLETA */}
      {modalChart && (
        <ChartModal title={modalChart} onClose={() => setModalChart(null)}>
          <div style={{ width: '100%', height: '400px' }}>
            {modalChart.includes('Métricas') ? <ChartMetricas /> : <ChartProcedimientos />}
          </div>
        </ChartModal>
      )}

    </div>
  );
}