import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  X,
  Target,
  MessageSquare,
  Flag,
  Download,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// ======================
// DATOS – Controles (C) y Sub‑indicadores (V)
// ======================

const controlsData = [
  // Prevención de Fraudes
  {
    id: 'c1',
    area: 'Prevención de Fraudes',
    title: 'Control de Pérdidas por Dolo',
    objective: '22.4M',
    tolerance: '26.8M',
    subIndicators: [
      { label: 'Pérdida por Fraudes', target: '12.0M', current: '10.5M' },
      { label: 'Pérdida por Robo', target: '6.0M', current: '5.8M' },
      { label: 'Pérdida por Ciber-fraude', target: '4.4M', current: '5.1M', isWarning: true },
    ],
  },

  // Consolidated: Programa de Transformación SICORP (single entry)
  {
    id: 'c_prog',
    area: 'Transversal',
    title: 'Programa de Transformación SICORP',
    objective: '95%',
    tolerance: '90%',
    subIndicators: [
      { label: 'Proyectos', target: '95%', current: '98%' },
      { label: 'Iniciativas', target: '95%', current: '98%' },
    ],
  },

  // Seguridad Cibernética (COSC)
  {
    id: 'c3',
    area: 'Seguridad Cibernética (COSC)',
    title: 'Indisponibilidad de Sistemas y Redes Internas por Incidentes de Seguridad',
    objective: '99.95%',
    tolerance: null,
    subIndicators: [
      { label: 'Indisponibilidad Infraestructura TI', target: '99.95%', current: '99.97%' },
      { label: 'Indisponibilidad O&M', target: '99.95%', current: '99.92%', isWarning: true },
    ],
  },

  // Seguridad Humana
  {
    id: 'c5',
    area: 'Seguridad Humana',
    title: 'Gestión Integral de Seguridad Humana y Continuidad del Negocio',
    objective: '95%',
    tolerance: null,
    subIndicators: [
      { label: 'SGSST - ISO 45001 (Accidentes)', target: '35%', current: '35%' },
      { label: 'SGCN', target: '30%', current: '28%' },
      { label: 'Preparación Emergencia', target: '20%', current: '20%' },
      { label: 'Gestión Ambiental', target: '10%', current: '9%' },
    ],
  },

  // Aseguramiento de Ingresos
  {
    id: 'c7',
    area: 'Aseguramiento de Ingresos',
    title: '% Métricas en rojo Claro Dominicana en cuadro de mandos AMX',
    objective: '2%',
    tolerance: '5%',
    subIndicators: [
      { label: 'Métricas en rojo AMX', target: '2%', current: '1.5%' },
    ],
  },
  {
    id: 'c8',
    area: 'Aseguramiento de Ingresos',
    title: '# Ejecución de procedimientos Dominicana',
    objective: '450',
    tolerance: '427',
    subIndicators: [
      { label: 'Procedimientos ejecutados', target: '450', current: '440' },
    ],
  },

  // Evolución Gestión del Riesgo
  {
    id: 'c10',
    area: 'Evolución Gestión del Riesgo',
    title: 'Evolución Analítica',
    objective: '90%',
    tolerance: '80%',
    subIndicators: [
      { label: 'Madurez general del ecosistema de datos, reportería y tablero', target: '50 Pts', current: '40 Pts', isWarning: true },
    ],
  },

  // Seguridad Física
  {
    id: 'c12',
    area: 'Seguridad Física',
    title: 'Control de Pérdidas por Dolo',
    objective: '10.5M',
    tolerance: '12.0M',
    subIndicators: [
      { label: 'Pérdida por Robo', target: '5.5M', current: '4.0M' },
      { label: 'Respuesta oportuna ante incidente', target: '3.0M', current: '2.8M' },
      { label: 'Efectividad de la tecnología de seguridad', target: '2.0M', current: '2.0M' },
    ],
  },
  {
    id: 'c14',
    area: 'Seguridad Física',
    title: 'Estructura física',
    objective: '95%',
    tolerance: '90%',
    subIndicators: [
      { label: 'Inspecciones SOX', target: '40%', current: '40%' },
      { label: 'Inspecciones localidades mediano y bajo riesgo', target: '30%', current: '28%' },
      { label: 'Creación de estándar para nuevos rubros a riesgos', target: '25%', current: '20%', isWarning: true },
    ],
  },
];

const projects = [
  {
    id: 1,
    name: 'Implementación ERP Contable',
    status: 'En ejecución',
    budget: 125000,
    budgetUsed: 45000,
    progressPlanned: 40,
    progressReal: 38,
    type: 'CAPEX',
    datePlanned: '2026-10-01',
    dateReal: '2026-10-01',
    manager: 'Carlos Ruiz',
    area: 'Finanzas',
    scope: 'Migración a nuevo sistema ERP corporativo.',
    milestones: [
      { id: 1, date: '2026-03-01', desc: 'Firma de contrato', status: 'cumplido' },
      { id: 2, date: '2026-06-15', desc: 'Pase a producción fase 1', status: 'pendiente' },
    ],
    comments: [{ id: 1, date: '2026-04-10', author: 'Carlos', text: 'Iniciamos configuración de módulos.' }],
  },
  {
    id: 2,
    name: 'Campaña Marketing Q3',
    status: 'Atrasado',
    budget: 45000,
    budgetUsed: 20000,
    progressPlanned: 80,
    progressReal: 60,
    type: 'OPEX',
    datePlanned: '2026-08-30',
    dateReal: '2026-09-15',
    manager: 'Laura Gómez',
    area: 'Marketing',
    scope: 'Campaña digital Q3 con influencers.',
    milestones: [
      { id: 1, date: '2026-07-01', desc: 'Lanzamiento ads', status: 'cumplido' },
      { id: 2, date: '2026-08-15', desc: 'Evaluación medio término', status: 'atrasado' },
    ],
    comments: [{ id: 1, date: '2026-08-20', author: 'Laura', text: 'Retraso grave por aprobación de artes finales.' }],
  },
  {
    id: 3,
    name: 'Renovación Servidores Data Center',
    status: 'Finalizado',
    budget: 350000,
    budgetUsed: 350000,
    progressPlanned: 100,
    progressReal: 100,
    type: 'CAPEX',
    datePlanned: '2026-03-30',
    dateReal: '2026-03-25',
    manager: 'Ing. Sistemas',
    area: 'TI',
    scope: 'Compra e instalación de 10 servidores físicos.',
    milestones: [{ id: 1, date: '2026-03-25', desc: 'Instalación completada', status: 'cumplido' }],
    comments: [],
  },
  {
    id: 4,
    name: 'Licencias Office 365 Anual',
    status: 'Propuesta',
    budget: 25000,
    budgetUsed: 0,
    progressPlanned: 0,
    progressReal: 0,
    type: 'OPEX',
    datePlanned: '2026-12-01',
    dateReal: '',
    manager: 'Soporte TI',
    area: 'TI',
    scope: 'Renovación de licencias anuales de ofimática para todo el personal.',
    milestones: [],
    comments: [],
  },
];

// ======================
// UTILITARIOS
// ======================

const formatUSD = (amount: any) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);

const getStatusBadge = (status: any) => {
  const styles = {
    Propuesta: 'bg-gray-100 text-gray-800 border-gray-400',
    'En ejecución': 'bg-yellow-100 text-yellow-800 border-yellow-400',
    Finalizado: 'bg-emerald-100 text-emerald-800 border-emerald-400',
    Atrasado: 'bg-red-100 text-red-800 border-red-400',
  } as Record<string, string>;
  return (styles as any)[status] || 'bg-gray-100 text-gray-800 border-gray-400';
};

const getNumber = (str: any) => parseFloat(String(str).replace(/[^0-9.]/g, '')) || 0;

const ProgressBar = ({ real, planned }: any) => (
  <div className="w-full">
    <div className="flex justify-between text-xs font-bold mb-1">
      <span>Real: {real}%</span>
      <span className="text-gray-500">Plan: {planned}%</span>
    </div>
    <div className="w-full bg-gray-200 rounded-full h-2.5 relative">
      <div className="bg-gray-400 h-full rounded-full absolute top-0 left-0 opacity-50" style={{ width: `${planned}%` }}></div>
      <div
        className={`h-full rounded-full absolute top-0 left-0 ${real < planned ? 'bg-red-500' : 'bg-emerald-500'}`}
        style={{ width: `${real}%` }}
      ></div>
    </div>
  </div>
);

const Gauge = ({ value, color = '#3b82f6' }: any) => {
  const radius = 40;
  const circumference = Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg width="80" height="50" viewBox="0 0 100 60">
      <path
        d="M 10 50 A 40 40 0 0 1 90 50"
        fill="none"
        stroke="#e5e7eb"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M 10 50 A 40 40 0 0 1 90 50"
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
      />
      <text x="50" y="46" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1f2937">
        {Math.round(value)}%
      </text>
    </svg>
  );
};

const BreakdownBar = ({ label, target, current, isWarning = false }: any) => {
  const numTarget = getNumber(target);
  const numCurrent = getNumber(current);
  const percentage = numTarget > 0 ? Math.min((numCurrent / numTarget) * 100, 100) : 0;

  return (
    <div className="mb-3 last:mb-0">
      <div className="flex justify-between items-end mb-1">
        <span className="text-xs font-extrabold text-blue-950">{label}</span>
        <div className="text-right">
          <span className="text-[10px] font-extrabold text-blue-800 uppercase block">Asignado</span>
          <span className="text-xs font-black text-blue-950">{target}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-full bg-blue-100 rounded-full h-2 overflow-hidden border border-blue-200">
          <div
            className={`h-full ${isWarning ? 'bg-amber-500' : 'bg-emerald-500'}`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <span className={`text-[10px] font-black w-12 text-right ${isWarning ? 'text-amber-700' : 'text-blue-900'}`}>
          {current}
        </span>
      </div>
    </div>
  );
};

// ======================
// TARJETA DE CONTROL
// ======================

const ControlCard = ({ control }: any) => {
  const [isOpen, setIsOpen] = useState(false);

  const overallCompliance = useMemo(() => {
    if (control.subIndicators.length === 0) return 100;
    const totalPct = control.subIndicators.reduce((sum: number, v: any) => {
      const t = getNumber(v.target);
      const c = getNumber(v.current);
      return sum + (t > 0 ? Math.min((c / t) * 100, 100) : 100);
    }, 0);
    return totalPct / control.subIndicators.length;
  }, [control.subIndicators]);

  const gaugeColor = overallCompliance >= 90 ? '#10b981' : overallCompliance >= 75 ? '#f59e0b' : '#ef4444';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all hover:shadow-md">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
      >
        <div className="flex-1 min-w-0 mr-4">
          <h4 className="text-sm font-extrabold text-gray-800 leading-snug">{control.title}</h4>
          <p className="text-xs font-semibold text-gray-500 mt-1">
            Obj: {control.objective} {control.tolerance && `/ Tol: ${control.tolerance}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Gauge value={overallCompliance} color={gaugeColor} />
          <div className="bg-gray-100 p-1.5 rounded-full">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>
      {isOpen && (
        <div className="p-4 bg-gray-50 border-t border-gray-200 space-y-3">
          <p className="text-[10px] font-black text-gray-500 uppercase mb-2 tracking-wider">
            Sub‑indicadores
          </p>
          {control.subIndicators.map((v: any, idx: number) => (
            <BreakdownBar key={idx} {...v} />
          ))}
        </div>
      )}
    </div>
  );
};

// ======================
// SKELETON
// ======================

const Skeleton = ({ className }: any) => (
  <div className={`animate-pulse bg-gray-200 rounded ${className}`} />
);

// ======================
// COMPONENTE PRINCIPAL
// ======================

export default function ExecutiveOnePager({ onClose }: { onClose?: () => void }) {
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [period, setPeriod] = useState('Mensual');
  const dashboardRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 300);
    return () => clearTimeout(t);
  }, [selectedArea, period]);

  const areas = ['Todas', ...new Set(controlsData.map(c => c.area))];
  const filteredControls = selectedArea === 'Todas' ? controlsData : controlsData.filter(c => c.area === selectedArea);

  const handleExportPDF = useCallback(async () => {
    if (!dashboardRef.current) return;
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;
      const canvas = await html2canvas(dashboardRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const imgWidth = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save('executive-one-pager.pdf');
    } catch (err) {
      alert('Error al exportar. Asegúrate de tener html2canvas y jspdf instalados.');
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-6 font-sans text-gray-900">
      <div ref={dashboardRef} className="max-w-[1400px] mx-auto space-y-6">
        {/* Encabezado y filtros */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center gap-3">
            {onClose && (
              <button onClick={onClose} className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 font-bold text-sm hover:bg-gray-50 transition-colors">
                ← Volver
              </button>
            )}
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-gray-800 uppercase tracking-tight">
                Executive One‑Pager
              </h1>
              <p className="text-sm font-medium text-gray-500 mt-1">
                Controles de Riesgo y Seguimiento de Proyectos
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              className="text-sm font-medium bg-white border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="Mensual">Mensual</option>
              <option value="Trimestral">Trimestral</option>
              <option value="Anual">Anual</option>
            </select>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="text-sm font-medium bg-white border border-gray-300 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {areas.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-4 py-2 rounded-lg shadow transition-colors"
            >
              <Download className="w-4 h-4" />
              Exportar PDF
            </button>
          </div>
        </header>

        {loading ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="bg-white rounded-xl border p-4 space-y-3">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
            <Skeleton className="h-40 w-full rounded-xl" />
          </div>
        ) : (
          <>
            {/* Controles de Riesgo */}
            <div>
              <h2 className="text-sm font-extrabold text-gray-600 uppercase tracking-wide mb-3">
                Indicadores de Riesgo {selectedArea !== 'Todas' ? `– ${selectedArea}` : ''}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {filteredControls.map(control => (
                  <ControlCard key={control.id} control={control} />
                ))}
              </div>
            </div>

            {/* Proyectos */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <h3 className="text-sm font-extrabold text-gray-600 uppercase p-4 border-b">
                Proyectos Activos
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <thead className="bg-gray-50 text-[10px] font-semibold uppercase text-gray-500">
                    <tr>
                      <th className="p-3">Proyecto</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3">Responsable</th>
                      <th className="p-3">Avance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {projects.map(project => (
                      <tr
                        key={project.id}
                        onClick={() => setSelectedProject(project)}
                        className="hover:bg-indigo-50 cursor-pointer transition-colors"
                      >
                        <td className="p-3 font-semibold">{project.name}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${getStatusBadge(project.status)}`}>
                            {project.status}
                          </span>
                        </td>
                        <td className="p-3 text-gray-600">{project.manager}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-1.5">
                              <div
                                className={`h-full rounded-full ${project.progressReal >= project.progressPlanned ? 'bg-emerald-500' : 'bg-red-500'}`}
                                style={{ width: `${project.progressReal}%` }}
                              ></div>
                            </div>
                            <span className="text-[10px] font-bold">{project.progressReal}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Modal de proyecto */}
            {selectedProject && (
              <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                <div className="bg-white rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl border-4 border-gray-300">
                  <div className="sticky top-0 bg-gray-100 border-b-2 border-gray-300 p-5 flex justify-between items-start z-10">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-0.5 rounded text-xs font-extrabold border ${selectedProject.type === 'CAPEX' ? 'bg-blue-100 text-blue-900 border-blue-400' : 'bg-green-100 text-green-900 border-green-400'}`}>
                          {selectedProject.type}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-extrabold border ${getStatusBadge(selectedProject.status)}`}>
                          {selectedProject.status}
                        </span>
                      </div>
                      <h2 className="text-xl font-extrabold">{selectedProject.name}</h2>
                      <p className="text-sm text-gray-600">{selectedProject.area} · {selectedProject.manager}</p>
                    </div>
                    <button onClick={() => setSelectedProject(null)} className="p-2 bg-white border-2 border-gray-300 hover:bg-gray-200 rounded-full">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 space-y-4">
                      <div className="bg-gray-50 p-4 rounded-lg border">
                        <h3 className="text-sm font-extrabold flex items-center gap-2 mb-3"><Target className="w-5 h-5 text-blue-700" /> Triple Restricción</h3>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div className="bg-white p-3 rounded border">
                            <p className="text-xs font-extrabold text-gray-500 uppercase">Presupuesto</p>
                            <p className="text-lg font-black">{formatUSD(selectedProject.budget)}</p>
                            <p className="text-xs">Ejecutado: {formatUSD(selectedProject.budgetUsed)}</p>
                          </div>
                          <div className="bg-white p-3 rounded border">
                            <p className="text-xs font-extrabold text-gray-500 uppercase">Tiempo</p>
                            <p className="text-sm font-bold">Plan: {selectedProject.datePlanned}</p>
                            <p className={`text-sm font-extrabold ${selectedProject.dateReal > selectedProject.datePlanned ? 'text-red-700 bg-red-50' : ''}`}>
                              Real: {selectedProject.dateReal || 'Pendiente'}
                            </p>
                          </div>
                        </div>
                        <div className="bg-white p-3 rounded border">
                          <p className="text-xs font-extrabold text-gray-500 uppercase">Alcance</p>
                          <p className="text-sm">{selectedProject.scope}</p>
                        </div>
                        <div className="mt-3">
                          <ProgressBar real={selectedProject.progressReal} planned={selectedProject.progressPlanned} />
                        </div>
                      </div>
                      <div className="bg-white p-4 rounded-lg border">
                        <h3 className="text-sm font-extrabold flex items-center gap-2 mb-2"><Flag className="w-5 h-5 text-indigo-700" /> Hitos</h3>
                        {selectedProject.milestones.length === 0 ? (
                          <p className="text-xs italic">No hay hitos registrados.</p>
                        ) : (
                          selectedProject.milestones.map((m: any) => (
                            <div key={m.id} className="flex items-center justify-between bg-gray-50 border p-2 rounded mb-2 text-xs">
                              <div className="flex items-center gap-2">
                                {m.status === 'cumplido' ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : m.status === 'atrasado' ? <AlertTriangle className="w-4 h-4 text-red-600" /> : <Clock className="w-4 h-4 text-yellow-600" />}
                                <span className="font-semibold">{m.desc}</span>
                              </div>
                              <span>{m.date}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h3 className="text-sm font-extrabold flex items-center gap-2 mb-2"><MessageSquare className="w-5 h-5 text-blue-700" /> Comentarios</h3>
                      {selectedProject.comments.length === 0 ? (
                        <p className="text-xs italic">Sin comentarios.</p>
                      ) : (
                        selectedProject.comments.map((c: any) => (
                          <div key={c.id} className="bg-white p-2 rounded border mb-2 text-xs">
                            <div className="flex justify-between">
                              <span className="font-extrabold">{c.author}</span>
                              <span className="text-gray-500">{c.date}</span>
                            </div>
                            <p>{c.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}