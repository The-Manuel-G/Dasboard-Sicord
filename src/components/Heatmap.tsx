// @ts-nocheck
import { useMemo } from "react";

const fmt = (v) => {
  if (v == null) return "—";
  if (v >= 1_000_000) return `RD$${(v/1_000_000).toFixed(2)}M`;
  if (v >= 1_000) return `RD$${(v/1_000).toFixed(1)}K`;
  return `RD$${v.toFixed(0)}`;
};
const fmtFull = (v) => v != null ? `RD$${v.toLocaleString("es-DO",{minimumFractionDigits:2})}` : "—";

function SectionTitle({ children, accent }) {
  return (
    <div style={{display:"flex", alignItems:"center", gap:10, marginBottom:16}}>
      <div style={{width:6, height:24, borderRadius:4, background: accent || "#6366f1", boxShadow:`0 6px 18px ${accent||"#6366f1"}22`}}/>
      <h2 style={{margin:0, fontSize:16, fontWeight:800, color:"#0f172a", letterSpacing:-0.3}}>{children}</h2>
    </div>
  );
}

export default function Heatmap({ totalsRaw, years, monthOrder, monthLabels, yearColors }){
  const heatmapData = useMemo(() => {
    return years.map(y => {
      const obj = { year: y };
      monthOrder.forEach(m => {
        const row = totalsRaw.find(r => r.year === y && r.month === m);
        obj[m] = row?.perdidas_gral || 0;
      });
      return obj;
    });
  }, [totalsRaw, years, monthOrder]);

  const heatMax = useMemo(() => Math.max(...heatmapData.flatMap(r => monthOrder.map(m => r[m]))), [heatmapData, monthOrder]);

  const heatColor = (v) => {
    const ratio = heatMax ? v / heatMax : 0;
    if (ratio > 0.75) return "#ef4444";
    if (ratio > 0.5) return "#f97316";
    if (ratio > 0.25) return "#eab308";
    if (ratio > 0.1) return "#22c55e";
    return "#1e293b";
  };

  return (
    <div style={{background:"#f3f4f6",border:"1px solid #e6e9ef",borderRadius:16,padding:"1.5rem",boxShadow:"0 8px 24px rgba(15,23,42,0.06)"}}>
      <SectionTitle accent="#f97316">Mapa de Calor — Pérdida General por Año y Mes</SectionTitle>
      <p style={{fontSize:13,color:"#475569",marginBottom:20}}>Intensidad de color refleja el monto de pérdidas. Rojo = mayor impacto financiero.</p>

      {/* Legend */}
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:20}}>
        <span style={{fontSize:11,color:"#64748b"}}>Bajo</span>
        {["#1e293b","#22c55e","#eab308","#f97316","#ef4444"].map((c,i)=>(
          <div key={i} style={{width:32,height:16,background:c,borderRadius:3}}/>
        ))}
        <span style={{fontSize:11,color:"#64748b"}}>Alto</span>
        <span style={{fontSize:11,color:"#64748b",marginLeft:16}}>Máx: {fmt(heatMax)}</span>
      </div>

      <div style={{overflowX:"auto"}}>
        <table style={{borderCollapse:"separate",borderSpacing:6,fontSize:13,minWidth:640,background:"transparent"}}>
          <thead>
            <tr>
              <th style={{padding:"8px 16px",color:"#475569",fontWeight:800,textAlign:"left"}}>Año</th>
              {monthOrder.map(m=>(
                <th key={m} style={{padding:"8px 10px",color:"#475569",fontWeight:700,textAlign:"center",width:72}}>{monthLabels[m]}</th>
              ))}
              <th style={{padding:"8px 12px",color:"#475569",fontWeight:800,textAlign:"right"}}>Total</th>
            </tr>
          </thead>
          <tbody>
            {heatmapData.map((row,i)=>{
              const rowTotal = monthOrder.reduce((s,m)=>s+row[m],0);
              return (
                <tr key={row.year}>
                  <td style={{padding:"10px 16px",fontWeight:900,color:yearColors[i]||"#0f172a", fontSize:14}}>{row.year}</td>
                  {monthOrder.map(m=>{
                    const v = row[m];
                    const bg = heatColor(v);
                    return (
                      <td key={m} style={{
                        padding:"8px 6px", textAlign:"center",
                        background:bg, borderRadius:8,
                        color: v/heatMax > 0.25 ? "#fff":"#0f172a",
                        fontWeight:700, fontSize:12,
                        transition:"transform .15s, box-shadow .12s",cursor:"default",
                        boxShadow: v/heatMax > 0.25 ? "inset 0 -6px 18px rgba(0,0,0,0.12)" : "none",
                      }}
                        title={`${row.year} ${m}: ${fmtFull(v)}`}
                      >
                        {v > 0 ? fmt(v).replace("RD$","") : "—"}
                      </td>
                    );
                  })}
                  <td style={{padding:"8px 14px",textAlign:"right",fontWeight:900,fontSize:13,color:yearColors[i]||"#0f172a"}}>{fmt(rowTotal)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
