import React from 'react'

type ExpandButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  onClick?: () => void
  title?: string
  label?: string
  className?: string
  style?: React.CSSProperties
  icon?: React.ReactNode
}

const DefaultIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" /></svg>
)

export default function ExpandButton({ onClick, title = 'Ver en pantalla completa', label = 'Ampliar', className = '', style = {}, icon, ...rest }: ExpandButtonProps) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={className}
      {...rest}
      style={{
        background: '#f1f5f9',
        border: '1px solid #e2e8f0',
        borderRadius: 7,
        padding: '5px 8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        fontSize: 11,
        fontWeight: 600,
        color: '#475569',
        flexShrink: 0,
        ...style,
      }}
    >
      {icon ?? <DefaultIcon />}
      <span className="expand-label">{label}</span>
    </button>
  )
}
