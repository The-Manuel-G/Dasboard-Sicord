import { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  DollarSign, 
  BarChart2, 
  X, 
  Calendar, 
  Target, 
  MessageSquare, 
  Flag 
} from 'lucide-react';

// --- MOCK DATA ---
const initialProjects = [
  {
    id: 1,
    name: "Implementación ERP Contable",
    status: "En ejecución",
    budget: 125000,
    budgetUsed: 45000,
    progressPlanned: 40,
    progressReal: 38,
    type: "CAPEX",
    datePlanned: "2026-10-01",
    dateReal: "2026-10-01",
    manager: "Carlos Ruiz",
    area: "Finanzas",
    scope: "Migración a nuevo sistema ERP corporativo.",
    milestones: [
      { id: 1, date: "2026-03-01", desc: "Firma de contrato", status: "cumplido" },
      { id: 2, date: "2026-06-15", desc: "Pase a producción fase 1", status: "pendiente" }
    ],
    comments: [
      { id: 1, date: "2026-04-10", author: "Carlos", text: "Iniciamos configuración de módulos." }
    ]
  },
  {
    id: 2,
    name: "Campaña Marketing Q3",
    status: "Atrasado",
    budget: 45000,
    budgetUsed: 20000,
    progressPlanned: 80,
    progressReal: 60,
    type: "OPEX",
    datePlanned: "2026-08-30",
    dateReal: "2026-09-15",
    manager: "Laura Gómez",
    area: "Marketing",
    scope: "Campaña digital Q3 con influencers.",
    milestones: [
      { id: 1, date: "2026-07-01", desc: "Lanzamiento ads", status: "cumplido" },
      { id: 2, date: "2026-08-15", desc: "Evaluación medio término", status: "atrasado" }
    ],
    comments: [
      { id: 1, date: "2026-08-20", author: "Laura", text: "Retraso grave por aprobación de artes finales de la agencia externa." }
    ]
  },
  {
    id: 3,
    name: "Renovación Servidores Data Center",
    status: "Finalizado",
    budget: 350000,
    budgetUsed: 350000,
    progressPlanned: 100,
    progressReal: 100,
    type: "CAPEX",
    datePlanned: "2026-03-30",
    dateReal: "2026-03-25",
    manager: "Ing. Sistemas",
    area: "TI",
    scope: "Compra e instalación de 10 servidores físicos.",
    milestones: [
      { id: 1, date: "2026-03-25", desc: "Instalación completada", status: "cumplido" }
    ],
    comments: []
  },
  {
    id: 4,
    name: "Licencias Office 365 Anual",
    status: "Propuesta",
    budget: 25000,
    budgetUsed: 0,
    progressPlanned: 0,
    progressReal: 0,
    type: "OPEX",
    datePlanned: "2026-12-01",
    dateReal: "",
    manager: "Soporte TI",
    area: "TI",
    scope: "Renovación de licencias anuales de ofimática para todo el personal.",
    milestones: [],
    comments: []
  }
];

// --- HELPERS ---
const formatUSD = (amount: any) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount);
};

// Se aumentaron los contrastes y grosores de bordes para proyector
const getTypeColors = (type: any) => {
  return type === 'CAPEX' 
    ? 'bg-blue-200 text-blue-900 border-blue-500 font-extrabold border-2' 
    : 'bg-green-200 text-green-900 border-green-500 font-extrabold border-2';
};

const getStatusBadge = (status: any) => {
  const styles: Record<string, string> = {
    "Propuesta": "bg-gray-200 text-gray-900 border-gray-500 border-2",
    "En ejecución": "bg-yellow-200 text-yellow-900 border-yellow-500 border-2",
    "Finalizado": "bg-emerald-200 text-emerald-900 border-emerald-500 border-2",
    "Atrasado": "bg-red-200 text-red-900 border-red-600 border-2"
  };
  return (styles as any)[status] || "bg-gray-200 text-gray-900 border-gray-500 border-2";
};

// --- COMPONENTS ---

// Barra más gruesa y textos más grandes/oscuros
const ProgressBar = ({ real, planned }: any) => (
  <div className="w-full">
    <div className="flex justify-between text-sm font-bold mb-1">
      <span className="text-black">Real: {real}%</span>
      <span className="text-gray-800">Plan: {planned}%</span>
    </div>
    <div className="w-full bg-gray-300 rounded-full h-4 relative border border-gray-400">
      <div className="bg-gray-500 h-full rounded-full absolute top-0 left-0 opacity-60" style={{ width: `${planned}%` }}></div>
      <div className={`h-full rounded-full absolute top-0 left-0 border-r-2 border-black ${real < planned ? 'bg-red-600' : 'bg-emerald-600'}`} style={{ width: `${real}%` }}></div>
    </div>
  </div>
);

export default function App({ onClose }: { onClose?: () => void }) {
  const [projects] = useState(initialProjects);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  // Derived metrics
  const totals = useMemo(() => {
    let capex = 0, opex = 0, atrasados = 0;
    projects.forEach(p => {
      if (p.type === 'CAPEX') capex += p.budget;
      else opex += p.budget;
      if (p.status === 'Atrasado') atrasados++;
    });
    return { capex, opex, total: capex + opex, atrasados };
  }, [projects]);

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8 font-sans">
      {/* Contenedor más ancho para aprovechar el espacio en proyector */}
      <div className="max-w-[95%] mx-auto space-y-8">
        
        {/* HEADER & LEGEND */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-md border-2 border-gray-300">
          <div className="flex items-center gap-4">
            {onClose && (
              <button onClick={onClose} className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-gray-300 bg-white text-gray-800 font-bold hover:bg-gray-50 transition-colors">
                ← Volver
              </button>
            )}
            <div>
              <h1 className="text-3xl md:text-4xl font-extrabold text-black uppercase tracking-tight">Tablero de Proyectos</h1>
              <p className="text-lg font-bold text-gray-700 mt-1">Seguimiento Financiero y Operativo</p>
            </div>
          </div>
          <div className="flex space-x-6 mt-4 md:mt-0 text-base font-extrabold">
            <span className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-900 rounded-lg border-2 border-blue-400 shadow-sm">
              <span className="w-4 h-4 rounded-full bg-blue-700"></span>
              <span>CAPEX (Inversión)</span>
            </span>
            <span className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-900 rounded-lg border-2 border-green-400 shadow-sm">
              <span className="w-4 h-4 rounded-full bg-green-700"></span>
              <span>OPEX (Gasto)</span>
            </span>
          </div>
        </div>

        {/* ALERTS */}
        {totals.atrasados > 0 && (
          <div className="bg-red-100 border-l-8 border-red-600 p-5 rounded-r-xl flex items-center shadow-md">
            <AlertTriangle className="text-red-700 w-10 h-10 mr-4" strokeWidth={2.5} />
            <div>
              <h3 className="text-red-900 text-xl font-extrabold uppercase">¡Atención Requerida!</h3>
              <p className="text-red-900 font-semibold text-lg mt-1">
                Hay {totals.atrasados} proyecto(s) marcados como "Atrasado". Favor revisar planes de acción.
              </p>
            </div>
          </div>
        )}

        {/* KPIs (Más grandes) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-md border-2 border-gray-300 flex items-center space-x-5">
            <div className="p-4 bg-gray-200 rounded-xl border border-gray-400"><BarChart2 className="w-8 h-8 text-black" strokeWidth={3} /></div>
            <div>
              <p className="text-base font-bold text-gray-700 uppercase">Total Proyectos</p>
              <p className="text-4xl font-extrabold text-black">{projects.length}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-2 border-gray-300 flex items-center space-x-5">
            <div className="p-4 bg-blue-100 rounded-xl border border-blue-400"><DollarSign className="w-8 h-8 text-blue-800" strokeWidth={3} /></div>
            <div>
              <p className="text-base font-bold text-gray-700 uppercase">Presupuesto CAPEX</p>
              <p className="text-3xl xl:text-4xl font-extrabold text-blue-900">{formatUSD(totals.capex)}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-2 border-gray-300 flex items-center space-x-5">
            <div className="p-4 bg-green-100 rounded-xl border border-green-400"><DollarSign className="w-8 h-8 text-green-800" strokeWidth={3} /></div>
            <div>
              <p className="text-base font-bold text-gray-700 uppercase">Presupuesto OPEX</p>
              <p className="text-3xl xl:text-4xl font-extrabold text-green-900">{formatUSD(totals.opex)}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-md border-2 border-gray-300 flex flex-col justify-center">
             <p className="text-base font-bold text-gray-700 uppercase mb-3">Distribución Financiera</p>
             <div className="w-full bg-green-600 h-6 rounded-full flex overflow-hidden border-2 border-gray-400">
                <div className="bg-blue-600 h-full border-r-2 border-gray-400" style={{width: `${(totals.capex / totals.total) * 100}%`}}></div>
             </div>
             <div className="flex justify-between text-sm font-extrabold mt-2 text-black">
               <span>CAPEX: {Math.round((totals.capex / totals.total) * 100)}%</span>
               <span>OPEX: {Math.round((totals.opex / totals.total) * 100)}%</span>
             </div>
          </div>
        </div>

        {/* MAIN TABLE (Textos oscuros y fuente más grande) */}
        <div className="bg-white rounded-xl shadow-md border-2 border-gray-300 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-base whitespace-nowrap">
              <thead className="bg-gray-200 text-black uppercase text-sm font-extrabold border-b-2 border-gray-400">
                <tr>
                  <th className="p-5">Propuesta / Proyecto</th>
                  <th className="p-5">Estado</th>
                  <th className="p-5">Monto / Tipo</th>
                  <th className="p-5">Área / Resp.</th>
                  <th className="p-5 w-64">Avance (Plan vs Real)</th>
                  <th className="p-5">Fechas (P/R)</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-gray-200">
                {projects.map((project: any) => (
                  <tr 
                    key={project.id} 
                    onClick={() => setSelectedProject(project)}
                    className="hover:bg-blue-50 cursor-pointer transition-colors"
                  >
                    <td className="p-5 font-extrabold text-black text-lg">{project.name}</td>
                    <td className="p-5">
                      <span className={`px-4 py-1.5 rounded-full text-sm font-extrabold shadow-sm ${getStatusBadge(project.status)}`}>
                        {project.status}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="font-extrabold text-black text-lg">{formatUSD(project.budget)}</div>
                      <span className={`inline-block mt-1 px-3 py-1 rounded text-xs shadow-sm ${getTypeColors(project.type)}`}>
                        {project.type}
                      </span>
                    </td>
                    <td className="p-5">
                      <div className="font-bold text-black">{project.area}</div>
                      <div className="text-gray-800 font-semibold">{project.manager}</div>
                    </td>
                    <td className="p-5">
                      <ProgressBar real={project.progressReal} planned={project.progressPlanned} />
                    </td>
                    <td className="p-5 text-sm font-bold">
                      <div className="flex items-center space-x-2 text-gray-800 mb-2">
                        <Calendar className="w-4 h-4 text-black" strokeWidth={2.5} /> <span>Plan: {project.datePlanned}</span>
                      </div>
                      <div className={`flex items-center space-x-2 font-extrabold ${project.dateReal > project.datePlanned ? 'text-red-700 bg-red-100 px-2 py-0.5 rounded' : 'text-black'}`}>
                        <Clock className="w-4 h-4" strokeWidth={2.5} /> <span>Real: {project.dateReal || '---'}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* DETAIL MODAL (Más grande y legible) */}
        {selectedProject && (
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-y-auto shadow-2xl border-4 border-gray-300">
              
              {/* Modal Header */}
              <div className="sticky top-0 bg-gray-100 border-b-2 border-gray-300 p-6 flex justify-between items-start z-10 shadow-sm">
                <div>
                  <div className="flex items-center space-x-3 mb-3">
                    <span className={`px-3 py-1 rounded text-sm ${getTypeColors(selectedProject.type)}`}>
                      {selectedProject.type}
                    </span>
                    <span className={`px-4 py-1.5 rounded-full text-sm font-extrabold ${getStatusBadge(selectedProject.status)}`}>
                      {selectedProject.status}
                    </span>
                  </div>
                  <h2 className="text-3xl font-extrabold text-black uppercase">{selectedProject.name}</h2>
                  <p className="text-lg font-bold text-gray-800 mt-2">Área: {selectedProject.area} | Responsable: <span className="text-black">{selectedProject.manager}</span></p>
                </div>
                <button onClick={() => setSelectedProject(null)} className="p-3 bg-white border-2 border-gray-300 hover:bg-gray-200 rounded-full text-black transition-colors shadow-sm">
                  <X className="w-8 h-8" strokeWidth={3} />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Triple Constraint Column */}
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-gray-100 p-6 rounded-xl border-2 border-gray-300 shadow-sm">
                    <h3 className="text-lg font-extrabold text-black mb-5 flex items-center uppercase tracking-wider border-b-2 border-gray-300 pb-2">
                      <Target className="w-6 h-6 mr-3 text-blue-800" strokeWidth={3} /> Gestión Triple Restricción
                    </h3>
                    <div className="grid grid-cols-2 gap-6 mb-6">
                      <div className="bg-white p-5 rounded-lg shadow border-2 border-gray-300">
                        <p className="text-sm font-extrabold text-gray-700 uppercase">Presupuesto (Monto)</p>
                        <p className="text-3xl font-extrabold text-black mt-1">{formatUSD(selectedProject.budget)}</p>
                        <div className="mt-3 pt-3 border-t-2 border-gray-200">
                           <p className="text-base font-bold text-gray-800">Ejecutado:</p>
                           <p className="text-xl font-extrabold text-blue-900">{formatUSD(selectedProject.budgetUsed)}</p>
                        </div>
                      </div>
                      <div className="bg-white p-5 rounded-lg shadow border-2 border-gray-300">
                        <p className="text-sm font-extrabold text-gray-700 uppercase">Tiempo (Fechas)</p>
                        <p className="text-lg font-bold text-black mt-2"><span className="text-gray-700">Planificado:</span> {selectedProject.datePlanned}</p>
                        <p className={`text-lg font-extrabold mt-2 p-2 rounded ${selectedProject.dateReal > selectedProject.datePlanned ? 'bg-red-100 text-red-800 border-2 border-red-300' : 'bg-gray-100 text-black border-2 border-gray-200'}`}>
                          Real: {selectedProject.dateReal || 'Pendiente'}
                        </p>
                      </div>
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow border-2 border-gray-300">
                      <p className="text-sm font-extrabold text-gray-700 uppercase mb-2">Alcance / Objetivo</p>
                      <p className="text-lg font-medium text-black leading-relaxed">{selectedProject.scope}</p>
                    </div>
                    <div className="mt-6 bg-white p-5 rounded-lg shadow border-2 border-gray-300">
                      <ProgressBar real={selectedProject.progressReal} planned={selectedProject.progressPlanned} />
                    </div>
                  </div>

                  {/* Milestones */}
                  <div className="bg-white p-6 rounded-xl border-2 border-gray-300 shadow-sm">
                    <h3 className="text-lg font-extrabold text-black mb-4 flex items-center uppercase tracking-wider border-b-2 border-gray-200 pb-2">
                      <Flag className="w-6 h-6 mr-3 text-indigo-800" strokeWidth={3} /> Hitos Relevantes
                    </h3>
                    <div className="space-y-3">
                        {selectedProject.milestones.length === 0 ? (
                        <p className="text-base text-gray-600 font-bold italic">No hay hitos registrados en este proyecto.</p>
                      ) : (
                        selectedProject.milestones.map((m: any) => (
                          <div key={m.id} className="flex items-center justify-between bg-gray-50 border-2 border-gray-300 p-4 rounded-lg">
                            <div className="flex items-center space-x-4">
                              {m.status === 'cumplido' ? <CheckCircle className="w-8 h-8 text-emerald-600" strokeWidth={3} /> : 
                               m.status === 'atrasado' ? <AlertTriangle className="w-8 h-8 text-red-600" strokeWidth={3} /> :
                               <Clock className="w-8 h-8 text-yellow-600" strokeWidth={3} />}
                              <div>
                                <p className="text-lg font-extrabold text-black">{m.desc}</p>
                                <p className="text-sm font-bold text-gray-700 flex items-center mt-1">
                                  <Calendar className="w-4 h-4 mr-1" /> {m.date}
                                </p>
                              </div>
                            </div>
                            <span className="text-sm uppercase font-extrabold text-gray-800 bg-gray-200 px-3 py-1 rounded border border-gray-400">{m.status}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {/* Comments Sidebar */}
                <div className="bg-blue-50 p-6 rounded-xl border-2 border-blue-300 shadow-sm flex flex-col h-full">
                   <h3 className="text-lg font-extrabold text-black mb-4 flex items-center uppercase tracking-wider border-b-2 border-blue-200 pb-2">
                      <MessageSquare className="w-6 h-6 mr-3 text-blue-800" strokeWidth={3} /> Comentarios
                    </h3>
                    <div className="space-y-4 flex-grow">
                      {selectedProject.comments.length === 0 ? (
                         <p className="text-base text-gray-600 font-bold italic">No hay comentarios registrados.</p>
                      ) : (
                        selectedProject.comments.map((c: any) => (
                          <div key={c.id} className="bg-white p-4 rounded-lg shadow border-2 border-blue-200 text-base">
                            <div className="flex justify-between items-center mb-2 border-b border-gray-100 pb-2">
                              <span className="font-extrabold text-black">{c.author}</span>
                              <span className="text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded">{c.date}</span>
                            </div>
                            <p className="text-gray-900 font-medium leading-snug">{c.text}</p>
                          </div>
                        ))
                      )}
                    </div>
                    {/* Simulated Input area */}
                    <div className="mt-6 pt-5 border-t-2 border-blue-200">
                      <textarea 
                        className="w-full text-base font-medium p-3 rounded-lg border-2 border-gray-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600 outline-none resize-none bg-white text-black placeholder-gray-600" 
                        rows={3} 
                        placeholder="Escribe un comentario aquí (Actualización vía Power Apps)..."
                        disabled
                      ></textarea>
                      <button disabled className="mt-3 w-full bg-blue-800 hover:bg-blue-900 text-white text-lg py-3 rounded-lg font-extrabold opacity-60 cursor-not-allowed shadow-md transition-colors">
                        Guardar Comentario
                      </button>
                    </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

  // Exportar `DashboardView` como alias del componente principal para compatibilidad
  export const DashboardView = App;