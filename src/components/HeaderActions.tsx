import { X } from 'lucide-react';

interface HeaderActionsProps {
  pbiUrl?: string;       // URL del reporte de Power BI (opcional)
  onClose?: () => void;  // Función para cerrar (opcional, tiene valor por defecto)
  hideClose?: boolean;   // Oculta botón cerrar (opcional)
}

export default function HeaderActions({
  pbiUrl,
  onClose = () => { window.location.hash = ''; }, // Cierra volviendo a la vista principal
  hideClose = false,
}: HeaderActionsProps) {
  const isEmbeddedMenu = (() => {
    if (typeof window === 'undefined') return false;
    try {
      const isIframe = window.self !== window.top;
      const isPortalMenu = document.body?.dataset?.embeddedMenu === '1';
      return isIframe || isPortalMenu;
    } catch {
      return true;
    }
  })();
  const shouldShowClose = !hideClose && !isEmbeddedMenu;

  return (
    <>
      {/* Estilos encapsulados solo para estos botones */}
      <style>{`
        .db-btn-pbi { display: inline-flex; align-items: center; gap: 8px; background: linear-gradient(135deg,#f59e0b,#d97706); color: #fff; font-size: 12px; font-weight: 800; border: none; border-radius: 8px; padding: 6px clamp(10px,1.2vw,14px); cursor: pointer; white-space: nowrap; box-shadow: 0 2px 8px rgba(245,158,11,0.3); }
        .db-btn-pbi svg { width: 16px; height: 16px; flex-shrink: 0; }
        .db-btn-close { display: inline-flex; align-items: center; gap: 6px; background: #f1f5f9; color: #475569; border: 1px solid #e2e8f0; font-size: 12px; font-weight: 700; border-radius: 8px; padding: 6px clamp(10px,1.2vw,14px); cursor: pointer; white-space: nowrap; transition: all 0.15s; }
        .db-btn-close:hover { background: #e2e8f0; color: #0f172a; }

        /* En pantallas pequeñas y portátiles 14"/13" solo mostramos el icono para ahorrar espacio */
        @media (max-width: 1440px) {
          .db-btn-pbi span, .db-btn-close span { display: none; }
          .db-btn-pbi { padding-inline: 10px; border-radius: 8px; }
          .db-btn-close { padding-inline: 10px; }
        }

        /* Mobile: mantener comportamiento compacto y centrar iconos */
        @media (max-width: 640px) {
          .db-btn-pbi span, .db-btn-close span { display: none; }
          .db-btn-pbi { padding-inline: 8px; border-radius: 8px; }
          .db-btn-close { padding-inline: 8px; }
        }
      `}</style>

      {/* Solo renderiza el botón si se proporciona una URL */}
      {pbiUrl && (
        <button
          className="db-btn-pbi"
          onClick={() => window.open(pbiUrl, '_blank', 'noopener,noreferrer')}
          aria-label="Abrir en Power BI"
          title="Abrir en Power BI"
        >
          {/* Icono simple representando el logo de Power BI (barras). Mantener en blanco para contraste contra el fondo naranja. */}
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
            <rect x="3" y="13" width="3" height="8" rx="1" fill="#FFFFFF" />
            <rect x="8" y="9" width="3" height="12" rx="1" fill="#FFFFFF" />
            <rect x="13" y="5" width="3" height="16" rx="1" fill="#FFFFFF" />
            <rect x="18" y="3" width="2" height="18" rx="1" fill="#FFFFFF" />
          </svg>
          <span>Ver Power BI</span>
        </button>
      )}

      {shouldShowClose && (
        <button className="db-btn-close" onClick={onClose}>
          <span>CERRAR</span> <X style={{ width: 14, height: 14 }} />
        </button>
      )}
    </>
  );
}