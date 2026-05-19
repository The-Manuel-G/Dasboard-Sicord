import { useRef, useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import ChartDataLabels from "chartjs-plugin-datalabels";
import "./Dashboard.css";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartDataLabels
);



// Disable datalabels globally by default
ChartJS.defaults.set("plugins.datalabels", { display: false });

// ─── Mock Data ───────────────────────────────────────────────────────────────
const mesesLabels = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];

const data2024Mensual = [1482546,3756040,2710460,2201026,4844501,4930228,2014999,1823526,2691887,1756309,1824948,1460323];
const data2025Mensual = [1755333,2515535,3178519,2914414,2176697,1051888,2304240,2344723,712617,1430307,1223904,1149036];
const data2026Mensual = [1399597,594615,null,null,null,null,null,null,null,null,null,null];

const total2024 = 31856852;
const total2025 = 22757679;
const total2026YTD = 1994572;

const tol2024 = 26500000;
const tol2025 = 35000000;
const tol2026 = 22000000;

// ─── Color constants ──────────────────────────────────────────────────────────
const color2024 = "#166534";
const color2025 = "#1d4ed8";
const color2026 = "#b91c1c";
const colorTol  = "#c2410c";

// ─── Formatters ───────────────────────────────────────────────────────────────
const fmtM    = (v) => (v / 1e6).toFixed(1) + "M";
const fmtAxis = (v) => {
  if (v >= 1e6) return (v / 1e6).toFixed(1) + "M";
  if (v >= 1e3) return (v / 1e3).toFixed(0) + "K";
  return v;
};

// Smart formatter for table: use M for millions, K for thousands
const formatSmart = (v) => {
  if (v === null || v === undefined) return "-";
  const abs = Math.abs(v);
  if (abs >= 1e6) return fmtM(v);
  if (abs >= 1e3) return Math.round(v / 1000) + "K";
  return String(v);
};

function KpiRail() {
  return (
    <aside className="glass-panel kpi-rail">
      <div className="kpi-card kpi-2026">
        <div className="kpi-header">
          <span className="kpi-title">2026 YTD (Actual)</span>
          <span
            className="pill"
            style={{
              padding: "4px 8px",
              background: "rgba(185,28,28,0.1)",
              border: "1px solid rgba(185,28,28,0.2)",
              color: color2026,
            }}
          >
            <span className="dot" style={{ background: color2026 }} />
          </span>
        </div>
        <span className="kpi-value">RD$ 1.99M</span>
        <span className="kpi-note">Acumulado a Febrero</span>
        <div className="kpi-progress-bg" title="9% consumido de la tolerancia anual">
          <div
            className="kpi-progress-fill"
            style={{ width: "9%", background: color2026 }}
          />
        </div>
      </div>

      <div className="kpi-card kpi-tol">
        <div className="kpi-header">
          <span className="kpi-title">Límite de Tolerancia 2026</span>
        </div>
        <span className="kpi-value">RD$ 22.0M</span>
        <span className="kpi-note">Meta de Control Anual</span>
      </div>

      <div className="kpi-divider" />

      <div className="kpi-card kpi-2025">
        <div className="kpi-header">
          <span className="kpi-title">Cierre 2025</span>
        </div>
        <span className="kpi-value">RD$ 22.7M</span>
        <span className="kpi-note">Total Año Anterior</span>
      </div>

      <div className="kpi-card kpi-2024">
        <div className="kpi-header">
          <span className="kpi-title">Cierre 2024</span>
        </div>
        <span className="kpi-value">RD$ 31.8M</span>
        <span className="kpi-note">Total Año Histórico</span>
      </div>
    </aside>
  );
}

function ChartsView({ onExpandLine, onExpandBar, viewMode = 'all', isExpanded = false }) {
  const lineChartRef = useRef(null);
  const barChartRef  = useRef(null);

  // Build gradient refs after canvas mounts
  const lineGradientRef = useRef(null);
  const tolGradientRef  = useRef(null);

  // --- Screen detector ---
  const [isSmallScreen, setIsSmallScreen] = useState(typeof window !== 'undefined' ? window.innerWidth < 900 : false);
  useEffect(() => {
    const handleResize = () => setIsSmallScreen(window.innerWidth < 900);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const getLineDatasets = () => {
    const canvas = lineChartRef.current?.canvas;
    let fillBg = "rgba(185, 28, 28, 0.05)";
    if (canvas) {
      const ctx = canvas.getContext("2d");
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height || 300);
      grad.addColorStop(0, "rgba(185, 28, 28, 0.15)");
      grad.addColorStop(1, "rgba(185, 28, 28, 0)");
      fillBg = grad;
    }
    return [
      {
        label: "2026 (Actual)",
        data: data2026Mensual,
        borderColor: color2026,
        borderWidth: 4,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: "#fff",
        pointBorderWidth: 3,
        fill: true,
        backgroundColor: fillBg,
        zIndex: 10,
      },
      {
        label: "2025",
        data: data2025Mensual,
        borderColor: "rgba(29, 78, 216, 0.7)",
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointBackgroundColor: color2025,
        fill: false,
      },
      {
        label: "2024",
        data: data2024Mensual,
        borderColor: "rgba(22, 101, 52, 0.6)",
        borderWidth: 2,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 5,
        pointBackgroundColor: color2024,
        fill: false,
      },
    ];
  };

  const getBarDatasets = () => {
    const canvas = barChartRef.current?.canvas;
    let tolFill = "rgba(194, 65, 12, 0.05)";
    if (canvas) {
      const ctx = canvas.getContext("2d");
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height || 300);
      grad.addColorStop(0, "rgba(194, 65, 12, 0.08)");
      grad.addColorStop(1, "rgba(194, 65, 12, 0)");
      tolFill = grad;
    }
    return [
      {
        type: "line",
        label: "Límite Tolerancia",
        data: [tol2024, tol2025, tol2026],
        borderColor: colorTol,
        borderWidth: 3,
        tension: 0.4,
        fill: true,
        backgroundColor: tolFill,
        pointStyle: "circle",
        pointRadius: 7,
        pointBackgroundColor: "#fff",
        pointBorderWidth: 3,
        pointBorderColor: colorTol,
        order: 1,
        datalabels: {
          display: 'auto',
          align: "top",
          offset: 8,
          formatter: (v) => "RD$ " + fmtM(v),
          color: colorTol,
          font: (context) => {
            const width = context.chart.width || 0;
            return { size: width < 500 ? 9 : (isSmallScreen ? 10 : 13), weight: 'bold' };
          },
          backgroundColor: "rgba(255,255,255,0.8)",
          padding: 4,
          borderRadius: 4,
        },
      },
      {
        type: "bar",
        label: "Impacto Real",
        data: [total2024, total2025, total2026YTD],
        backgroundColor: [color2024, color2025, color2026],
        borderRadius: 8,
        barPercentage: 0.6,
        categoryPercentage: 0.7,
        order: 2,
        datalabels: {
          display: 'auto',
          anchor: "end",
          align: "top",
          formatter: (v) => "RD$ " + fmtM(v),
          color: "#1e293b",
          font: (context) => {
            const width = context.chart.width || 0;
            return { size: width < 500 ? 9 : (isSmallScreen ? 10 : 14), weight: '900' };
          },
        },
      },
    ];
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      datalabels: {
        display: (ctx) => (isSmallScreen ? false : 'auto'),
        align: "top",
        offset: 6,
        color: (ctx) => ctx.dataset.borderColor,
        font: (context) => {
          const width = context.chart.width || 0;
          return { size: width < 500 ? 9 : 13, weight: 800, family: "'Inter', sans-serif" };
        },
        formatter: (value) => {
          if (value === null || value === 0) return "";
          return fmtAxis(value);
        },
        backgroundColor: "rgba(255,255,255,0.7)",
        borderRadius: 4,
        padding: 2,
      },
      legend: {
        position: "bottom",
        align: "center",
        labels: {
          boxWidth: 12,
          boxHeight: 12,
          usePointStyle: true,
          pointStyle: "circle",
          color: "#475569",
          font: { size: 13, weight: 700, family: "'Inter', sans-serif" },
          padding: 20,
        },
      },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        padding: 14,
        cornerRadius: 8,
        titleFont: { size: 15, family: "'Inter', sans-serif", weight: 800 },
        titleColor: "#e2e8f0",
        bodyFont: { size: 14, family: "'Inter', sans-serif", weight: 500 },
        bodySpacing: 6,
        usePointStyle: true,
        callbacks: {
          label: (ctx) => {
            let label = ctx.dataset.label || '';
            if (label) label += ': ';
            if (ctx.parsed.y !== null) label += 'RD$ ' + (ctx.parsed.y / 1000000).toFixed(2) + 'M';
            return label;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: "rgba(148, 163, 184, 0.1)", drawBorder: false, tickLength: 0, borderDash: [4, 4] },
        ticks: { 
          color: "#64748b", 
          font: { size: isSmallScreen ? 10 : 13, family: "'Inter', sans-serif", weight: 600 },
          padding: 8,
          callback: (v) => fmtAxis(v) 
        },
      },
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { 
          color: "#475569", 
          font: { size: isSmallScreen ? 10 : 13, family: "'Inter', sans-serif", weight: 700 },
          padding: 8
        },
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        padding: 12,
        titleFont: { size: 14, family: "'Inter', sans-serif" },
        bodyFont: { size: 14, family: "'Inter', sans-serif", weight: 700 },
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: RD$ ${(ctx.parsed.y / 1e6).toFixed(2)}M`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        border: { display: false },
        grid: { color: "rgba(148, 163, 184, 0.1)", drawBorder: false, tickLength: 0 },
        ticks: { 
          color: "#64748b", 
          font: { size: isSmallScreen ? 10 : 13, family: "'Inter', sans-serif", weight: 600 },
          padding: 8,
          callback: (v) => fmtM(v) 
        },
        suggestedMax: 50000000,
      },
      x: {
        grid: { display: false, drawBorder: false },
        ticks: { 
          color: "#475569", 
          font: { size: isSmallScreen ? 12 : 14, family: "'Inter', sans-serif", weight: 800 },
          padding: 8
        },
      },
    },
  };

  return (
    <div 
      className={viewMode === 'all' ? "charts-grid" : ""} 
      style={viewMode !== 'all' ? { display: 'flex', flexDirection: 'column', height: '100%', minHeight: '400px', flex: 1 } : {}}
    >
      {(viewMode === 'all' || viewMode === 'line') && (
        <div className="chart-box" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="chart-box-title">
            <span>Tendencia Mensual Acumulada</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="chart-unit">RD$ (K/M)</span>
              {viewMode === 'all' && onExpandLine && !isExpanded && (
                <button className="btn-expand-inline" onClick={onExpandLine} title="Maximizar Tendencia">
                  <ExpandIcon />
                </button>
              )}
            </div>
          </div>
          <div className="canvas-container" style={{ flex: 1, minHeight: 0 }}>
            <Line ref={lineChartRef} data={{ labels: mesesLabels, datasets: getLineDatasets() }} options={lineOptions} plugins={[ChartDataLabels]} />
          </div>
        </div>
      )}

      {(viewMode === 'all' || viewMode === 'bar') && (
        <div className="chart-box" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div className="chart-box-title">
            <span>Totales Anuales vs. Tolerancia</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span className="chart-unit">RD$ (M)</span>
              {viewMode === 'all' && onExpandBar && !isExpanded && (
                <button className="btn-expand-inline" onClick={onExpandBar} title="Maximizar Totales">
                  <ExpandIcon />
                </button>
              )}
            </div>
          </div>
          <div className="canvas-container" style={{ flex: 1, minHeight: 0 }}>
            <Bar ref={barChartRef} data={{ labels: ["2024", "2025", "2026 YTD"], datasets: getBarDatasets() }} options={barOptions} plugins={[ChartDataLabels]} />
          </div>
        </div>
      )}
    </div>
  );
}

function DataTable({ isExpanded = false }) {
  const rowsData = [
    { year: "2026 YTD", color: color2026, data: data2026Mensual },
    { year: "2025 Total", color: color2025, data: data2025Mensual },
    { year: "2024 Total", color: color2024, data: data2024Mensual },
  ];

  return (
    <section className="table-section">
      <h4 className="table-title" style={isExpanded ? { fontSize: '18px' } : undefined}>Desglose Mensual Detallado</h4>
      <div className="table-container">
        <table style={isExpanded ? { fontSize: '13px' } : undefined}>
          <thead>
            <tr>
              <th>Año / Mes</th>
              {mesesLabels.map((m) => (
                <th key={m}>{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowsData.map((row) => (
              <tr key={row.year}>
                <th>
                  <span
                    className="table-row-marker"
                    style={{ background: row.color }}
                  />
                  {row.year}
                </th>
                {row.data.map((val, i) => (
                  <td key={i}>
                    {formatSmart(val)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const ExpandIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 3 21 3 21 9"></polyline>
    <polyline points="9 21 3 21 3 15"></polyline>
    <line x1="21" y1="3" x2="14" y2="10"></line>
    <line x1="3" y1="21" x2="10" y2="14"></line>
  </svg>
);

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [activeModal, setActiveModal] = useState(null);
  const closeModal = () => setActiveModal(null);

  return (
    <div className="page">
      <header className="header">
        <button
          onClick={() => (window.location.hash = '')}
          style={{
            marginRight: 10,
            padding: '4px 10px',
            fontSize: '12px',
            borderRadius: '6px',
            border: 'none',
            background: 'rgba(255,255,255,0.08)',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 700,
          }}
        >
          ← Volver
        </button>
        <div className="title-wrap">
          <h1 className="title">Impacto Económico por Dolo</h1>
          <p className="subtitle">Robo y Fraude | Panel Ejecutivo</p>
        </div>
      </header>

      <div className="main">
        <div className="widget-wrapper">
          <button className="btn-expand" onClick={() => setActiveModal('kpis')} title="Maximizar KPIs">
            <ExpandIcon />
          </button>
          <KpiRail />
        </div>

        <main className="glass-panel dash-main">
          <div className="widget-wrapper" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px 16px 0', marginBottom: '-8px', zIndex: 10 }}>
              <button 
                className="btn-expand" 
                onClick={() => setActiveModal('charts')} 
                title="Maximizar Ambas Gráficas"
                style={{ position: 'relative', top: 0, right: 0, display: 'flex', gap: '6px', width: 'auto', padding: '4px 10px' }}
              >
                <ExpandIcon />
                <span style={{ fontSize: '11px', fontWeight: 600 }}>Vista Global</span>
              </button>
            </div>
            <ChartsView 
              onExpandLine={() => setActiveModal('lineChart')} 
              onExpandBar={() => setActiveModal('barChart')} 
            />
          </div>

          <div className="widget-wrapper" style={{ flexShrink: 0 }}>
            <button className="btn-expand" onClick={() => setActiveModal('table')} title="Maximizar Tabla">
              <ExpandIcon />
            </button>
            <DataTable />
          </div>
        </main>
      </div>

      <Modal isOpen={activeModal === 'kpis'} onClose={closeModal} title="Detalle de Indicadores (KPIs)">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
          <KpiRail />
        </div>
      </Modal>

      <Modal isOpen={activeModal === 'charts'} onClose={closeModal} title="Visualización Comparativa Global">
        <div style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
          <ChartsView isExpanded={true} />
        </div>
      </Modal>

      <Modal isOpen={activeModal === 'lineChart'} onClose={closeModal} title="Tendencia Mensual (Maximizada)">
        <div style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
          <ChartsView viewMode={'line'} isExpanded={true} />
        </div>
      </Modal>

      <Modal isOpen={activeModal === 'barChart'} onClose={closeModal} title="Totales Anuales (Maximizada)">
        <div style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
          <ChartsView viewMode={'bar'} isExpanded={true} />
        </div>
      </Modal>

      <Modal isOpen={activeModal === 'table'} onClose={closeModal} title="Desglose Mensual Extendido">
        <div style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
          <DataTable isExpanded={true} />
        </div>
      </Modal>
    </div>
  );
}
