// @ts-nocheck
"use client";
import { useState } from "react";
import {
  TrendingUp, ShieldAlert, Cpu, Eye, Users,
  Activity, RefreshCcw, FileText, Menu
} from 'lucide-react';

// --- Importaciones de imágenes ---
import logoImg from "./assets/Logo.png?inline";
import fraudPreventionImg from "./assets/fraud_prevention.png?inline";
import aseguramientoIngresosImg from "./assets/Aseguramiento_de_Ingresos.png?inline";
import proyectosPresupuestosImg from "./assets/Proyectos_&_Presupuestos.png?inline";
import seguridadFisicaImg from "./assets/Seguirdad_Fisica.png?inline";
import seguridadCiberneticaImg from "./assets/Seguridad_Cibernética.png?inline";
import seguridadHumanaImg from "./assets/seguridad-humana.jpg?inline";
import soieImg from "./assets/SOIE.png?inline";
import riesgosImg from "./assets/Evoluc_Gestión_de_Riesgos_SICORP.png?inline";

import ciberneticaModImg from "./assets/cibernetica.png?inline";
import fisicaModImg from "./assets/fisica.png?inline";
import fraudeModImg from "./assets/fraude.png?inline";
import humanaModImg from "./assets/humana.png?inline";
import soieModImg from "./assets/soie.png?inline";
import riesgosModImg from "./assets/riesgos.png?inline";
import ingresosModImg from "./assets/ingresos.png?inline";

// ⚠️ IMPORTACIONES APUNTANDO A LA CARPETA "modules" ⚠️
import Aseguramiento from './modules/aseguramiento';
import Fraude from './modules/fraude';
import Cibernetica from './modules/cibernetica'; 
import SOIE from './modules/soie';
import Humana from './modules/humana';
import Resume, { DashboardView } from './modules/Resume';
import DashboardIndicators from './modules/DashboardIndicators';
import DashboardOnePager from './modules/onePage';

// Placeholder para los módulos que aún no están listos
const PlaceholderModule = ({ title }: { title: string }) => (
  <div style={{ padding: 40, textAlign: 'center', background: '#fff', borderRadius: 12, height: '100%', display: 'flex', flexDirection:'column', alignItems: 'center', justifyContent: 'center' }}>
    <h2 style={{ fontSize: 26, color: '#000000', marginBottom: 10, fontWeight: 900 }}>Módulo en Construcción: {title}</h2>
    <p style={{ color: '#000000', fontWeight: 800, fontSize: 16 }}>Este módulo aún no ha sido implementado o importado en el Portal.</p>
  </div>
);

const MODULES = [
  {
    id: "aseguramiento", title: "Aseguramiento de Ingresos",
    accent: "#16a34a", lightBg: "#f0fdf4", borderColor: "#bbf7d0",
    image: aseguramientoIngresosImg, modernImg: ingresosModImg, emoji: "📈",
    icon: TrendingUp, gradient: "linear-gradient(135deg, #4ade80, #16a34a)",
    shadowColor: "rgba(74,222,128,0.4)", newTitle: "Aseguramiento\nde Ingresos",
    iconColor: "#16a34a", iconLightBg: "#f0fdf4",
  },
  {
    id: "fraude", title: "Prevención de Fraude",
    accent: "#7c3aed", lightBg: "#faf5ff", borderColor: "#e9d5ff",
    image: fraudPreventionImg, modernImg: fraudeModImg, emoji: "🛡️",
    icon: ShieldAlert, gradient: "linear-gradient(135deg, #fb7185, #e11d48)",
    shadowColor: "rgba(251,113,133,0.4)", newTitle: "Prevención\nde Fraude",
    iconColor: "#e11d48", iconLightBg: "#fff1f2",
  },
  {
    id: "cibernetica", title: "Seguridad Cibernética",
    accent: "#1d4ed8", lightBg: "#eff6ff", borderColor: "#bfdbfe",
    image: seguridadCiberneticaImg, modernImg: ciberneticaModImg, emoji: "🔒",
    icon: Cpu, gradient: "linear-gradient(135deg, #60a5fa, #2563eb)",
    shadowColor: "rgba(96,165,250,0.4)", newTitle: "Seguridad\nCibernética",
    iconColor: "#2563eb", iconLightBg: "#eff6ff",
  },
  {
    id: "operaciones", title: "Seguridad Física",
    accent: "#dc2626", lightBg: "#fff1f2", borderColor: "#fecdd3",
    image: seguridadFisicaImg, modernImg: fisicaModImg, emoji: "🏢",
    icon: Eye, gradient: "linear-gradient(135deg, #fbbf24, #d97706)",
    shadowColor: "rgba(251,191,36,0.4)", newTitle: "Seguridad\nFísica",
    iconColor: "#d97706", iconLightBg: "#fffbeb",
  },
  {
    id: "humana", title: "Seguridad Humana",
    accent: "#0369a1", lightBg: "#f0f9ff", borderColor: "#bae6fd",
    image: seguridadHumanaImg, modernImg: humanaModImg, emoji: "👥",
    icon: Users, gradient: "linear-gradient(135deg, #c084fc, #9333ea)",
    shadowColor: "rgba(192,132,252,0.4)", newTitle: "Seguridad\nHumana",
    iconColor: "#9333ea", iconLightBg: "#f5f3ff",
  },
  {
    id: "soie", title: "SOIE",
    accent: "#0369a1", lightBg: "#f0f9ff", borderColor: "#bae6fd",
    image: soieImg, modernImg: soieModImg, emoji: "📋",
    icon: Activity, gradient: "linear-gradient(135deg, #22d3ee, #0891b2)",
    shadowColor: "rgba(34,211,238,0.4)", newTitle: "\nSOIE",
    iconColor: "#0891b2", iconLightBg: "#ecfeff",
  },
  {
    id: "riesgos", title: "Gestión de Riesgos SICORP",
    accent: "#c2410c", lightBg: "#fff7ed", borderColor: "#fed7aa",
    image: riesgosImg, modernImg: riesgosModImg, emoji: "⚠️",
    icon: RefreshCcw, gradient: "linear-gradient(135deg, #f472b6, #db2777)",
    shadowColor: "rgba(244,114,182,0.4)", newTitle: "Gestión de\nRiesgos",
    iconColor: "#db2777", iconLightBg: "#fdf2f8",
  },
  {
    id: "proyectos", title: "Proyectos & Presupuestos SICORP",
    accent: "#b45309", lightBg: "#fffbeb", borderColor: "#fde68a",
    image: proyectosPresupuestosImg, modernImg: proyectosPresupuestosImg, emoji: "📊",
    icon: FileText, gradient: "linear-gradient(135deg, #2dd4bf, #0d9488)",
    shadowColor: "rgba(45,212,191,0.4)", newTitle: "Proyectos &\nPresupuestos",
    iconColor: "#0d9488", iconLightBg: "#f0fdfa",
  },
];

type ViewMode = 'classic' | 'modern' | 'minimal';
type PortalMode = 'cards' | 'fullscreen' | 'menu';

export default function SicorPortal() {
  const [viewMode, setViewMode] = useState<ViewMode>('minimal');
  const [portalMode, setPortalMode] = useState<PortalMode>('cards');
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [menuCompact, setMenuCompact] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState(MODULES[0].id);

  const filteredModules = MODULES.filter((mod) =>
    mod.title.toLowerCase().includes(menuSearch.toLowerCase())
  );

  const handleCardClick = (moduleId: string) => {
    setSelectedModule(moduleId);
    setPortalMode('fullscreen'); 
  };

  const handleCloseToCards = () => {
    setPortalMode('cards');
  };

  const renderActiveModule = () => {
    switch (selectedModule) {
      case 'aseguramiento': return <Aseguramiento onClose={handleCloseToCards} />;
      case 'resumen':       return <DashboardView onClose={handleCloseToCards} />;
      case 'onepager':      return <DashboardOnePager onClose={handleCloseToCards} />;
      case 'fraude':        return <Fraude onClose={handleCloseToCards} />;
      case 'cibernetica':   return <Cibernetica onClose={handleCloseToCards} />; 
      case 'humana':        return <Humana onClose={handleCloseToCards} />;
      case 'soie':          return <SOIE onClose={handleCloseToCards} />;
      default:
        return <PlaceholderModule title={MODULES.find(m => m.id === selectedModule)?.title || 'Desconocido'} />;
    }
  };

  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .root {
          width: 100%; height: 100%; background: #f0f4f8;
          font-family: 'Segoe UI', system-ui, sans-serif;
          display: flex; flex-direction: column;
          overflow: hidden;
        }
        
        .root.portal-mode-fullscreen, .root.portal-mode-menu { 
          background: #ffffff; overflow: hidden; height: 100%; 
        }

        .root.portal-mode-menu .db-btn-close,
        .root.portal-mode-fullscreen .db-btn-close { 
          display: none !important; 
        }

        /* ── HEADER DE TARJETAS ── */
        .hdr {
          flex-shrink: 0; background: #fff; border-bottom: 2px solid #e2e8f0;
          padding: clamp(6px, 1.5vh, 12px) 20px; display: flex; align-items: center; gap: 10px;
          position: sticky; top: 0; z-index: 50;
        }
        .hdr-logo { width: clamp(36px, 5vh, 52px); height: clamp(36px, 5vh, 52px); object-fit: contain; flex-shrink: 0; }
        .hdr-text h1 { font-size: clamp(16px, 2.5vh, 28px); font-weight: 900; color: #000000; line-height: 1.1; }
        .hdr-text h1 .blue { color: #1d4ed8; }
        .hdr-text h1 .gray { color: #000000; font-weight: 800; }
        .hdr-right { margin-left: auto; display: flex; align-items: center; gap: 10px; }

        .mode-switch { display: flex; align-items: center; gap: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 5px 9px; }
        .mode-switch span { font-size: 13px; font-weight: 900; color: #000000; white-space: nowrap; }
        .mode-switch button { border: none; background: #94a3b8; width: 42px; height: 24px; border-radius: 999px; position: relative; cursor: pointer; }
        .mode-switch button::after { content: ''; position: absolute; top: 3px; left: 3px; width: 18px; height: 18px; border-radius: 50%; background: #fff; transition: left 0.2s ease; box-shadow: 0 1px 4px rgba(0,0,0,0.2); }
        .mode-switch button.on { background: #2563eb; }
        .mode-switch button.on::after { left: 21px; }

        /* ── TABS ── */
        .view-tabs { display: flex; align-items: center; background: #f1f5f9; border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 3px; gap: 2px; }
        .view-tab { display: flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 7px; border: none; font-size: clamp(12px, 1.3vh, 14px); font-weight: 900; cursor: pointer; transition: all 0.18s ease; color: #000000; background: transparent; white-space: nowrap; line-height: 1; }
        .view-tab:hover:not(.active) { background: #e2e8f0; color: #000000; }
        .view-tab.active { background: #fff; box-shadow: 0 1px 4px rgba(0,0,0,0.10); color: #000000; }
        .view-tab.active.tab-classic { color: #047857; border-bottom: 2px solid #10b981; }
        .view-tab.active.tab-modern  { color: #1d4ed8; border-bottom: 2px solid #3b82f6; }
        .view-tab.active.tab-minimal { color: #6d28d9; border-bottom: 2px solid #8b5cf6; }

        /* ── BANNER ── */
        .banner { flex-shrink: 0; margin: clamp(8px, 1.5vh, 14px) 20px 0; background: linear-gradient(135deg, #dbeafe 0%, #ede9fe 100%); border: 1px solid #bfdbfe; border-radius: 12px; padding: clamp(8px, 1.5vh, 12px) 20px; display: flex; align-items: center; gap: 12px; }
        .banner-icon { font-size: clamp(20px, 2.8vh, 28px); flex-shrink: 0; }
        .banner h2   { font-size: clamp(14px, 2vh, 18px); font-weight: 900; color: #1e3a8a; }
        .banner p    { font-size: clamp(13px, 1.6vh, 15px); color: #000000; font-weight: 800; margin-top: 2px; }

        /* ── MODO FULLSCREEN ── */
        .fullscreen-container {
          width: 100%; height: 100%; display: flex; flex-direction: column; overflow: hidden;
          position: relative;
        }

        /* ── BARRA DE CONTROL ESTÁTICA ── */
        .fs-control-bar {
          display: flex; align-items: center; gap: 10px; padding: 10px 20px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; flex-shrink: 0; 
        }
        .fs-btn {
          display: flex; align-items: center; gap: 6px; padding: 6px 14px; border-radius: 8px; font-size: 14px; font-weight: 900; cursor: pointer; transition: all 0.15s ease; border: 1px solid #e2e8f0; white-space: nowrap;
        }
        .fs-btn-menu { background: #ffffff; color: #1d4ed8; }
        .fs-btn-menu:hover { background: #f1f5f9; border-color: #cbd5e1; }
        .fs-btn-close { background: #f1f5f9; color: #000000; }
        .fs-btn-close:hover { background: #e2e8f0; color: #000000; }

        /* ── MODO MENÚ ── */
        .menu-layout { display: grid; grid-template-columns: 320px 1fr; width: 100%; height: 100%; overflow: hidden; }
        .menu-layout.compact { grid-template-columns: 92px 1fr; }
        
        .menu-sidebar { background: #ffffff; border-right: 1px solid #cbd5e1; display: flex; flex-direction: column; z-index: 40; }
        .menu-controls { display: flex; align-items: center; gap: 6px; padding: 10px 8px; border-bottom: 1px solid #cbd5e1; background: #f8fafc; }
        .menu-control-btn { flex: 1; border: 1px solid #cbd5e1; background: #ffffff; border-radius: 9px; padding: 7px 8px; font-size: 13px; font-weight: 900; color: #000000; cursor: pointer; transition: all .18s ease; }
        .menu-control-btn:hover { background: #eef2f7; border-color: #94a3b8; }
        .menu-layout.compact .menu-control-btn .menu-control-text { display: none; }
        
        .menu-toggle { display: none; align-items: center; gap: 6px; border: 1px solid #cbd5e1; background: #f8fafc; border-radius: 8px; padding: 6px 10px; font-size: 14px; font-weight: 900; color: #000000; cursor: pointer; }
        
        .menu-search-wrap { padding: 12px; border-bottom: 1px solid #cbd5e1; }
        .menu-search { width: 100%; border: 1.5px solid #94a3b8; background: #fff; border-radius: 8px; padding: 8px 12px; font-size: 15px; font-weight: 700; color: #000000; outline: none; }
        .menu-search:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.15); }
        .menu-layout.compact .menu-search-wrap { display: none; }
        
        .menu-list { display: flex; flex-direction: column; gap: 3px; padding: 10px; overflow-y: auto; flex: 1; }
        .menu-item { display: flex; align-items: center; gap: 10px; border: 1px solid transparent; border-radius: 8px; background: transparent; cursor: pointer; padding: 6px 10px; text-align: left; transition: all .15s ease; }
        .menu-item:hover { background: #f1f5f9; }
        .menu-item.active { background: #eff6ff; border-color: #bfdbfe; }
        .menu-item-title { font-size: 14px; font-weight: 800; color: #000000; line-height: 1.1; }
        .menu-item.active .menu-item-title { color: #1e3a8a; font-weight: 900; }
        .menu-item-icon { width: 32px; height: 32px; border-radius: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .menu-layout.compact .menu-item { justify-content: center; padding: 8px 6px; }
        .menu-layout.compact .menu-item-title { display: none; }

        .menu-screen { flex: 1; min-width: 0; display: flex; flex-direction: column; position: relative; overflow: hidden; }
        
        .module-content-area { 
          width: 100%; height: 100%; background: #ffffff; display: flex; flex-direction: column; overflow-y: auto; overflow-x: hidden; position: relative;
        }
        .menu-overlay { display: none; }

        /* ── GRID DE TARJETAS ── */
        .grid-main { padding: clamp(24px, 4vh, 56px) clamp(32px, 6vw, 100px); display: grid; grid-template-columns: repeat(4, 1fr); gap: clamp(20px, 3vh, 40px); max-width: 1600px; margin: 0 auto; width: 100%; }

        .card-icon-classic { background: #fff; border-radius: clamp(16px, 2.5vh, 24px); cursor: pointer; display: flex; flex-direction: column; align-items: center; box-shadow: 0 10px 30px -10px rgba(0,0,0,0.10); border: 1px solid #e2e8f0; transition: all 0.25s ease; padding: clamp(24px, 4vh, 48px) 16px clamp(16px, 2.5vh, 28px); text-align: center; }
        .card-icon-classic:hover { transform: translateY(-6px); box-shadow: 0 20px 40px -10px rgba(0,0,0,0.14); border-color: #cbd5e1; }
        .classic-bubble { width: clamp(72px, 12vh, 120px); height: clamp(72px, 12vh, 120px); border-radius: clamp(16px, 2.5vh, 28px); display: flex; align-items: center; justify-content: center; margin-bottom: clamp(12px, 2vh, 20px); transition: transform 0.25s ease; box-shadow: 0 8px 20px -4px var(--shadow); flex-shrink: 0; }
        .card-icon-classic:hover .classic-bubble { transform: scale(1.08) rotate(3deg); }
        .classic-label { font-size: clamp(12px, 1.6vh, 15px); font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.06em; line-height: 1.4; white-space: pre-line; text-align: center; }

        .card-icon-modern { display: flex; flex-direction: column; align-items: center; cursor: pointer; padding-bottom: clamp(16px, 2.5vh, 24px); }
        .modern-bubble { width: clamp(72px, 12vh, 112px); height: clamp(72px, 12vh, 112px); border-radius: clamp(22px, 3.5vh, 36px); display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: transform 0.3s ease, box-shadow 0.3s ease; box-shadow: 0 10px 28px -4px var(--shadow); }
        .card-icon-modern:hover .modern-bubble { transform: rotate(6deg) scale(1.08); }
        .modern-label { margin-top: clamp(12px, 1.8vh, 20px); font-size: clamp(12px, 1.6vh, 15px); font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.06em; line-height: 1.4; white-space: pre-line; text-align: center; }

        .card-icon-minimal { display: flex; flex-direction: column; align-items: center; cursor: pointer; padding-bottom: clamp(16px, 2.5vh, 24px); }
        .minimal-bubble { width: clamp(80px, 13vh, 120px); height: clamp(80px, 13vh, 120px); border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: border-radius 0.45s ease, background 0.3s ease, box-shadow 0.3s ease; background: var(--lightbg); }
        .card-icon-minimal:hover .minimal-bubble { border-radius: clamp(16px, 2.5vh, 24px); background: #fff; box-shadow: 0 12px 28px -6px rgba(0,0,0,0.12); border: 1px solid #e2e8f0; }
        .minimal-icon { transition: transform 0.3s ease; }
        .card-icon-minimal:hover .minimal-icon { transform: scale(1.2); }
        .minimal-label { margin-top: clamp(12px, 1.8vh, 20px); font-size: clamp(12px, 1.6vh, 15px); font-weight: 900; color: #000000; text-transform: uppercase; letter-spacing: 0.05em; line-height: 1.4; white-space: pre-line; text-align: center; transition: color 0.25s, font-weight 0.25s; }
        .card-icon-minimal:hover .minimal-label { color: #000000; font-weight: 900; }

        .site-footer { padding: clamp(12px, 2vh, 24px) 20px; text-align: center; margin-top: auto; }
        .footer-text { font-size: 12px; color: #000000; text-transform: uppercase; letter-spacing: 0.5em; font-weight: 900; }

        /* ── RESPONSIVE PARA MENÚ LATERAL MÓVIL ── */
        @media (max-width: 1100px) { .grid-main { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 750px) {
          .grid-main { grid-template-columns: repeat(2, 1fr); padding-left: 12px; padding-right: 12px; }
          .view-tab .tab-label { display: none; }
          
          .menu-layout { grid-template-columns: 1fr; }
          .menu-toggle { display: inline-flex; position: absolute; top: 12px; left: 12px; z-index: 75;}
          .menu-sidebar { position: fixed; top: 0; left: 0; height: 100%; z-index: 100; transform: translateX(-100%); transition: transform 0.3s ease; }
          .menu-sidebar.open { transform: translateX(0); }
          .menu-overlay { display: block; position: fixed; inset: 0; z-index: 90; background: rgba(15,23,42,0.4); backdrop-filter: blur(2px); }
        }
        @media (max-width: 480px) {
          .hdr { flex-wrap: wrap; gap: 6px; }
          .hdr-right { width: 100%; justify-content: space-between; }
        }
      `}</style>

      {/* CLASE MAESTRA */}
      <div className={`root portal-mode-${portalMode}`}>

        {/* ══════════════════════════════════════════
            1. MODO TARJETAS INICIAL
        ══════════════════════════════════════════ */}
        {portalMode === 'cards' && (
          <>
            <header className="hdr">
              <img src={logoImg} alt="Logo SIC" className="hdr-logo" />
              <div className="hdr-text">
                <h1><span className="blue">Seguridad</span> <span className="gray">Integral Corporativa</span></h1>
              </div>

              <div className="hdr-right">
                <div className="view-tabs">
                  <button className={`view-tab tab-classic ${viewMode === 'classic' ? 'active' : ''}`} onClick={() => setViewMode('classic')}>
                    🗂️ <span className="tab-label">Estilo Actual</span>
                  </button>
                  <button className={`view-tab tab-modern ${viewMode === 'modern' ? 'active' : ''}`} onClick={() => setViewMode('modern')}>
                    🎨 <span className="tab-label">Botonera Color</span>
                  </button>
                  <button className={`view-tab tab-minimal ${viewMode === 'minimal' ? 'active' : ''}`} onClick={() => setViewMode('minimal')}>
                    ✨ <span className="tab-label">Solo Figura</span>
                  </button>
                </div>

                {/* ACTIVADOR DEL MODO MENÚ */}
                  <div style={{display:'flex', alignItems:'center', gap:8}}>
                    <button
                      className="fs-btn fs-btn-menu"
                      onClick={() => { setSelectedModule('onepager'); setPortalMode('fullscreen'); }}
                      title="Resumen"
                      style={{ padding: '6px 10px', fontWeight: 900 }}
                    >
                      Resumen
                    </button>

                   

                    <div className="mode-switch">
                  <span>Menú Lateral</span>
                  <button
                    className={menuCompact ? "" : "on"}
                    onClick={() => setPortalMode('menu')}
                    title="Activar Menú de Navegación"
                  />
                    </div>
                  </div>
              </div>
            </header>

            <div className="banner">
              <span className="banner-icon">👋</span>
              <div>
                <h2>Bienvenido al portal SICORP</h2>
                <p>Seleccione un módulo para acceder a su información detallada.</p>
              </div>
            </div>

            {/* RENDERIZADO DE LAS TARJETAS */}
            {viewMode === 'classic' && (
              <div className="grid-main">
                {MODULES.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <div key={mod.id} className="card-icon-classic" onClick={() => handleCardClick(mod.id)}>
                      <div className="classic-bubble" style={{ background: mod.gradient, '--shadow': mod.shadowColor } as React.CSSProperties}>
                        <Icon size={40} color="#fff" strokeWidth={2} style={{ filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.2))' }} />
                      </div>
                      <span className="classic-label">{mod.newTitle}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {viewMode === 'modern' && (
              <div className="grid-main">
                {MODULES.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <div key={mod.id} className="card-icon-modern" onClick={() => handleCardClick(mod.id)}>
                      <div className="modern-bubble" style={{ background: mod.gradient, '--shadow': mod.shadowColor } as React.CSSProperties}>
                        <Icon size={40} color="#fff" strokeWidth={2} />
                      </div>
                      <span className="modern-label">{mod.newTitle}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {viewMode === 'minimal' && (
              <div className="grid-main">
                {MODULES.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <div key={mod.id} className="card-icon-minimal" onClick={() => handleCardClick(mod.id)}>
                      <div className="minimal-bubble" style={{ '--lightbg': mod.iconLightBg } as React.CSSProperties}>
                        <span className="minimal-icon"><Icon size={44} color={mod.iconColor} strokeWidth={2.5} /></span>
                      </div>
                      <span className="minimal-label">{mod.newTitle}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <footer className="site-footer">
              <p className="footer-text">Seguridad Integral Corporativa • 2026</p>
            </footer>
          </>
        )}

        {/* ══════════════════════════════════════════
            2. MODO FULLSCREEN (Al hacer clic en tarjeta)
        ══════════════════════════════════════════ */}
        {portalMode === 'fullscreen' && (
          <div className="fullscreen-container">
            <div className="module-content-area">
              {renderActiveModule()}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════
            3. MODO MENÚ 
        ══════════════════════════════════════════ */}
        {portalMode === 'menu' && (
          <div className={`menu-layout ${menuCompact ? 'compact' : ''}`}>
            
            {mobileMenuOpen && <div className="menu-overlay" onClick={() => setMobileMenuOpen(false)} />}
            
            <div className={`menu-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
              <div className="menu-controls">
                <button className="menu-control-btn" onClick={() => setMenuCompact((v) => !v)}>
                  {menuCompact ? '⤢ ' : '⤡ '}<span className="menu-control-text">{menuCompact ? 'Expandir' : 'Minimizar'}</span>
                </button>
                <button className="menu-control-btn" onClick={() => setPortalMode('cards')}>
                  ↩ <span className="menu-control-text">Salir menú</span>
                </button>
              </div>
              
              <div className="menu-search-wrap">
                <input
                  className="menu-search"
                  value={menuSearch}
                  onChange={(e) => setMenuSearch(e.target.value)}
                  placeholder="Buscar módulo..."
                />
              </div>
              
              <div className="menu-list">
                {filteredModules.map((mod) => {
                  const Icon = mod.icon;
                  const isActive = selectedModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      className={`menu-item ${isActive ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedModule(mod.id);
                        setMobileMenuOpen(false); 
                      }}
                    >
                      <div className="menu-item-icon" style={{ background: mod.iconLightBg }}>
                        <Icon size={18} color={mod.iconColor} strokeWidth={2.4} />
                      </div>
                      <span className="menu-item-title">{mod.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="menu-screen">
              <button className="menu-toggle" onClick={() => setMobileMenuOpen(true)}>☰ Menú</button>
              <div className="module-content-area">
                {renderActiveModule()}
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}