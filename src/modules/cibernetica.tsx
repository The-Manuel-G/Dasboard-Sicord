"use client";
import { useState } from "react";
import { Shield, Globe, Radio } from 'lucide-react';

// Cambiamos ./ por ../ para subir un nivel de carpeta
import logoImg from "../assets/Logo.png"; 
import ciberneticaModImg from "../assets/cibernetica.png";

// ⚠️ IMPORTACIONES DE LOS SUB-MÓDULOS DE CIBERNÉTICA ⚠️
import COSC from './COSC'; 
// import SeguridadInfs from './seguridad_Infs'; // Descomenta esto cuando tengas el archivo

// Interface para recibir la función de cierre desde SicorPortal
interface CiberneticaProps {
  onClose?: () => void;
}

const PlaceholderSubModule = ({ title }: { title: string }) => (
  <div style={{ padding: 40, textAlign: 'center', background: '#fff', borderRadius: 12, height: '100%', display: 'flex', flexDirection:'column', alignItems: 'center', justifyContent: 'center' }}>
    <h2 style={{ fontSize: 24, color: '#0f172a', marginBottom: 10 }}>Sub-módulo en Construcción: {title}</h2>
    <p style={{ color: '#64748b' }}>Este submódulo aún no ha sido implementado o importado.</p>
  </div>
);

const MODULES = [
  {
    id: "seguridad_Infs",
    title: "Seguridad Cibernética e Información",
    accent: "#3b82f6", 
    lightBg: "#eff6ff", 
    borderColor: "#bfdbfe", 
    image: (
      <div className="relative">
        <Shield size={52} strokeWidth={1.5} color="currentColor" /> 
        <div className="absolute inset-0 flex items-center justify-center pt-1">
          <Globe size={22} strokeWidth={2} color="currentColor" />
        </div>
      </div>
    ),
    modernImg: ciberneticaModImg, 
    emoji: "🌐", 
    icon: Shield, 
    gradient: "linear-gradient(135deg, #3b82f6, #1d4ed8)", 
    shadowColor: "rgba(59, 130, 246, 0.4)",
    newTitle: "Seguridad Cibernética y\nde Información" 
  },
  { 
    id: "cosc",
    title: "Centro Operaciones Seguridad Cibernética",
    accent: "#4f46e5", 
    lightBg: "#e0e7ff", 
    borderColor: "#a5b4fc", 
    image: (
      <div className="relative">
        <div className="absolute -inset-2 border-2 border-white/30 rounded-full animate-pulse" />
        <div className="relative bg-white/10 p-2 rounded-full">
          <Radio size={48} strokeWidth={1.5} color="#4f46e5" />
        </div>
      </div>
    ),
    modernImg: ciberneticaModImg, 
    emoji: "📡", 
    icon: Radio, 
    gradient: "linear-gradient(135deg, #4f46e5, #7c3aed)",
    shadowColor: "rgba(79, 70, 229, 0.4)", 
    newTitle: "Centro Operaciones\nSeguridad Cibernética" 
  }
];

export default function Cibernetica({ onClose }: CiberneticaProps) {
  // Estado para saber si estamos viendo las 2 tarjetas iniciales o ya entramos a un sub-módulo
  const [activeSubModule, setActiveSubModule] = useState<string | null>(null);

  // Renderiza el componente hijo
  const renderActiveSubModule = () => {
    switch (activeSubModule) {
      case 'cosc':
        return <COSC />;
      case 'seguridad_Infs':
        // return <SeguridadInfs onClose={handleBackToSubMenu} />; // Descomentar cuando exista
        return <PlaceholderSubModule title="Seguridad Cibernética e Información" />;
      default:
        return null;
    }
  };

  // Si hay un submódulo activo, lo mostramos ocupando el espacio, 
  // pero ya no mostramos la cabecera "Seguridad Cibernética" inicial, dejamos que el submódulo controle su propia UI.
  if (activeSubModule) {
    return (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Aquí podrías agregar una barra extra si quieres, pero asumimos que COSC.tsx tiene su propia cabecera */}
        {renderActiveSubModule()}
      </div>
    );
  }

  // Si no hay submódulo seleccionado, mostramos las tarjetas de "Cibernética"
  return (
    <>
      <style>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        .cibernetica-root {
          width: 100%; height: 100%; background: #f8fafc;
          font-family: 'Segoe UI', system-ui, sans-serif;
          display: flex; flex-direction: column;
        }

        /* ── HEADER ── */
        .hdr {
          flex-shrink: 0; background: #fff; border-bottom: 1px solid #e2e8f0;
          padding: 15px 40px;
          display: flex; align-items: center; justify-content: space-between;
          position: sticky; top: 0; z-index: 50;
        }
        .hdr-left { display: flex; align-items: center; gap: 15px; }
        .hdr-logo { width: 45px; height: 45px; object-fit: contain; }
        .hdr-text h1 { font-size: 24px; font-weight: 700; color: #1e293b; }
        .hdr-text h1 .blue { color: #2563eb; }

        .hdr-right { display: flex; align-items: center; gap: 20px; }
        
        .btn-cerrar {
          padding: 8px 16px; border-radius: 8px;
          background: #f1f5f9; color: #1e293b; font-weight: 600; font-size: 13px;
          border: 1px solid #e2e8f0; cursor: pointer; transition: all 0.2s;
        }
        .btn-cerrar:hover { background: #e2e8f0; }

        /* ── MAIN CONTENT (CENTRADOR) ── */
        .content-area {
          flex-grow: 1; display: flex; flex-direction: column; 
          align-items: center; justify-content: center; padding: 40px;
        }

        .welcome-text { text-align: center; margin-bottom: 50px; }
        .welcome-text h2 { font-size: 32px; color: #0f172a; font-weight: 800; }
        .welcome-text p { color: #64748b; font-size: 18px; margin-top: 8px; }

        /* ── GRID (Ajustado para 2 columnas) ── */
        .grid-main {
          display: grid; grid-template-columns: repeat(2, 1fr);
          gap: 40px; width: 100%; max-width: 900px;
        }

        .card-mod {
          background: #fff; border-radius: 32px; padding: 45px 30px;
          display: flex; flex-direction: column; align-items: center;
          border: 1px solid #f1f5f9; cursor: pointer;
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          box-shadow: 0 10px 30px -10px rgba(0,0,0,0.05);
        }
        .card-mod:hover {
          transform: translateY(-12px);
          box-shadow: 0 30px 60px -15px rgba(0,0,0,0.12);
        }

        .icon-bubble {
          width: 100px; height: 100px; border-radius: 24px;
          display: flex; align-items: center; justify-content: center;
          color: white; margin-bottom: 25px;
          box-shadow: 0 12px 24px -6px var(--shadow-color);
        }

        .mod-label {
          font-size: 14px; font-weight: 800; color: #334155;
          text-transform: uppercase; letter-spacing: 0.1em;
          line-height: 1.4; text-align: center; white-space: pre-line;
        }

        /* ── FOOTER ── */
        .site-footer { padding: 30px; text-align: center; color: #94a3b8; font-size: 11px; letter-spacing: 0.3em; font-weight: 700; }
        
        @media (max-width: 768px) {
          .grid-main { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="cibernetica-root">
        <header className="hdr">
          <div className="hdr-left">
            <img src={logoImg} alt="Logo" className="hdr-logo" />
            <div className="hdr-text">
              <h1><span className="blue">Seguridad</span> Cibernética</h1>
            </div>
          </div>
          <div className="hdr-right">
            {/* ⚠️ ESTE ES EL BOTÓN QUE TE DEVUELVE AL PORTAL PRINCIPAL ⚠️ */}
            <button
              onClick={onClose}
              className="btn-cerrar"
              aria-label="Volver al Portal"
            >
              ← Volver
            </button>
          </div>
        </header>

        <main className="content-area">
          <div className="welcome-text">
            <h2>Centro de Operaciones</h2>
            <p>Selecciona un módulo para ver detalles y acciones disponibles.</p>
          </div>

          <div className="grid-main">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div
                  key={mod.id}
                  className="card-mod"
                  // ⚠️ AQUÍ ESTÁ EL CAMBIO: Ya no usa window.location.hash
                  onClick={() => setActiveSubModule(mod.id)}
                >
                  <div className="icon-bubble" style={{ background: mod.gradient, '--shadow-color': mod.shadowColor } as React.CSSProperties}>
                    <Icon size={44} />
                  </div>
                  <span className="mod-label">{mod.newTitle}</span>
                </div>
              );
            })}
          </div>
        </main>

        <footer className="site-footer">
          SICORP • SEGURIDAD INTEGRAL CORPORATIVA • 2026
        </footer>
      </div>
    </>
  );
}