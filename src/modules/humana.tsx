// Temporarily disable TypeScript checking for this complex legacy module
// to allow incremental fixes (option B). Replace with proper types later.
// @ts-nocheck

import { useState } from "react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis 
} from "recharts";

const C = {
  bg: "#F8FAFC", card: "#FFFFFF", cardAlt: "#F5F0EA",
  accent: "#D4734A", accentLight: "#F2D9CC",
  green: "#5B9A6F", greenLight: "#D6EDDC",
  blue: "#5B8FB9", blueLight: "#D4E6F1",
  yellow: "#D4A94A", yellowLight: "#F5EDDA",
  red: "#C0392B", redLight: "#F5D4D0",
  text: "#1f1f1f", textMuted: "#4a4a4a",
  border: "#e2e8f0", shadow: "0 2px 16px rgba(59,47,47,0.06)",
};

/* ══════════════════════════════════════════════════════════════════
   DATOS POR AÑO
   ══════════════════════════════════════════════════════════════════ */

const YEARS = [2023, 2024, 2025, 2026];
const CURRENT_YEAR = 2026;

// Factores de escala basados en tendencia histórica
const YF = { 2023: 1.28, 2024: 1.12, 2025: 1.0, 2026: 0.30 };

const scale = (arr, f, key = "val") =>
  arr.map(d => ({ ...d, [key]: Math.max(0, Math.round(d[key] * f)) }));

const scalePie = (arr, f) =>
  arr.map(d => ({ ...d, value: Math.max(0, Math.round(d.value * f)) }));

// ── DATOS BASE (2025) ──
const baseAccidentesMes = [
  { mes: "Ene", val: 6 }, { mes: "Feb", val: 7 }, { mes: "Mar", val: 6 },
  { mes: "Abr", val: 5 }, { mes: "May", val: 5 }, { mes: "Jun", val: 3 },
  { mes: "Jul", val: 10 }, { mes: "Ago", val: 8 }, { mes: "Sep", val: 6 },
  { mes: "Oct", val: 9 }, { mes: "Nov", val: 11 }, { mes: "Dic", val: 2 },
];
const baseAccidentesArea = [
  { area: "Aprovisionamiento", val: 42 }, { area: "Serv. al Cliente", val: 12 },
  { area: "Ingeniería", val: 6 }, { area: "Operaciones", val: 4 },
  { area: "Ventas Corp", val: 4 }, { area: "Ventas Masivas", val: 4 },
  { area: "Mercadeo", val: 2 }, { area: "Auditoría", val: 1 },
  { area: "Compras", val: 1 }, { area: "Finanzas", val: 1 }, { area: "TI", val: 1 },
];
const baseTipoAccidente = [
  { name: "Trayecto", value: 33, color: C.accent },
  { name: "Resbalones/Caídas", value: 23, color: C.blue },
  { name: "Contacto Físico", value: 15, color: C.yellow },
  { name: "Sobreesfuerzo", value: 5, color: C.green },
  { name: "Tránsito Laboral", value: 2, color: C.textMuted },
];
const baseEnfermedadesMes = [
  { mes: "Ene", val: 0 }, { mes: "Feb", val: 7 }, { mes: "Mar", val: 1 },
  { mes: "Abr", val: 1 }, { mes: "May", val: 2 }, { mes: "Jun", val: 4 },
  { mes: "Jul", val: 3 }, { mes: "Ago", val: 1 }, { mes: "Sep", val: 6 },
  { mes: "Oct", val: 5 }, { mes: "Nov", val: 3 }, { mes: "Dic", val: 2 },
];
const baseEnfermedadesArea = [
  { area: "Aprovisionamiento", val: 15 }, { area: "Ventas Masivas", val: 5 },
  { area: "Serv. al Cliente", val: 4 }, { area: "Ventas Corp", val: 4 },
  { area: "Ingeniería", val: 3 }, { area: "TI", val: 3 },
  { area: "Compras", val: 1 }, { area: "Finanzas", val: 1 }, { area: "SICORP", val: 1 },
];
const baseEnfermedadesCategoria = [
  { name: "Musculo Esquelética", value: 19, color: C.accent },
  { name: "Neurológico", value: 15, color: C.blue },
  { name: "Neurológico (otro)", value: 3, color: C.yellow },
];
const baseEnfermedadesZona = [
  { name: "Metro", value: 33, color: C.blue },
  { name: "Norte", value: 3, color: C.green },
  { name: "Este", value: 1, color: C.yellow },
];
const baseCoeEventos = [
  { mes: "Mar", huracan: 0, tropical: 0, vaguada: 1 },
  { mes: "Abr", huracan: 0, tropical: 0, vaguada: 3 },
  { mes: "May", huracan: 0, tropical: 0, vaguada: 1 },
  { mes: "Jun", huracan: 0, tropical: 0, vaguada: 1 },
  { mes: "Jul", huracan: 0, tropical: 0, vaguada: 1 },
  { mes: "Ago", huracan: 0, tropical: 1, vaguada: 4 },
  { mes: "Sep", huracan: 1, tropical: 0, vaguada: 3 },
  { mes: "Oct", huracan: 0, tropical: 1, vaguada: 4 },
  { mes: "Nov", huracan: 0, tropical: 0, vaguada: 2 },
];
const baseCoeBoletines = [
  { mes: "Mar", val: 4 }, { mes: "Abr", val: 47 }, { mes: "May", val: 22 },
  { mes: "Jun", val: 0 }, { mes: "Jul", val: 9 }, { mes: "Ago", val: 30 },
  { mes: "Sep", val: 47 }, { mes: "Oct", val: 81 }, { mes: "Nov", val: 8 },
];

// Recortar para año parcial 2026 (solo Ene-Abr)
const sliceParcial = (arr) => arr.slice(0, 4);
const sliceCoeParcial = (arr) => arr.filter(d => ["Mar", "Abr"].includes(d.mes));

// Factor para área y tipos (derivado de los meses recortados)
const PARCIAL_F = 0.22;

// ── Vertientes por año ──
const VERTIENTES_BY_YEAR = {
  2023: [
    { id: "accidentes",  resultado: 40,  objetivo: 65, status: "critico",  mensaje: "Bajo la meta" },
    { id: "continuidad", resultado: 85,  objetivo: 90, status: "atencion", mensaje: "Cerca de meta" },
    { id: "emergencias", resultado: 92,  objetivo: 90, status: "exito",    mensaje: "Meta superada" },
    { id: "ambiental",   resultado: 90,  objetivo: 94, status: "atencion", mensaje: "Cerca de meta" },
  ],
  2024: [
    { id: "accidentes",  resultado: 45,  objetivo: 65, status: "critico",  mensaje: "Bajo la meta" },
    { id: "continuidad", resultado: 92,  objetivo: 94, status: "atencion", mensaje: "Cerca de meta" },
    { id: "emergencias", resultado: 96,  objetivo: 90, status: "exito",    mensaje: "Meta superada" },
    { id: "ambiental",   resultado: 95,  objetivo: 94, status: "exito",    mensaje: "Meta superada" },
  ],
  2025: [
    { id: "accidentes",  resultado: 50,  objetivo: 65, status: "atencion", mensaje: "Requiere atención" },
    { id: "continuidad", resultado: 100, objetivo: 94, status: "exito",    mensaje: "Meta superada" },
    { id: "emergencias", resultado: 100, objetivo: 90, status: "exito",    mensaje: "Meta superada" },
    { id: "ambiental",   resultado: 100, objetivo: 94, status: "exito",    mensaje: "Meta superada" },
  ],
  2026: [
    { id: "accidentes",  resultado: 55,  objetivo: 65, status: "atencion", mensaje: "En progreso" },
    { id: "continuidad", resultado: 30,  objetivo: 94, status: "atencion", mensaje: "En progreso" },
    { id: "emergencias", resultado: 100, objetivo: 90, status: "exito",    mensaje: "Meta superada" },
    { id: "ambiental",   resultado: 35,  objetivo: 94, status: "atencion", mensaje: "En progreso" },
  ],
};

const VERTIENTE_META = {
  accidentes:  { title: "Seguridad y Salud", subtitle: "Accidentes laborales", icon: "🛡️", color: C.accent },
  continuidad: { title: "Continuidad",       subtitle: "SGCN · BIA · Riesgo",  icon: "🔄", color: C.green  },
  emergencias: { title: "Emergencias",       subtitle: "COE · Brigadas",       icon: "🚨", color: C.blue   },
  ambiental:   { title: "Gestión Ambiental", subtitle: "Normas · 7 planes",    icon: "🌿", color: C.green  },
};

// ── KPIs por año ──
const KPIS_BY_YEAR = {
  2023: { fatalidades: 1, accidentes: 100, enfermedades: 48, brigadas: 55, brigadasPct: 80, atencionMedica: 26, primerosAux: 10, tpPerdido: 64, isoTotal: 65 },
  2024: { fatalidades: 0, accidentes: 87,  enfermedades: 42, brigadas: 62, brigadasPct: 90, atencionMedica: 22, primerosAux: 9,  tpPerdido: 56, isoTotal: 82 },
  2025: { fatalidades: 0, accidentes: 78,  enfermedades: 37, brigadas: 69, brigadasPct: 100, atencionMedica: 20, primerosAux: 8, tpPerdido: 50, isoTotal: 98 },
  2026: { fatalidades: 0, accidentes: 18,  enfermedades: 7,  brigadas: 69, brigadasPct: 100, atencionMedica: 5,  primerosAux: 2, tpPerdido: 12, isoTotal: 99 },
};

// ── ISO fases por año ──
const ISO_FASES_BY_YEAR = {
  2023: [{ fase: "Verificar", val: 68 }, { fase: "Hacer", val: 62 }, { fase: "Planear", val: 70 }, { fase: "Actuar", val: 58 }],
  2024: [{ fase: "Verificar", val: 88 }, { fase: "Hacer", val: 82 }, { fase: "Planear", val: 85 }, { fase: "Actuar", val: 78 }],
  2025: [{ fase: "Verificar", val: 100 }, { fase: "Hacer", val: 99 }, { fase: "Planear", val: 98 }, { fase: "Actuar", val: 97 }],
  2026: [{ fase: "Verificar", val: 100 }, { fase: "Hacer", val: 100 }, { fase: "Planear", val: 100 }, { fase: "Actuar", val: 99 }],
};

// ── Madurez SGCN ──
const madurezRadar = [
  { subject: "Inicial", 2023: 2, 2024: 3, 2025: 4, 2026: 4 },
  { subject: "Repetible", 2023: 2, 2024: 3, 2025: 4, 2026: 5 },
  { subject: "Definido", 2023: 1, 2024: 3, 2025: 5, 2026: 5 },
  { subject: "Gestionado", 2023: 1, 2024: 2, 2025: 3, 2026: 4 },
  { subject: "Optimizado", 2023: 1, 2024: 2, 2025: 3, 2026: 3 },
];

// ── Tareas BIA por año ──
const BIA_TASKS_BY_YEAR = {
  2023: [],
  2024: [
    { id: 1, task: "Diagnóstico inicial de procesos", inicio: "2/5/2024", fin: "3/10/2024", status: "Completado" },
    { id: "2", task: "Definición de metodología BIA", inicio: "3/15/2024", fin: "4/20/2024", status: "Completado" },
  ],
  2025: [
    { id: 1, task: "Establecer equipo de trabajo responsable del BIA", inicio: "11/12/2025", fin: "11/12/2025", status: "Completado" },
    { id: 2, task: "Revisar la metodología e instrumentos del BIA", inicio: "11/14/2025", fin: "11/17/2025", status: "Completado" },
    { id: 3, task: "Elaborar plan de trabajo", inicio: "11/18/2025", fin: "11/19/2025", status: "Completado" },
    { id: 4, task: "Convocar y coordinar sesiones con dueños de procesos", inicio: "11/19/2025", fin: "11/19/2025", status: "Completado" },
    { id: 5, task: "Realizar entrevistas o talleres con unidades de negocio", inicio: "11/19/2025", fin: "1/16/2026", status: "Completado" },
    { id: 6, task: "Consolidar la información recolectada", inicio: "12/20/2025", fin: "12/30/2025", status: "Completado" },
  ],
  2026: [
    { id: 1, task: "Validar información con el área involucrada", inicio: "1/1/2026", fin: "1/6/2026", status: "Completado" },
    { id: 2, task: "Analizar impactos cualitativos de la interrupción", inicio: "1/8/2026", fin: "1/9/2026", status: "Completado" },
    { id: 3, task: "Priorizar procesos críticos según impacto y tolerancia", inicio: "1/15/2026", fin: "1/20/2026", status: "Completado" },
    { id: 4, task: "Establecer dependencias internas y externas", inicio: "1/30/2026", fin: "2/4/2026", status: "Completado" },
    { id: 5, task: "Alinear resultados con estrategias de continuidad", inicio: "2/14/2026", fin: "2/22/2026", status: "En Proceso" },
    { id: 6, task: "Actualizar el BIA con resultados análisis COSC", inicio: "3/4/2026", fin: "3/13/2026", status: "Pendiente" },
    { id: 7, task: "Entrega formal BIA COSC", inicio: "3/9/2026", fin: "3/10/2026", status: "Pendiente" },
  ],
};

const BIA_PROGRESS_BY_YEAR = { 2023: 0, 2024: 30, 2025: 81, 2026: 92 };

// ── Riesgo tasks ──
const RIESGO_TASKS_2025 = [
  { id: 1, task: "Identificar procesos en la localidad", inicio: "4/8/2025", fin: "5/8/2025", progress: "0%", status: "Pendiente" },
  { id: 2, task: "Recolectar información previa (análisis, planos, organigrama)", inicio: "4/8/2025", fin: "8/8/2025", progress: "0%", status: "Pendiente" },
  { id: 3, task: "Recorrido físico por todas las áreas", inicio: "11/8/2025", fin: "12/8/2025", progress: "0%", status: "Pendiente" },
  { id: 4, task: "Levantar mapa preliminar de riesgos por zona", inicio: "13/8/2025", fin: "18/8/2025", progress: "0%", status: "Pendiente" },
  { id: 5, task: "Análisis y evaluación de riesgos", inicio: "19/8/2025", fin: "25/8/2025", progress: "0%", status: "Pendiente" },
  { id: 6, task: "Sesión con dueños de procesos (Tratamiento y mitigación)", inicio: "27/8/2025", fin: "1/9/2025", progress: "0%", status: "Pendiente" },
  { id: 7, task: "Elaborar informe técnico del análisis de riesgos", inicio: "2/9/2025", fin: "8/9/2025", progress: "0%", status: "Pendiente" },
  { id: 8, task: "Presentar informe a gerencia y dirección", inicio: "9/9/2025", fin: "15/9/2025", progress: "0%", status: "Pendiente" },
  { id: 9, task: "Incorporar observaciones en versión final", inicio: "16/9/2025", fin: "18/9/2025", progress: "0%", status: "Pendiente" },
  { id: 10, task: "Entregar informe final a áreas responsables", inicio: "22/9/2025", fin: "24/9/2025", progress: "0%", status: "Pendiente" },
  { id: 11, task: "Definir fecha de próxima revisión", inicio: "22/9/2025", fin: "24/9/2025", progress: "0%", status: "Pendiente" },
];

const RIESGO_TASKS_BY_YEAR = {
  2023: [],
  2024: [],
  2025: RIESGO_TASKS_2025,
  2026: RIESGO_TASKS_2025.map((t, i) => ({
    ...t,
    progress: i < 4 ? "100%" : i < 6 ? "50%" : "0%",
    status: i < 4 ? "Completado" : i < 6 ? "En Proceso" : "Pendiente",
  })),
};

// ── Planes ambientales ──
const PLANES_AMBIENTALES_BY_YEAR = {
  2023: 20, 2024: 35, 2025: 50, 2026: 65,
};
const PLANES_NAMES = [
  "Op. C&E Edificios Canales", "Op. C&E Edificios Red", "Almacén CTEC",
  "Recuperación de Activos", "Transportación", "Taller CTEC", "Distribución",
];

// ── Función centralizadora ──
function getDataForYear(year) {
  const f = YF[year];
  const isParcial = year === CURRENT_YEAR;

  return {
    accidentesMes: isParcial ? scale(sliceParcial(baseAccidentesMes), 0.9) : scale(baseAccidentesMes, f),
    accidentesArea: scale(baseAccidentesArea, isParcial ? PARCIAL_F : f),
    tipoAccidente: scalePie(baseTipoAccidente, isParcial ? PARCIAL_F : f),
    enfermedadesMes: isParcial ? scale(sliceParcial(baseEnfermedadesMes), 0.9) : scale(baseEnfermedadesMes, f),
    enfermedadesArea: scale(baseEnfermedadesArea, isParcial ? PARCIAL_F : f),
    enfermedadesCategoria: scalePie(baseEnfermedadesCategoria, isParcial ? PARCIAL_F : f),
    enfermedadesZona: scalePie(baseEnfermedadesZona, isParcial ? PARCIAL_F : f),
    coeEventos: isParcial ? sliceCoeParcial(baseCoeEventos) : baseCoeEventos,
    coeBoletines: isParcial ? sliceCoeParcial(baseCoeBoletines) : scale(baseCoeBoletines, f),
    isoFases: ISO_FASES_BY_YEAR[year],
    vertientes: VERTIENTES_BY_YEAR[year],
    kpis: KPIS_BY_YEAR[year],
    biaTasks: BIA_TASKS_BY_YEAR[year],
    biaProgress: BIA_PROGRESS_BY_YEAR[year],
    riesgoTasks: RIESGO_TASKS_BY_YEAR[year],
    planProgress: PLANES_AMBIENTALES_BY_YEAR[year],
    isParcial,
  };
}

/* ══════════════════════════════════════════════════════════════════
   CONSTANTES UI
   ══════════════════════════════════════════════════════════════════ */

const sections = [
  { id: "resumen", label: "Resumen", icon: "📊" },
  { id: "accidentes", label: "Accidentes", icon: "🛡️" },
  { id: "iso", label: "ISO 45001", icon: "📋" },
  { id: "continuidad", label: "Continuidad", icon: "🔄" },
  { id: "emergencias", label: "Emergencias", icon: "🚨" },
  { id: "ambiental", label: "Ambiental", icon: "🌿" },
];

const ts = { borderRadius: 12, border: "none", boxShadow: C.shadow };

/* ══════════════════════════════════════════════════════════════════
   COMPONENTES REUTILIZABLES
   ══════════════════════════════════════════════════════════════════ */

function GaugeSimple({ value, max = 100, label, color = C.accent, size = 140 }) {
  const pct = Math.min(value / max, 1);
  const r = (size - 20) / 2;
  const circ = Math.PI * r;
  return (
    <div style={{ textAlign: "center" }}>
      <svg width={size} height={size / 2 + 18} viewBox={`0 0 ${size} ${size / 2 + 18}`}>
        <path d={`M 10,${size / 2 + 8} A ${r},${r} 0 0 1 ${size - 10},${size / 2 + 8}`}
          fill="none" stroke={C.border} strokeWidth="10" strokeLinecap="round" />
        <path d={`M 10,${size / 2 + 8} A ${r},${r} 0 0 1 ${size - 10},${size / 2 + 8}`}
          fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - pct)}
          style={{ transition: "stroke-dashoffset 1s ease" }} />
        <text x={size / 2} y={size / 2} textAnchor="middle"
          style={{ fontSize: size * 0.22, fontWeight: 700, fill: C.text, fontFamily: "'Outfit',sans-serif" }}>
          {value}%
        </text>
      </svg>
      <div style={{ fontSize: 13, color: C.textMuted, marginTop: 2, fontWeight: 500 }}>{label}</div>
    </div>
  );
}

function KPICard({ title, value, subtitle, color = C.accent, icon, compact }) {
  return (
    <div style={{
      background: C.card, borderRadius: 16, padding: compact ? "14px 16px" : "20px 22px", boxShadow: C.shadow,
      borderLeft: `4px solid ${color}`, flex: "1 1 160px", minWidth: compact ? 140 : 160,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
        {icon && <span style={{ fontSize: compact ? 20 : 24 }}>{icon}</span>}
        <span style={{ fontSize: compact ? 12 : 13, color: C.text, fontWeight: 600, lineHeight: 1.3 }}>{title}</span>
      </div>
      <div style={{ fontSize: compact ? 26 : 32, fontWeight: 700, color, lineHeight: 1.1 }}>{value}</div>
      {subtitle && <div style={{ fontSize: 12, color: C.text, marginTop: 3, fontWeight: 600 }}>{subtitle}</div>}
    </div>
  );
}

function Card({ children, title, style = {} }) {
  return (
    <div style={{ background: C.card, borderRadius: 16, boxShadow: C.shadow, overflow: "hidden", ...style }}>
      {title && <div style={{ padding: "12px 18px", borderBottom: `1px solid ${C.border}`, fontSize: 15, fontWeight: 600, color: C.text }}>{title}</div>}
      <div style={{ padding: "16px 18px" }}>{children}</div>
    </div>
  );
}

function StatusBadge({ status }) {
  const m = { Completado: { bg: C.greenLight, c: C.green }, "En Proceso": { bg: C.yellowLight, c: C.yellow }, Pendiente: { bg: C.redLight, c: C.red } };
  const s = m[status] || m.Pendiente;
  return <span style={{ background: s.bg, color: s.c, padding: "3px 10px", borderRadius: 20, fontSize: 12, fontWeight: 600, whiteSpace: "nowrap" }}>{status}</span>;
}

function ProgressBar({ value, max = 100, color = C.green, height = 10 }) {
  return (
    <div style={{ background: C.border, borderRadius: height, height, overflow: "hidden", width: "100%" }}>
      <div style={{ height: "100%", borderRadius: height, background: color, width: `${Math.min((value / max) * 100, 100)}%`, transition: "width 1s ease" }} />
    </div>
  );
}

function TabBar({ tabs, active, onChange }) {
  return (
    <div style={{ display: "flex", gap: 6, background: C.cardAlt, borderRadius: 12, padding: 4, overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
      {tabs.map(t => (
        <button key={t.id} onClick={() => onChange(t.id)} style={{
          padding: "10px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
          fontFamily: "inherit", whiteSpace: "nowrap", transition: "all 0.2s",
          background: active === t.id ? C.card : "transparent", color: active === t.id ? C.accent : C.textMuted,
          boxShadow: active === t.id ? C.shadow : "none",
        }}>{t.label}</button>
      ))}
    </div>
  );
}

function ResponsiveGrid({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, 340px), 1fr))`, gap: 16 }}>{children}</div>;
}

function ScrollTable({ headers, rows }) {
  return (
    <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch", margin: "0 -18px", padding: "0 18px" }}>
      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 4px", fontSize: 13, minWidth: 500 }}>
        <thead>
          <tr>{headers.map(h => <th key={h} style={{ textAlign: "left", padding: "6px 10px", color: C.text, fontWeight: 700, fontSize: 12, whiteSpace: "nowrap" }}>{h}</th>)}</tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

function PieLegend({ data }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {data.map((t, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 13 }}>
          <div style={{ width: 10, height: 10, borderRadius: 3, background: t.color, flexShrink: 0 }} />
          <span style={{ color: C.text }}>{t.name}</span>
          <span style={{ marginLeft: "auto", fontWeight: 700 }}>{t.value}</span>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div style={{
      padding: "40px 20px", textAlign: "center", color: C.textMuted,
      background: C.cardAlt, borderRadius: 12,
    }}>
      <div style={{ fontSize: 36, marginBottom: 10 }}>📭</div>
      <div style={{ fontSize: 14, fontWeight: 600 }}>{message}</div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   FILTRO DE AÑO – DROPDOWN DINÁMICO
   ══════════════════════════════════════════════════════════════════ */
function YearDropdown({ year, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div style={{ position: "relative", flexShrink: 0, zIndex: 200 }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        onBlur={() => setTimeout(() => setIsOpen(false), 150)}
        style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "9px 16px", borderRadius: 10, border: "none",
          cursor: "pointer", fontSize: 14, fontWeight: 700,
          fontFamily: "inherit", whiteSpace: "nowrap",
          background: C.accent, color: "#fff",
          boxShadow: `0 2px 8px ${C.accentLight}`,
          transition: "all 0.2s"
        }}
      >
        <span>📅 {year}</span>
        <span style={{ 
          fontSize: 10, 
          transition: "transform 0.2s", 
          transform: isOpen ? "rotate(180deg)" : "rotate(0deg)" 
        }}>▼</span>
      </button>

      {isOpen && (
        <div style={{
          position: "absolute", top: "100%", left: 0, marginTop: 6,
          background: C.card, borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.15)",
          border: `1px solid ${C.border}`, padding: 6,
          display: "flex", flexDirection: "column", gap: 4, minWidth: 130
        }}>
          {YEARS.map(y => (
            <button key={y} onMouseDown={() => { onChange(y); setIsOpen(false); }}
              style={{
                padding: "8px 12px", borderRadius: 6, border: "none",
                background: y === year ? C.accentLight : "transparent",
                color: y === year ? C.accent : C.text,
                fontWeight: y === year ? 700 : 500, fontSize: 13,
                textAlign: "left", cursor: "pointer", fontFamily: "inherit",
                display: "flex", alignItems: "center", justifyContent: "space-between",
                transition: "background 0.2s"
              }}>
              {y}
              {y === CURRENT_YEAR && (
                <span style={{ 
                  fontSize: 9, background: C.yellowLight, color: "#8a6d1f", 
                  padding: "2px 5px", borderRadius: 4, fontWeight: 800 
                }}>ACTUAL</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   VISTAS
   ══════════════════════════════════════════════════════════════════ */

function ResumenView({ onNavigate, year }) {
  const d = getDataForYear(year);

  const vertientes = d.vertientes.map(v => ({ ...VERTIENTE_META[v.id], ...v }));

  const getStatusStyle = (status) => ({
    exito:    { bg: C.greenLight,  text: C.green,   emoji: "✅" },
    atencion: { bg: C.yellowLight, text: "#8a6d1f", emoji: "⚠️" },
    critico:  { bg: C.redLight,    text: C.red,     emoji: "🔴" },
  }[status] || { bg: C.yellowLight, text: "#8a6d1f", emoji: "⚠️" });

  const promedio = Math.round(vertientes.reduce((acc, v) => acc + v.resultado, 0) / vertientes.length);
  const exitos = vertientes.filter(v => v.status === "exito").length;

  const kpisCriticos = [
    { icon: "✅", value: d.kpis.fatalidades, label: "Fatalidades", sub: d.kpis.fatalidades === 0 ? "Meta cumplida" : "Bajo meta", color: d.kpis.fatalidades === 0 ? C.green : C.red, target: "accidentes" },
    { icon: "⚠️", value: d.kpis.accidentes, label: "Accidentes", sub: `Año ${year}${d.isParcial ? " (parcial)" : ""}`, color: C.accent, target: "accidentes" },
    { icon: "🏥", value: d.kpis.enfermedades, label: "Enfermedades", sub: "Reportadas", color: C.yellow, target: "accidentes" },
    { icon: "🚒", value: d.kpis.brigadas, label: "Brigadas", sub: `${d.kpis.brigadasPct}% activas`, color: C.green, target: "emergencias" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>

      {/* ─── HERO ─── */}
      <div style={{
        background: `linear-gradient(135deg, ${C.greenLight}, ${C.blueLight})`,
        borderRadius: 20, padding: "22px 24px",
        display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap",
      }}>
        <div style={{
          width: 104, height: 104, borderRadius: "50%",
          background: C.card, display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 4px 16px rgba(0,0,0,0.08)", flexShrink: 0,
          border: `4px solid ${promedio >= 80 ? C.green : promedio >= 50 ? C.yellow : C.accent}`,
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: promedio >= 80 ? C.green : promedio >= 50 ? C.yellow : C.accent, lineHeight: 1 }}>{promedio}%</div>
            <div style={{ fontSize: 10, color: C.textMuted, marginTop: 3, fontWeight: 600, letterSpacing: 0.5 }}>GLOBAL</div>
          </div>
        </div>
        <div style={{ flex: 1, minWidth: 220 }}>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: C.text, margin: 0, lineHeight: 1.2 }}>
            Desempeño General {year}
            {d.isParcial && <span style={{ fontSize: 13, fontWeight: 600, color: "#8a6d1f", background: C.yellowLight, padding: "3px 8px", borderRadius: 6, marginLeft: 10, verticalAlign: "middle" }}>EN CURSO</span>}
          </h2>
          <p style={{ fontSize: 16, color: C.textMuted, margin: "8px 0 0", lineHeight: 1.4 }}>
            <strong style={{ color: C.green }}>{exitos} de {vertientes.length}</strong> vertientes {d.isParcial ? "van superando" : "superaron"} su meta.
          </p>
        </div>
      </div>

      {/* ─── Instrucción ─── */}
      <div style={{
        fontSize: 14, color: C.textMuted, fontWeight: 600,
        display: "flex", alignItems: "center", gap: 8, padding: "4px 4px 0",
      }}>
        <span style={{ fontSize: 18 }}>👆</span>
        <span>Toca una dona para ver el detalle completo</span>
      </div>

      {/* ─── 4 DONAS CLICKEABLES ─── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
        gap: 14,
      }}>
        {vertientes.map((v) => {
          const s = getStatusStyle(v.status);
          const donutData = [
            { name: "Logrado", value: v.resultado },
            { name: "Restante", value: Math.max(0, 100 - v.resultado) },
          ];
          return (
            <button key={v.id} onClick={() => onNavigate(v.id)} className="resumen-card" style={{
              background: C.card, border: "none", borderRadius: 18,
              padding: "18px 16px", cursor: "pointer",
              boxShadow: C.shadow, fontFamily: "inherit",
              transition: "transform 0.25s ease, box-shadow 0.25s ease",
              borderTop: `4px solid ${v.color}`,
              display: "flex", flexDirection: "column", alignItems: "center", gap: 10,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%" }}>
                <div style={{ fontSize: 28, lineHeight: 1 }}>{v.icon}</div>
                <div style={{ flex: 1, textAlign: "left" }}>
                  <div style={{ fontSize: 15, fontWeight: 700, color: C.text, lineHeight: 1.2 }}>{v.title}</div>
                  <div style={{ fontSize: 12, color: C.textMuted, marginTop: 2 }}>{v.subtitle}</div>
                </div>
              </div>

              <div style={{ position: "relative", width: "100%", height: 160 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={donutData} dataKey="value" cx="50%" cy="50%"
                      innerRadius={52} outerRadius={72}
                      startAngle={90} endAngle={-270}
                      strokeWidth={0} isAnimationActive={true}>
                      <Cell fill={v.color} />
                      <Cell fill={C.border} />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div style={{
                  position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  pointerEvents: "none",
                }}>
                  <div style={{ fontSize: 34, fontWeight: 800, color: v.color, lineHeight: 1 }}>{v.resultado}%</div>
                  <div style={{ fontSize: 11, color: C.textMuted, marginTop: 3, fontWeight: 600 }}>meta {v.objetivo}%</div>
                </div>
              </div>

              <div style={{
                background: s.bg, color: s.text, padding: "6px 12px",
                borderRadius: 20, fontSize: 12, fontWeight: 700,
                display: "inline-flex", alignItems: "center", gap: 6,
              }}>
                <span style={{ fontSize: 14 }}>{s.emoji}</span>
                <span>{v.mensaje}</span>
              </div>

              <div style={{
                fontSize: 13, color: v.color, fontWeight: 700,
                display: "flex", alignItems: "center", gap: 4,
              }}>
                Ver detalle <span style={{ fontSize: 16 }}>→</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* ─── MINI-GRÁFICAS ─── */}
      <ResponsiveGrid>
        <Card title={`Accidentes por mes · ${year}${d.isParcial ? " (parcial)" : ""}`}>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={d.accidentesMes} barSize={14}
              onClick={() => onNavigate("accidentes")} style={{ cursor: "pointer" }}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
              <XAxis dataKey="mes" tick={{ fill: C.textMuted, fontSize: 11 }} />
              <YAxis tick={{ fill: C.textMuted, fontSize: 11 }} />
              <Tooltip contentStyle={ts} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
              <Bar dataKey="val" name="Accidentes" fill={C.accent} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <button onClick={() => onNavigate("accidentes")} style={{
            marginTop: 4, background: "none", border: "none", color: C.accent,
            fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            padding: 0, display: "flex", alignItems: "center", gap: 4,
          }}>Ver detalle <span>→</span></button>
        </Card>
        <Card title="Tipo de accidente">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <ResponsiveContainer width="100%" height={170} minWidth={150}>
              <PieChart onClick={() => onNavigate("accidentes")} style={{ cursor: "pointer" }}>
                <Pie data={d.tipoAccidente} dataKey="value" cx="50%" cy="50%"
                  outerRadius={65} innerRadius={38} paddingAngle={3} strokeWidth={0}>
                  {d.tipoAccidente.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip contentStyle={ts} />
              </PieChart>
            </ResponsiveContainer>
            <PieLegend data={d.tipoAccidente} />
          </div>
          <button onClick={() => onNavigate("accidentes")} style={{
            marginTop: 6, background: "none", border: "none", color: C.accent,
            fontWeight: 700, fontSize: 13, cursor: "pointer", fontFamily: "inherit",
            padding: 0, display: "flex", alignItems: "center", gap: 4,
          }}>Ver detalle <span>→</span></button>
        </Card>
      </ResponsiveGrid>

      {/* ─── KPIs CRÍTICOS ─── */}
      <div style={{ fontSize: 14, color: C.textMuted, fontWeight: 600, marginTop: 4, padding: "0 4px" }}>
        Indicadores clave de {year}
      </div>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 150px), 1fr))",
        gap: 12,
      }}>
        {kpisCriticos.map((k, i) => (
          <button key={i} onClick={() => onNavigate(k.target)} className="resumen-kpi" style={{
            background: C.card, border: "none", borderRadius: 14,
            padding: "16px 14px", boxShadow: C.shadow, textAlign: "center",
            cursor: "pointer", fontFamily: "inherit",
            transition: "transform 0.2s ease, box-shadow 0.2s ease",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
          }}>
            <div style={{ fontSize: 30, lineHeight: 1 }}>{k.icon}</div>
            <div style={{ fontSize: 36, fontWeight: 800, color: k.color, lineHeight: 1, marginTop: 4 }}>{k.value}</div>
            <div style={{ fontSize: 14, color: C.text, fontWeight: 700, marginTop: 3 }}>{k.label}</div>
            <div style={{ fontSize: 11, color: C.textMuted }}>{k.sub}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function AccidentesView({ year }) {
  const [tab, setTab] = useState("acc");
  const d = getDataForYear(year);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <TabBar tabs={[{ id: "acc", label: "Accidentes Laborales" }, { id: "enf", label: "Enfermedades" }]} active={tab} onChange={setTab} />
      {tab === "acc" ? (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <KPICard title="Fatalidades" value={d.kpis.fatalidades} subtitle="Obj: 0" color={d.kpis.fatalidades === 0 ? C.green : C.red} icon={d.kpis.fatalidades === 0 ? "✅" : "🔴"} compact />
            <KPICard title={`Accidentes ${year}`} value={d.kpis.accidentes} subtitle={`T. Perdido: ${d.kpis.tpPerdido}`} color={C.accent} icon="⚠️" compact />
            <KPICard title="Obj AT-TP" value={d.kpis.tpPerdido} subtitle="Meta: ≤ 65" color={C.blue} icon="🎯" compact />
            <KPICard title="Atenc. Médica" value={d.kpis.atencionMedica} subtitle={`Prim. Aux: ${d.kpis.primerosAux}`} color={C.yellow} icon="🏥" compact />
          </div>
          <ResponsiveGrid>
            <Card title={`Accidentes por Mes (${year})`}>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={d.accidentesMes} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                  <XAxis dataKey="mes" tick={{ fill: C.textMuted, fontSize: 12 }} />
                  <YAxis tick={{ fill: C.textMuted, fontSize: 12 }} />
                  <Tooltip contentStyle={ts} />
                  <Bar dataKey="val" name="Accidentes" fill={C.blue} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card title="Tipo de Accidente">
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <ResponsiveContainer width="100%" height={200} minWidth={180}>
                  <PieChart>
                    <Pie data={d.tipoAccidente} dataKey="value" cx="50%" cy="50%" outerRadius={75} innerRadius={42} paddingAngle={3} strokeWidth={0}>
                      {d.tipoAccidente.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={ts} />
                  </PieChart>
                </ResponsiveContainer>
                <PieLegend data={d.tipoAccidente} />
              </div>
            </Card>
          </ResponsiveGrid>
          <Card title="Accidentes por Área">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={d.accidentesArea} layout="vertical" barSize={16}>
                <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                <XAxis type="number" tick={{ fill: C.textMuted, fontSize: 12 }} />
                <YAxis dataKey="area" type="category" width={120} tick={{ fill: C.textMuted, fontSize: 11 }} />
                <Tooltip contentStyle={ts} />
                <Bar dataKey="val" name="Accidentes" fill={C.accent} radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </>
      ) : (
        <>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <KPICard title={`Enfermedades ${year}`} value={d.kpis.enfermedades} subtitle={d.isParcial ? "(parcial)" : "Año completo"} color={C.yellow} icon="🏥" compact />
            <KPICard title="Aplicó Reporte" value={Math.round(d.kpis.enfermedades * 0.55)} subtitle={`No Aplicó: ${d.kpis.enfermedades - Math.round(d.kpis.enfermedades * 0.55)}`} color={C.blue} icon="📝" compact />
          </div>
          <ResponsiveGrid>
            <Card title={`Enfermedades por Mes (${year})`}>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={d.enfermedadesMes} barSize={20}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                  <XAxis dataKey="mes" tick={{ fill: C.textMuted, fontSize: 12 }} />
                  <YAxis tick={{ fill: C.textMuted, fontSize: 12 }} />
                  <Tooltip contentStyle={ts} />
                  <Bar dataKey="val" name="Enfermedades" fill={C.yellow} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card title="Categoría">
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <ResponsiveContainer width="100%" height={190} minWidth={180}>
                  <PieChart>
                    <Pie data={d.enfermedadesCategoria} dataKey="value" cx="50%" cy="50%" outerRadius={70} innerRadius={40} paddingAngle={3} strokeWidth={0}>
                      {d.enfermedadesCategoria.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={ts} />
                  </PieChart>
                </ResponsiveContainer>
                <PieLegend data={d.enfermedadesCategoria} />
              </div>
            </Card>
          </ResponsiveGrid>
          <ResponsiveGrid>
            <Card title="Por Área">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={d.enfermedadesArea} layout="vertical" barSize={14}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                  <XAxis type="number" tick={{ fill: C.textMuted, fontSize: 12 }} />
                  <YAxis dataKey="area" type="category" width={120} tick={{ fill: C.textMuted, fontSize: 11 }} />
                  <Tooltip contentStyle={ts} />
                  <Bar dataKey="val" name="Enfermedades" fill={C.yellow} radius={[0, 5, 5, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card title="Distribución por Zona">
              <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <ResponsiveContainer width="100%" height={190} minWidth={180}>
                  <PieChart>
                    <Pie data={d.enfermedadesZona} dataKey="value" cx="50%" cy="50%" outerRadius={70} innerRadius={40} paddingAngle={3} strokeWidth={0}>
                      {d.enfermedadesZona.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip contentStyle={ts} />
                  </PieChart>
                </ResponsiveContainer>
                <PieLegend data={d.enfermedadesZona} />
              </div>
            </Card>
          </ResponsiveGrid>
        </>
      )}
    </div>
  );
}

function ISOView({ year }) {
  const d = getDataForYear(year);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: `linear-gradient(135deg, ${C.greenLight}, ${C.blueLight})`, borderRadius: 18, padding: "24px 22px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text, margin: 0 }}>ISO 45001:2018 – Sistema de Gestión SST · {year}</h2>
        <p style={{ color: C.textMuted, margin: "6px 0 0", fontSize: 14 }}>Implementación del Sistema de Gestión de la Seguridad y Salud en el Trabajo</p>
      </div>
      <div style={{ display: "flex", justifyContent: "center" }}>
        <GaugeSimple value={d.kpis.isoTotal} label="Avance Total" color={d.kpis.isoTotal >= 90 ? C.green : d.kpis.isoTotal >= 70 ? C.yellow : C.accent} size={160} />
      </div>
      <Card title="% Avance por Fase PHVA">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={d.isoFases} barSize={50}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="fase" tick={{ fill: C.text, fontSize: 14, fontWeight: 600 }} />
            <YAxis domain={[0, 100]} tick={{ fill: C.textMuted, fontSize: 12 }} />
            <Tooltip contentStyle={ts} />
            <Bar dataKey="val" name="% Avance" radius={[8, 8, 0, 0]}>
              {d.isoFases.map((e, i) => <Cell key={i} fill={e.val >= 95 ? C.green : e.val >= 75 ? C.blue : e.val >= 50 ? C.yellow : C.accent} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function ContinuidadView({ year }) {
  const [sub, setSub] = useState("sgcn");
  const d = getDataForYear(year);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: `linear-gradient(135deg, ${C.blueLight}, ${C.greenLight})`, borderRadius: 18, padding: "24px 22px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text, margin: 0 }}>Continuidad de Negocio (V2) · {year}</h2>
        <p style={{ color: C.textMuted, margin: "6px 0 0", fontSize: 14 }}>SGCN · BIA · Análisis de Riesgo · Estrategias CN</p>
      </div>
      <TabBar tabs={[
        { id: "sgcn", label: "SGCN Madurez" }, { id: "marco", label: "Marco Estratégico" },
        { id: "bia", label: "BIA" }, { id: "riesgo", label: "Análisis Riesgo" },
      ]} active={sub} onChange={setSub} />

      {sub === "sgcn" && (<>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <KPICard title={`Objetivo ${year}`} value={`${d.vertientes.find(v => v.id === "continuidad").objetivo}%`} color={C.blue} icon="🎯" compact />
          <KPICard title={`Resultado ${year}`} value={`${d.vertientes.find(v => v.id === "continuidad").resultado}%`} color={d.vertientes.find(v => v.id === "continuidad").status === "exito" ? C.green : C.yellow} icon={d.vertientes.find(v => v.id === "continuidad").status === "exito" ? "✅" : "⏳"} compact />
        </div>
        <ResponsiveGrid>
          <Card title="Nivel de Madurez (evolución)">
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={madurezRadar}>
                <PolarGrid stroke={C.border} />
                <PolarAngleAxis dataKey="subject" tick={{ fill: C.text, fontSize: 11 }} />
                <PolarRadiusAxis domain={[0, 5]} tick={{ fill: C.textMuted, fontSize: 10 }} />
                <Radar name="2023" dataKey="2023" stroke={C.yellow} fill={C.yellow} fillOpacity={year === 2023 ? 0.4 : 0.08} strokeWidth={year === 2023 ? 3 : 1.5} />
                <Radar name="2024" dataKey="2024" stroke={C.accent} fill={C.accent} fillOpacity={year === 2024 ? 0.4 : 0.08} strokeWidth={year === 2024 ? 3 : 1.5} />
                <Radar name="2025" dataKey="2025" stroke={C.blue} fill={C.blue} fillOpacity={year === 2025 ? 0.4 : 0.08} strokeWidth={year === 2025 ? 3 : 1.5} />
                <Radar name="2026" dataKey="2026" stroke={C.green} fill={C.green} fillOpacity={year === 2026 ? 0.4 : 0.08} strokeWidth={year === 2026 ? 3 : 1.5} />
                <Tooltip contentStyle={ts} />
              </RadarChart>
            </ResponsiveContainer>
            <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 6, flexWrap: "wrap" }}>
              {[{ y: "2023", c: C.yellow }, { y: "2024", c: C.accent }, { y: "2025", c: C.blue }, { y: "2026", c: C.green }].map(l => (
                <div key={l.y} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, opacity: String(year) === l.y ? 1 : 0.5, fontWeight: String(year) === l.y ? 700 : 500 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 3, background: l.c }} /><span>{l.y}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Criterios – Estado actual">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { n: 1, desc: "Equipo dedicado a continuidad de negocio", prog: year >= 2024 ? "100%" : "70%" },
                { n: 2, desc: "Proceso formal de gestión de cambios", prog: year >= 2023 ? "100%" : "80%" },
                { n: 3, desc: "Análisis de impacto detallado", prog: year >= 2025 ? "100%" : year === 2024 ? "50%" : "0%" },
              ].map((c, i) => (
                <div key={i} style={{ background: C.cardAlt, borderRadius: 10, padding: "12px 14px" }}>
                  <div style={{ fontWeight: 600, fontSize: 13, color: C.text, marginBottom: 3 }}>#{c.n} {c.desc}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: C.textMuted }}>
                    <span>Progreso: <b style={{ color: c.prog === "100%" ? C.green : C.yellow }}>{c.prog}</b></span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </ResponsiveGrid>
      </>)}

      {sub === "marco" && (<>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <KPICard title="Objetivo" value="100%" color={C.blue} icon="🎯" compact />
          <KPICard title={`Resultado ${year}`} value={`${Math.round((d.biaProgress + (year >= 2025 ? 0 : 0)) / 3)}%`} subtitle="Promedio componentes" color={C.yellow} icon="📐" compact />
        </div>
        <Card title="Componentes del Marco Estratégico">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { name: "BIA (Análisis Impacto Negocio)", icon: "📋", progress: d.biaProgress },
              { name: "Análisis de Riesgo", icon: "🔍", progress: year === 2026 ? 30 : year === 2025 ? 0 : 0 },
              { name: "Estrategias CN", icon: "💡", progress: year === 2026 ? 15 : 0 },
            ].map((item, i) => (
              <div key={i} style={{ background: C.cardAlt, borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 26 }}>{item.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: C.text, marginBottom: 5 }}>{item.name}</div>
                  <ProgressBar value={item.progress} color={item.progress > 50 ? C.green : item.progress > 0 ? C.yellow : C.accent} />
                </div>
                <span style={{ fontWeight: 700, fontSize: 16, color: item.progress > 50 ? C.green : item.progress > 0 ? C.yellow : C.accent }}>{item.progress}%</span>
              </div>
            ))}
          </div>
        </Card>
      </>)}

      {sub === "bia" && (<>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <KPICard title="Progreso BIA" value={`${d.biaProgress}%`} subtitle="Alcance: COSC" color={C.blue} icon="📊" compact />
          <KPICard title="Tareas" value={d.biaTasks.length} subtitle={`${d.biaTasks.filter(t => t.status === "Completado").length} completadas`} color={C.green} icon="✅" compact />
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}><GaugeSimple value={d.biaProgress} label="Progreso BIA" color={d.biaProgress >= 80 ? C.green : d.biaProgress >= 50 ? C.blue : C.yellow} size={140} /></div>
        <Card title={`Tareas BIA · ${year}`}>
          {d.biaTasks.length === 0 ? (
            <EmptyState message={`No hay tareas registradas para ${year}`} />
          ) : (
            <ScrollTable headers={["#", "Tarea", "Inicio", "Fin", "Estatus"]}
              rows={d.biaTasks.map((t, i) => (
                <tr key={t.id} style={{ background: i % 2 === 0 ? C.cardAlt : C.card }}>
                  <td style={{ padding: "8px 10px", fontWeight: 600, color: C.textMuted, borderRadius: "6px 0 0 6px", width: 28 }}>{t.id}</td>
                  <td style={{ padding: "8px 10px", color: C.text }}>{t.task}</td>
                  <td style={{ padding: "8px 10px", color: C.textMuted, whiteSpace: "nowrap" }}>{t.inicio}</td>
                  <td style={{ padding: "8px 10px", color: C.textMuted, whiteSpace: "nowrap" }}>{t.fin}</td>
                  <td style={{ padding: "8px 10px", borderRadius: "0 6px 6px 0" }}><StatusBadge status={t.status} /></td>
                </tr>
              ))} />
          )}
        </Card>
      </>)}

      {sub === "riesgo" && (<>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          <KPICard title="Objetivo" value="100%" color={C.blue} icon="🎯" compact />
          <KPICard title={`Resultado ${year}`} value={`${year === 2026 ? 30 : 0}%`} subtitle={year === 2026 ? "En progreso" : "Pendiente"} color={year === 2026 ? C.yellow : C.red} icon={year === 2026 ? "⏳" : "⏸️"} compact />
          <KPICard title="Localidad" value="1" subtitle="Edif. Corporativo" color={C.accent} icon="🏢" compact />
        </div>
        <Card title="Plan de Acción – Localidad Crítica">
          {d.riesgoTasks.length === 0 ? (
            <EmptyState message={`No hay tareas registradas para ${year}`} />
          ) : (
            <ScrollTable headers={["#", "Plan de Acción", "Inicio", "Fin", "Prog.", "Estatus"]}
              rows={d.riesgoTasks.map((t, i) => (
                <tr key={t.id} style={{ background: i % 2 === 0 ? C.cardAlt : C.card }}>
                  <td style={{ padding: "7px 10px", fontWeight: 600, color: C.textMuted, borderRadius: "6px 0 0 6px", width: 28 }}>{t.id}</td>
                  <td style={{ padding: "7px 10px", color: C.text }}>{t.task}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, whiteSpace: "nowrap" }}>{t.inicio}</td>
                  <td style={{ padding: "7px 10px", color: C.textMuted, whiteSpace: "nowrap" }}>{t.fin}</td>
                  <td style={{ padding: "7px 10px", color: C.accent, fontWeight: 600 }}>{t.progress}</td>
                  <td style={{ padding: "7px 10px", borderRadius: "0 6px 6px 0" }}><StatusBadge status={t.status} /></td>
                </tr>
              ))} />
          )}
        </Card>
      </>)}
    </div>
  );
}

function EmergenciasView({ year }) {
  const d = getDataForYear(year);
  const totalEventos = d.coeEventos.reduce((a, e) => a + e.huracan + e.tropical + e.vaguada, 0);
  const totalBoletines = d.coeBoletines.reduce((a, b) => a + b.val, 0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: `linear-gradient(135deg, ${C.yellowLight}, ${C.accentLight})`, borderRadius: 18, padding: "24px 22px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text, margin: 0 }}>Prevención, Respuesta y COE Claro (V3) · {year}</h2>
        <p style={{ color: C.textMuted, margin: "6px 0 0", fontSize: 14 }}>Programa Corporativo de Emergencias y Protección Contra Incendio</p>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <KPICard title="Eventos" value={totalEventos} color={C.accent} icon="🌀" compact />
        <KPICard title="Boletines" value={totalBoletines} color={C.blue} icon="📨" compact />
        <KPICard title="Activación COE" value="0" subtitle="Sin activaciones" color={C.green} icon="✅" compact />
        <KPICard title={`${d.kpis.brigadas} Brigadas`} value={`${d.kpis.brigadasPct}%`} subtitle="Obj: 90%" color={d.kpis.brigadasPct >= 90 ? C.green : C.yellow} icon="🚒" compact />
      </div>
      <ResponsiveGrid>
        <Card title="Programas de Prevención">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {[
              { name: "Prog. Corporativo Emergencias", result: Math.min(100, 80 + (year - 2023) * 7), min: 85, obj: 90 },
              { name: "Prevención de Incendios", result: Math.min(100, 82 + (year - 2023) * 5), min: 90, obj: 95 },
            ].map((p, i) => (
              <div key={i} style={{ background: C.cardAlt, borderRadius: 12, padding: 14 }}>
                <div style={{ fontWeight: 600, fontSize: 14, color: C.text, marginBottom: 8 }}>{p.name}</div>
                <ProgressBar value={p.result} color={p.result >= p.obj ? C.green : C.yellow} />
                <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px", marginTop: 8, fontSize: 12, color: C.textMuted }}>
                  <span>Res: <b style={{ color: p.result >= p.obj ? C.green : C.yellow }}>{p.result}%</b></span>
                  <span>Mín: {p.min}% · OBJ: {p.obj}%</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
        <Card title="Eventos Meteorológicos">
          {d.coeEventos.length === 0 ? <EmptyState message="Sin datos" /> : (
            <>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={d.coeEventos} barSize={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
                  <XAxis dataKey="mes" tick={{ fill: C.textMuted, fontSize: 12 }} />
                  <YAxis tick={{ fill: C.textMuted, fontSize: 12 }} />
                  <Tooltip contentStyle={ts} />
                  <Bar dataKey="vaguada" name="Vaguada" fill={C.blue} stackId="a" />
                  <Bar dataKey="tropical" name="T. Tropical" fill={C.yellow} stackId="a" />
                  <Bar dataKey="huracan" name="Huracán" fill={C.accent} stackId="a" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", gap: 12, justifyContent: "center", marginTop: 6, flexWrap: "wrap" }}>
                {[{ n: "Vaguada", c: C.blue }, { n: "T. Tropical", c: C.yellow }, { n: "Huracán", c: C.accent }].map(l => (
                  <div key={l.n} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
                    <div style={{ width: 10, height: 10, borderRadius: 3, background: l.c }} /><span>{l.n}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Card>
      </ResponsiveGrid>
      <Card title={`Boletines Enviados por Mes · ${year}`}>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={d.coeBoletines} barSize={22}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis dataKey="mes" tick={{ fill: C.textMuted, fontSize: 12 }} />
            <YAxis tick={{ fill: C.textMuted, fontSize: 12 }} />
            <Tooltip contentStyle={ts} />
            <Bar dataKey="val" name="Boletines" fill={C.blue} radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

function AmbientalView({ year }) {
  const d = getDataForYear(year);
  const planes = PLANES_NAMES.map(name => ({ name, progress: d.planProgress }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: `linear-gradient(135deg, ${C.greenLight}, ${C.yellowLight})`, borderRadius: 18, padding: "24px 22px" }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, color: C.text, margin: 0 }}>Gestión Ambiental (V4) · {year}</h2>
        <p style={{ color: C.textMuted, margin: "6px 0 0", fontSize: 14 }}>Cumplimiento Normas Ambientales · Plan de Acción</p>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
        <KPICard title="Resultado" value={`${d.vertientes.find(v => v.id === "ambiental").resultado}%`} subtitle="Cumplimiento" color={d.vertientes.find(v => v.id === "ambiental").status === "exito" ? C.green : C.yellow} icon={d.vertientes.find(v => v.id === "ambiental").status === "exito" ? "✅" : "⏳"} compact />
        <KPICard title="Objetivo" value={`${d.vertientes.find(v => v.id === "ambiental").objetivo}%`} color={C.blue} icon="🎯" compact />
      </div>
      <Card title={`7 Planes de Mejora Ambiental · ${year}`}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 12 }}>
          {planes.map((p, i) => (
            <div key={i} style={{ background: C.cardAlt, borderRadius: 12, padding: 14 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: C.text, marginBottom: 8 }}>Plan Mejora Ambiental {p.name}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ flex: 1 }}><ProgressBar value={p.progress} color={p.progress >= 80 ? C.green : p.progress >= 50 ? C.yellow : C.accent} /></div>
                <span style={{ fontWeight: 700, fontSize: 15, color: p.progress >= 80 ? C.green : p.progress >= 50 ? C.yellow : C.accent }}>{p.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>
      <Card title="Resumen Ambiental">
        <div style={{ display: "flex", justifyContent: "center", gap: 30, padding: "16px 0", flexWrap: "wrap" }}>
          <GaugeSimple value={d.vertientes.find(v => v.id === "ambiental").resultado} label="Cumplimiento Normas" color={C.green} size={140} />
          <GaugeSimple value={d.planProgress} label="Planes de Acción" color={d.planProgress >= 80 ? C.green : C.yellow} size={140} />
        </div>
      </Card>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════
   MAIN
   ══════════════════════════════════════════════════════════════════ */
export default function Humana({ onClose }: { onClose?: () => void }) {
  const [active, setActive] = useState("resumen");
  const [year, setYear] = useState(CURRENT_YEAR);

  const views = {
    resumen:     <ResumenView onNavigate={setActive} year={year} />,
    accidentes:  <AccidentesView year={year} />,
    iso:         <ISOView year={year} />,
    continuidad: <ContinuidadView year={year} />,
    emergencias: <EmergenciasView year={year} />,
    ambiental:   <AmbientalView year={year} />,
  };

  return (
    <div style={{ height: "100%", background: C.bg, fontFamily: "'Outfit','Segoe UI',system-ui,sans-serif", color: C.text, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

      {/* ── HEADER ── */}
      <header style={{
        background: C.card, borderBottom: `1px solid ${C.border}`,
        position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 8px rgba(59,47,47,0.04)",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px 8px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {onClose && (
              <button onClick={onClose} style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "8px 14px", borderRadius: 8, border: `1px solid ${C.border}`,
                background: C.card, cursor: "pointer", fontSize: 14, fontWeight: 700, color: C.text, flexShrink: 0
              }}>← Volver</button>
            )}
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: `linear-gradient(135deg, ${C.accent}, ${C.yellow})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#fff", fontWeight: 700, fontSize: 15, flexShrink: 0,
            }}>SH</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16, color: C.text, lineHeight: 1.2 }}>Seguridad Humana</div>
              <div style={{ fontSize: 12, color: C.textMuted }}>Dashboard · Claro</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: C.textMuted, textAlign: "right", display: "flex", alignItems: "center" }}>
            {new Date().toLocaleDateString("es-DO", { day: "numeric", month: "short", year: "numeric" })}
          </div>
        </div>

        {/* ── CONTENEDOR DE NAVEGACIÓN Y FILTRO ── */}
        <div style={{ 
          display: "flex", alignItems: "center", gap: 12, 
          padding: "6px 20px 12px", borderTop: `1px solid ${C.cardAlt}` 
        }}>
          
          <YearDropdown year={year} onChange={setYear} />

          <div style={{ width: 1, height: 24, background: C.border, flexShrink: 0 }} />

          <div style={{
            display: "flex", gap: 6, flex: 1,
            overflowX: "auto", WebkitOverflowScrolling: "touch",
            msOverflowStyle: "none", scrollbarWidth: "none",
          }}>
            {sections.map(s => (
              <button key={s.id} onClick={() => setActive(s.id)} style={{
                display: "flex", alignItems: "center", gap: 6,
                padding: "9px 16px", borderRadius: 10, border: "none",
                cursor: "pointer", fontSize: 14, fontWeight: 600,
                fontFamily: "inherit", whiteSpace: "nowrap",
                transition: "all 0.2s", flexShrink: 0,
                background: active === s.id ? C.accentLight : C.cardAlt,
                color: active === s.id ? C.accent : C.textMuted,
                boxShadow: active === s.id ? `0 2px 8px ${C.accentLight}` : "none",
              }}>
                <span style={{ fontSize: 18 }}>{s.icon}</span>
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main style={{ padding: "20px 20px 40px", maxWidth: 1100, margin: "0 auto" }}>
        {views[active]}
      </main>

      <style>{`
        *::-webkit-scrollbar { height: 0; width: 0; }
        .resumen-card:hover {
          transform: translateY(-4px) !important;
          box-shadow: 0 10px 28px rgba(59,47,47,0.14) !important;
        }
        .resumen-card:active { transform: translateY(-1px) !important; }
        .resumen-kpi:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 6px 20px rgba(59,47,47,0.10) !important;
        }
        @media (max-width: 600px) {
          main { padding: 12px 12px 32px !important; }
        }
      `}</style>
    </div>
  );
}