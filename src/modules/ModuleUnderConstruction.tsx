export default function ModuleUnderConstruction({ title }: { title?: string }) {
  return (
    <div style={{
      padding: '24px 32px',
      height: '100%',
      boxSizing: 'border-box',
      background: '#f8f7f4',
      fontFamily: "'Georgia', 'Times New Roman', serif",
    }}>
      {/* Top bar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 32 }}>
        <button
          onClick={() => (window.location.hash = '')}
          style={{
            padding: '9px 18px',
            background: 'transparent',
            border: '1.5px solid #c9c5bb',
            borderRadius: 8,
            cursor: 'pointer',
            fontSize: 13,
            color: '#5c5751',
            fontFamily: 'inherit',
            letterSpacing: '0.03em',
            transition: 'all 0.15s',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = '#ede9e2'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#9e9890'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#c9c5bb'
          }}
        >
          ← Volver
        </button>
        <button
          onClick={() => {
            try {
              window.location.href = '/'
            } catch {
              window.history.length > 1 && window.history.back()
            }
          }}
          style={{
            padding: '9px 18px',
            background: 'transparent',
            border: '1.5px solid #c9c5bb',
            borderRadius: 8,
            cursor: 'pointer',
            fontSize: 13,
            color: '#5c5751',
            fontFamily: 'inherit',
            letterSpacing: '0.03em',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = '#ede9e2'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#9e9890'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent'
            ;(e.currentTarget as HTMLButtonElement).style.borderColor = '#c9c5bb'
          }}
        >
          Cerrar
        </button>
      </div>

      {/* Main card */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100% - 120px)',
        borderRadius: 20,
        background: '#ffffff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.04), 0 12px 40px rgba(0,0,0,0.07)',
        border: '1px solid #e8e4dc',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Subtle decorative background grid */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(#e8e4dc 1px, transparent 1px), linear-gradient(90deg, #e8e4dc 1px, transparent 1px)',
          backgroundSize: '40px 40px',
          opacity: 0.35,
          pointerEvents: 'none',
        }} />

        {/* Decorative corner accent */}
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: 180,
          height: 180,
          background: 'radial-gradient(circle at top right, #f5efe4 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: 180,
          height: 180,
          background: 'radial-gradient(circle at bottom left, #edf5f0 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />

        {/* Content */}
        <div style={{
          textAlign: 'center',
          padding: '48px 40px',
          position: 'relative',
          zIndex: 1,
          maxWidth: 480,
        }}>
          {/* Icon */}
          <div style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #f5efe4 0%, #e8e0d2 100%)',
            border: '1.5px solid #d4ccbf',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 28px',
            fontSize: 28,
            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
          }}>
            🔧
          </div>

          {/* Title */}
          <h2 style={{
            margin: '0 0 12px',
            fontSize: 26,
            fontWeight: 400,
            color: '#2d2a26',
            letterSpacing: '-0.02em',
            lineHeight: 1.2,
          }}>
            {title ?? 'Módulo'}
          </h2>

          {/* Divider */}
          <div style={{
            width: 40,
            height: 2,
            background: 'linear-gradient(90deg, #c9a96e, #a8c4a0)',
            borderRadius: 2,
            margin: '16px auto',
          }} />

          {/* Description */}
          <p style={{
            color: '#8a8278',
            fontSize: 15,
            lineHeight: 1.65,
            margin: '0 0 28px',
            fontStyle: 'italic',
          }}>
            Este apartado está en construcción.<br />
            Pronto estará disponible.
          </p>

          {/* Badge */}
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            background: '#fdf8f0',
            border: '1px solid #e0d5c4',
            borderRadius: 999,
            fontSize: 12,
            color: '#9a7c50',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            fontFamily: "'Georgia', serif",
          }}>
            <span style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#c9a96e',
              display: 'inline-block',
              animation: 'pulse 1.8s ease-in-out infinite',
            }} />
            En desarrollo
          </span>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }
      `}</style>
    </div>
  )
}