import { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Users, 
  BadgeDollarSign, 
  TrendingUp, 
  Building,
  Activity,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

const Dashboard = () => {
  return (
    <div className="min-h-screen bg-blue-50 p-4 md:p-8 font-sans text-blue-950">
      
      {/* Encabezado */}
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-blue-950 flex items-center gap-3">
          <Activity className="w-8 h-8 text-indigo-600" />
          Dashboard de Indicadores Claves 2026
        </h1>
      </header>

      {/* GRID DE INDICADORES POR ÁREA */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
        
        {/* 1. Prevención de Fraudes */}
        <KpiCard title="Prevención de Fraudes" icon={<ShieldAlert className="w-7 h-7 text-red-600" />} color="red" summaryText="Objetivo: 22.4M | Tol: 26.8M">
          <ObjectiveHeader title="C. Control de Pérdidas por Dolo" obj="22.4M" tol="26.8M" type="currency" />
          <div className="p-4 bg-blue-50/50 border-t border-blue-100">
            <p className="text-xs font-bold text-blue-800 uppercase mb-3 tracking-wider">Desglose del Monto Máximo Permitido (22.4M)</p>
            <BreakdownItem label="V1. Pérdida por Fraudes" target="12.0M" current="10.5M" />
            <BreakdownItem label="V2. Pérdida por Robo" target="6.0M" current="5.8M" />
            <BreakdownItem label="V3. Pérdida por Ciber-fraude" target="4.4M" current="5.1M" isWarning />
          </div>
        </KpiCard>

        {/* 6. Seguridad Física */}
        <KpiCard title="Seguridad Física" icon={<Building className="w-7 h-7 text-orange-600" />} color="orange" summaryText="Control: 10.5M | Estructura: 95%">
          <ObjectiveHeader title="C. Control de Pérdidas por Dolo" obj="10.5M" tol="12.0M" type="currency" />
          <div className="p-4 bg-blue-50/50 border-t border-blue-100">
            <p className="text-xs font-bold text-blue-800 uppercase mb-3 tracking-wider">Desglose del Monto Máximo Permitido (10.5M)</p>
            <BreakdownItem label="V1. Pérdida por Robo" target="5.5M" current="4.0M" />
            <BreakdownItem label="V2. Respuesta oportuna ante incidente" target="3.0M" current="2.8M" />
            <BreakdownItem label="V3. Efectividad tecnología seguridad" target="2.0M" current="2.0M" />
          </div>
          
          <ObjectiveHeader title="C. Estructura física" obj="95%" tol="90%" type="percentage" className="mt-4 border-t border-blue-200 pt-4" />
          <div className="p-4 bg-blue-50/50">
            <p className="text-xs font-bold text-blue-800 uppercase mb-3 tracking-wider">Desglose del Objetivo de Estructura (95%)</p>
            <BreakdownItem label="V1. Inspecciones SOX" target="40%" current="40%" />
            <BreakdownItem label="V2. Inspecciones mediano/bajo riesgo" target="30%" current="28%" />
            <BreakdownItem label="V3. Estándar nuevos rubros" target="25%" current="20%" isWarning />
          </div>
        </KpiCard>

        {/* 3. Seguridad Humana */}
        <KpiCard title="Seguridad Humana" icon={<Users className="w-7 h-7 text-emerald-600" />} color="emerald" summaryText="Objetivo: 95% | Tol: 90%">
          <ObjectiveHeader title="C. Gestión Integral y Continuidad del Negocio" obj="95%" tol="90%" type="percentage" />
          <div className="p-4 bg-blue-50/50 border-t border-blue-100 h-full">
            <p className="text-xs font-bold text-blue-800 uppercase mb-3 tracking-wider">Distribución del Objetivo (Suma = 95%)</p>
            <BreakdownItem label="V1. SGSST - ISO 45001 (Accidentes)" target="35%" current="35%" />
            <BreakdownItem label="V2. Sistema Gestión Continuidad (SGCN)" target="30%" current="28%" />
            <BreakdownItem label="V3. Preparación Emergencia" target="20%" current="20%" />
            <BreakdownItem label="V4. Gestión Ambiental" target="10%" current="9%" />
          </div>
        </KpiCard>

        {/* 2. Seguridad Cibernética */}
        <KpiCard title="Seguridad Cibernética (COSC)" icon={<ShieldCheck className="w-7 h-7 text-blue-600" />} color="blue" summaryText="Objetivo: 2.0 Hrs | Tol: 4.0 Hrs">
          <ObjectiveHeader title="C. Indisponibilidad por Incidentes (Mínima)" obj="2.0 Hrs" tol="4.0 Hrs" type="time" />
          <div className="p-4 bg-blue-50/50 border-t border-blue-100 h-full">
            <p className="text-xs font-bold text-blue-800 uppercase mb-3 tracking-wider">Desglose de Horas Permitidas</p>
            <BreakdownItem label="V1. Indisponibilidad Infraestructura TI" target="1.5 Hrs" current="0.5 Hrs" />
            <BreakdownItem label="V2. Indisponibilidad O&M" target="0.5 Hrs" current="0.8 Hrs" isWarning />
          </div>
        </KpiCard>

        {/* 4. Aseguramiento de Ingresos */}
        <KpiCard title="Aseguramiento de Ingresos" icon={<BadgeDollarSign className="w-7 h-7 text-yellow-600" />} color="yellow" summaryText="Objetivo: 100% | Tol: 95%">
          <ObjectiveHeader title="C. Eficiencia de Controles" obj="100%" tol="95%" type="percentage" />
          <div className="p-4 bg-blue-50/50 border-t border-blue-100 h-full">
            <p className="text-xs font-bold text-blue-800 uppercase mb-3 tracking-wider">Variables que componen el indicador</p>
            <BreakdownItem label="V1. Automatización de controles" target="50%" current="45%" isWarning />
            <BreakdownItem label="V. Métricas en rojo AMX" target="25%" current="25%" />
            <BreakdownItem label="V. Ejecución procedimientos DOM" target="25%" current="25%" />
          </div>
        </KpiCard>

        {/* 5. Evolución Gestión del Riesgo */}
        <KpiCard title="Evolución Gestión del Riesgo" icon={<TrendingUp className="w-7 h-7 text-purple-600" />} color="purple" summaryText="Objetivo: 100 Pts | Tol: 80 Pts">
          <ObjectiveHeader title="C. Evolución y Madurez Analítica" obj="100 Nivel" tol="80 Nivel" type="points" />
          <div className="p-4 bg-blue-50/50 border-t border-blue-100 h-full">
            <p className="text-xs font-bold text-blue-800 uppercase mb-3 tracking-wider">Puntaje por Área de Madurez</p>
            <BreakdownItem label="V1. Madurez general Ecosistema de Datos" target="50 Pts" current="40 Pts" />
            <BreakdownItem label="V2. Madurez Modelos Predictivos/Prescriptivos" target="50 Pts" current="35 Pts" isWarning />
          </div>
        </KpiCard>

      </div>
    </div>
  );
};

/* --- COMPONENTES VISUALES SECUNDARIOS --- */

const KpiCard = ({ title, icon, color, summaryText, children }: any) => {
  const [isOpen, setIsOpen] = useState(false);

  const borderColors = {
    red: 'border-l-red-600',
    blue: 'border-l-blue-600',
    emerald: 'border-l-emerald-600',
    yellow: 'border-l-yellow-600',
    purple: 'border-l-purple-600',
    orange: 'border-l-orange-600',
  };
  
  return (
    <div className={`bg-white rounded-2xl shadow-md border border-blue-200 overflow-hidden flex flex-col transition-all`}>
      <div 
        className={`p-5 md:p-6 flex items-center justify-between cursor-pointer border-l-[10px] ${(borderColors as any)[color]} hover:bg-blue-50 transition-colors`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center gap-4 md:gap-5">
          <div className="bg-blue-100 p-3 rounded-xl shadow-sm border border-blue-200">
            {icon}
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-blue-950">{title}</h2>
            {!isOpen && summaryText && (
              <p className="text-base font-extrabold text-blue-800 mt-1.5 tracking-wide">{summaryText}</p>
            )}
          </div>
        </div>
        <div className="bg-blue-100 p-2.5 rounded-full ml-4 flex-shrink-0 shadow-sm border border-blue-200">
          {isOpen ? <ChevronUp className="w-6 h-6 text-blue-950 font-bold" /> : <ChevronDown className="w-6 h-6 text-blue-950 font-bold" />}
        </div>
      </div>
      
      <div className={`grid transition-all duration-300 ease-in-out ${isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
        <div className="overflow-hidden">
          <div className="border-t-2 border-blue-100 flex-grow flex flex-col bg-blue-50/60 pb-2">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

const ObjectiveHeader = ({ title, obj, tol, className = "" }: any) => (
  <div className={`p-5 bg-white ${className}`}>
    <h3 className="text-base font-extrabold text-blue-900 mb-4">{title}</h3>
    <div className="flex gap-6">
      <div className="flex-1 bg-emerald-50 rounded-lg p-3 border border-emerald-200">
        <p className="text-[11px] font-black text-emerald-800 uppercase tracking-wider mb-1">General Asignado (Obj)</p>
        <p className="text-2xl font-black text-emerald-700">{obj}</p>
      </div>
      {tol && (
        <div className="flex-1 bg-red-50 rounded-lg p-3 border border-red-200">
          <p className="text-[11px] font-black text-red-800 uppercase tracking-wider mb-1">Tolerancia Máx/Mín</p>
          <p className="text-2xl font-black text-red-700">{tol}</p>
        </div>
      )}
    </div>
  </div>
);

const BreakdownItem = ({ label, target, current, isWarning = false }: any) => {
  const getNumber = (str: any) => parseFloat(String(str).replace(/[^0-9.]/g, '')) || 0;
  const numTarget = getNumber(target);
  const numCurrent = getNumber(current);
  const percentage = numTarget > 0 ? Math.min((numCurrent / numTarget) * 100, 100) : 0;
  
  return (
    <div className="mb-4 last:mb-0">
      <div className="flex justify-between items-end mb-1">
        <span className="text-sm font-extrabold text-blue-950">{label}</span>
        <div className="text-right">
          <span className="text-[11px] font-extrabold text-blue-800 uppercase tracking-wider block">Monto/Peso Asignado</span>
          <span className="text-sm font-black text-blue-950">{target}</span>
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="w-full bg-blue-200 rounded-full h-3 overflow-hidden flex shadow-inner border border-blue-100">
          <div 
            className={`h-full ${isWarning ? 'bg-amber-500' : 'bg-emerald-500'}`} 
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
        <span className={`text-xs font-black w-16 text-right ${isWarning ? 'text-amber-700' : 'text-blue-900'}`}>
          {current} (Real)
        </span>
      </div>
    </div>
  );
};

export default Dashboard;
