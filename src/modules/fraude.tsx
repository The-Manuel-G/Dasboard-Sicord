// @ts-nocheck
import { useState, useEffect, useMemo } from "react";
import {
  BarChart, Bar, AreaChart, Area, RadarChart, Radar,
  PolarGrid, PolarAngleAxis, ComposedChart, PieChart, Pie, Cell,
  LineChart, Line, LabelList,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import Heatmap from "../components/Heatmap";
import { TOTALS_RAW as MONTHLY_TOTALS, MONTH_ORDER, MONTH_LABELS, YEARS as MONTH_YEARS, YEAR_COLORS as MONTH_YEAR_COLORS } from "../data/monthlyTotals";
import HeaderActions from '../components/HeaderActions';

const PBI_URL = "https://ntppbirpt0001/Reports/powerbi/Proteccion_Integral/Tableros_Produccion/Aseguramiento_de_Ingresos/Revisi%C3%B3n%20de%20Operaciones%20AI";

// ─────────────────────────────────────────────────────────────────────────────
// DATOS BASE
// ─────────────────────────────────────────────────────────────────────────────
const ANNUAL = {
  "2016": { robo: 9902969.01,  fraude: 6607371.83  },
  "2017": { robo: 6444163.10,  fraude: 10519615.19 },
  "2018": { robo: 6825147.44,  fraude: 11025822.15 },
  "2019": { robo: 4460963.66,  fraude: 11988940.43 },
  "2020": { robo: 4915722.93,  fraude: 7642133.54  },
  "2021": { robo: 22687710.65, fraude: 11663073.07 },
  "2022": { robo: 9888722.91,  fraude: 15895585.99 },
  "2023": { robo: 10876177.46, fraude: 18443520.17 },
  "2024": { robo: 11425511.37, fraude: 20431341.52 },
  "2025": { robo: 10192786.27, fraude: 12539742.97 },
  "2026": { robo: 0, fraude: 0 }, 
};
const TOLERANCE = {
  "2018":14000000,"2019":16500000,"2020":15100000,"2021":12200000,
  "2022":25000000,"2023":21000000,"2024":26500000,"2025":35000000,"2026":21000000,
};
const INC = {
  "2023":{fraude:8449,robo:285},
  "2024":{fraude:7017,robo:716},
  "2025":{fraude:9051,robo:292},
  "2026":{fraude:0,robo:0},
};

const ALL_YEARS = Object.keys(ANNUAL); 

const RAW_DATA = ALL_YEARS.map(y => ({
  year: y,
  fraude:    ANNUAL[y].fraude,
  robo:      ANNUAL[y].robo,
  total:     ANNUAL[y].fraude + ANNUAL[y].robo,
  tolerance: TOLERANCE[y] || 35000000,
  inc_fraude: INC[y]?.fraude || 0,
  inc_robo:   INC[y]?.robo   || 0,
  inc_total:  (INC[y]?.fraude || 0) + (INC[y]?.robo || 0),
}));

const MOCK_MONTHLY_DATA = ALL_YEARS.flatMap(y => {
  const baseFraude = ANNUAL[y].fraude / 12;
  const baseRobo   = ANNUAL[y].robo   / 12;
  const baseIncF   = (INC[y]?.fraude || 0) / 12;
  const baseIncR   = (INC[y]?.robo   || 0) / 12;
  return Array.from({length:12},(_,i)=>{
    const factor = 0.9 + Math.random()*0.2; 
    const fraude = Math.max(0, baseFraude * factor);
    const robo   = Math.max(0, baseRobo   * factor);
    const inc_fraude = Math.max(0, Math.round(baseIncF * factor));
    const inc_robo   = Math.max(0, Math.round(baseIncR * factor));
    const monthIndex = i+1;
    const monthCode  = MONTH_ORDER[i]; 
    return {
      year: y,
      month: monthIndex,
      monthCode,
      fraude,
      robo,
      total: fraude + robo,
      inc_fraude,
      inc_robo,
      inc_total: inc_fraude + inc_robo,
      tolerance: (TOLERANCE[y] || 0)/12,
    };
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// FORMATTERS
// ─────────────────────────────────────────────────────────────────────────────
const fmtM = v => {
  if (!v && v !== 0) return "-";
  if (v >= 1_000_000) return `$${(v/1_000_000).toFixed(1)}M`;
  if (v >= 1_000)     return `$${(v/1_000).toFixed(0)}k`;
  return `$${Math.round(v)}`;
};
const fmtCurrency = v =>
  new Intl.NumberFormat("es-DO",{style:"currency",currency:"DOP",maximumFractionDigits:0}).format(v);
const fmtNum = v => new Intl.NumberFormat("es-DO").format(v);
const fmtUS  = v => new Intl.NumberFormat("en-US").format(Math.round(v||0));
const COLORS = { fraude:"#ef4444", robo:"#f59e0b", total:"#6366f1" };

// ─────────────────────────────────────────────────────────────────────────────
// SHARED UI
// ─────────────────────────────────────────────────────────────────────────────
const Card = ({children,style={}}) => (
  <div style={{background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",
    boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"8px 10px",
    display:"flex",flexDirection:"column",...style}}>
    {children}
  </div>
);

const CardTitle = ({children,badge}) => (
  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8}}>
    <span style={{fontWeight:700,fontSize:14,color:"#334155"}}>{children}</span>
    {badge}
  </div>
);

const CTip = ({active,payload,label,currency=true}) => {
  if (!active||!payload?.length) return null;
  return (
    <div style={{background:"#1e293b",color:"#f1f5f9",borderRadius:8,
      padding:"10px 14px",fontSize:12,boxShadow:"0 8px 24px #0005",zIndex:1000}}>
      <p style={{marginBottom:6,fontWeight:700,color:"#94a3b8"}}>{label}</p>
      {payload.map((p,i)=>(
        <p key={i} style={{margin:"2px 0",color:p.color||p.fill||"#e2e8f0",fontWeight:600}}>
          {p.name}: {currency ? fmtM(p.value) : fmtNum(p.value)}
        </p>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// TAB RESUMEN 
// ─────────────────────────────────────────────────────────────────────────────
function TabOverview({data, typeFilter, isLoading, useMonthly=false, monthlyData=[], hideTolerance=false, onYearClick}) {
  const showFraude = typeFilter !== "robo";
  const showRobo   = typeFilter !== "fraude";
  const chartData  = useMonthly ? monthlyData : data;
  const isEmpty    = chartData.length===0;
  const axisKey    = useMonthly ? "label" : "year";

  if(isLoading) return <div style={{padding:32,textAlign:"center",color:"#475569"}}>Cargando...</div>;

  return (
    <div style={{display:"flex",flexDirection:"column",gap:6,height:"100%",minHeight:0,maxWidth:1200,margin:"0 auto",width:"100%"}}>
      <div style={{flex:1,minHeight:0,display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
        <div style={{display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden",background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"6px 8px"}}>
          <CardTitle badge={<span style={{fontSize:11,background:"#f1f5f9",color:"#64748b",
            padding:"2px 8px",borderRadius:4,border:"1px solid #e2e8f0"}}>Millones RD$</span>}>
            Evolución del Impacto Financiero
          </CardTitle>
            {isEmpty ? (
            <div style={{padding:16,textAlign:"center",color:"#94a3b8"}}>Sin datos para este filtro</div>
          ) : (
            <div style={{flex:1,minHeight:0}}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{top:8,right:16,bottom:0,left:0}}
                onClick={(e)=>{
                  try{
                    let year = null;
                    if(e && e.activePayload && e.activePayload[0] && e.activePayload[0].payload) {
                      year = e.activePayload[0].payload.year || e.activePayload[0].payload.label || e.activeLabel;
                    } else if(e && e.activeLabel) {
                      year = (typeof e.activeLabel === 'string' && e.activeLabel.includes('-')) ? e.activeLabel.split('-')[0] : e.activeLabel;
                    }
                    if(year && onYearClick) onYearClick(year);
                  }catch(err){/* ignore */}
                }}
              >
                <defs>
                  <linearGradient id="gF" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={COLORS.fraude} stopOpacity={0.5}/>
                    <stop offset="95%" stopColor={COLORS.fraude} stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={COLORS.robo} stopOpacity={0.5}/>
                    <stop offset="95%" stopColor={COLORS.robo} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0"/>
                <XAxis dataKey={axisKey} tick={{fontSize:10,fill:"#94a3b8"}}/>
                <YAxis tickFormatter={fmtM} tick={{fontSize:10,fill:"#94a3b8"}} width={60}/>
                <Tooltip content={<CTip/>}/>
                <Legend wrapperStyle={{fontSize:12}}/>
                {showFraude && (
                  <Area type="monotone" dataKey="fraude" name="Fraude"
                    stroke={COLORS.fraude} strokeWidth={2.5} fill="url(#gF)"
                    dot={{r:3,fill:"#fff",stroke:COLORS.fraude,strokeWidth:2}}>
                  </Area>
                )}
                {showRobo && (
                  <Area type="monotone" dataKey="robo" name="Robo"
                    stroke={COLORS.robo} strokeWidth={2.5} fill="url(#gR)"
                    dot={{r:3,fill:"#fff",stroke:COLORS.robo,strokeWidth:2}}/>
                )}
              </AreaChart>
            </ResponsiveContainer>
            </div>
          )}
        </div>
        <div style={{display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden",background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"6px 8px"}}>
          <CardTitle badge={<span style={{fontSize:11,background:"#f1f5f9",color:"#64748b",
            padding:"2px 8px",borderRadius:4,border:"1px solid #e2e8f0"}}>Cantidad (#)</span>}>
            Volumen de Incidentes
          </CardTitle>
          {isEmpty ? (
            <div style={{padding:16,textAlign:"center",color:"#94a3b8"}}>Sin datos para este filtro</div>
          ) : (
            <div style={{flex:1,minHeight:0}}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.filter(d=>d.inc_total>0)} margin={{top:8,right:16,bottom:0,left:0}}
                onClick={(e)=>{
                  try{
                    let year = null;
                    if(e && e.activePayload && e.activePayload[0] && e.activePayload[0].payload) {
                      year = e.activePayload[0].payload.year || e.activePayload[0].payload.label || e.activeLabel;
                    } else if(e && e.activeLabel) {
                      year = (typeof e.activeLabel === 'string' && e.activeLabel.includes('-')) ? e.activeLabel.split('-')[0] : e.activeLabel;
                    }
                    if(year && onYearClick) onYearClick(year);
                  }catch(err){/* ignore */}
                }}
              >
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0"/>
                <XAxis dataKey={axisKey} tick={{fontSize:11,fill:"#94a3b8"}}/>
                <YAxis tick={{fontSize:10,fill:"#94a3b8"}} width={50}/>
                <Tooltip content={<CTip currency={false}/>}/>
                <Legend wrapperStyle={{fontSize:12}}/>
                {showFraude && (
                  <Bar dataKey="inc_fraude" name="Fraude" stackId="a" fill={COLORS.fraude}>
                    <LabelList dataKey="inc_fraude" position="inside" formatter={fmtNum} style={{fill:'#fff', fontSize:10, fontWeight:700}}/>
                  </Bar>
                )}
                {showRobo   && (
                  <Bar dataKey="inc_robo" name="Robo" stackId="a" fill={COLORS.robo} radius={[4,4,0,0]}/>
                )}
              </BarChart>
            </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {!hideTolerance && !isEmpty && (
        <div style={{flex:1,minHeight:0,display:"flex",flexDirection:"column",overflow:"hidden",background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"6px 8px"}}>
          <CardTitle badge={
            <div style={{display:"flex",alignItems:"center",gap:12,fontSize:12}}>
              <span style={{display:"flex",alignItems:"center",gap:4}}>
                <span style={{width:12,height:12,background:"#6366f1",borderRadius:2,display:"inline-block"}}/> Total
              </span>
              <span style={{display:"flex",alignItems:"center",gap:4}}>
                <span style={{width:20,height:0,borderTop:"2px dashed #ef4444",display:"inline-block"}}/> Límite
              </span>
            </div>
          }>
            Tendencia Total vs Tolerancia
          </CardTitle>
          <div style={{flex:1,minHeight:0}}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{top:8,right:24,bottom:0,left:0}}>
              <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0"/>
              <XAxis dataKey={axisKey} tick={{fontSize:11,fill:"#94a3b8"}}/>
              <YAxis tickFormatter={fmtM} tick={{fontSize:10,fill:"#94a3b8"}} width={60} domain={[0,40000000]}/>
              <Tooltip content={<CTip/>}/>
              <Legend wrapperStyle={{fontSize:12}}/>
              <Bar dataKey="total" name="Pérdida" fill={COLORS.total} radius={[4,4,0,0]} barSize={32}/>
              <Line type="monotone" dataKey="tolerance" name="Límite" stroke={COLORS.fraude}
                strokeWidth={2.5} strokeDasharray="6 4" dot={{r:4,strokeWidth:2}}/>
            </ComposedChart>
          </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB COMPARATIVAS
// ─────────────────────────────────────────────────────────────────────────────
function TabComparative({data, monthlyData=[], useMonthly=false, typeFilter, isLoading, startYear, endYear, rangeMode, singleYear}) {
  const showFraude = typeFilter !== "robo";
  const showRobo   = typeFilter !== "fraude";
  const chartData  = useMonthly ? monthlyData : data;
  const axisKey    = useMonthly ? "label" : "year";
  const isEmpty    = chartData.length===0;
  const heatYears  = rangeMode
    ? MONTH_YEARS.filter(y=>y>=parseInt(startYear) && y<=parseInt(endYear))
    : MONTH_YEARS.filter(y=>y===parseInt(singleYear));
  const heatColors = heatYears.map(y=>{
    const idx = MONTH_YEARS.indexOf(y);
    return MONTH_YEAR_COLORS[idx] || "#6366f1";
  });

  if(isLoading) return <div style={{padding:32,textAlign:"center",color:"#475569"}}>Cargando...</div>;

  const sumFraude = chartData.reduce((s,d)=>s+d.fraude, 0);
  const sumRobo   = chartData.reduce((s,d)=>s+d.robo,   0);
  const donutData = [
    ...(showFraude && sumFraude > 0 ? [{name:"Fraude", value:sumFraude, color:"#ef4444"}] : []),
    ...(showRobo   && sumRobo   > 0 ? [{name:"Robo",   value:sumRobo,   color:"#f59e0b"}] : []),
  ];
  const radarData = chartData.map(d=>({
    axis:  useMonthly ? d.label : d.year,
    Fraude: d.fraude,
    Robo:   d.robo,
  }));

  return (
    <div style={{display:"flex",flexDirection:"column",gap:10,height:"100%",minHeight:0}}>
      <div className="resp-grid-2" style={{flex:1,minHeight:0}}>
        {showFraude && (
          <div style={{display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden",background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"6px 8px",height:"100%"}}>
            <CardTitle>
              <span style={{color:"#dc2626"}}>🔴 Comparativa Fraude</span>
            </CardTitle>
            {isEmpty ? (
              <div style={{padding:24,textAlign:"center",color:"#94a3b8"}}>Sin datos para este filtro</div>
            ) : (
              <div style={{flex:1,minHeight:0}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{top:4,right:80,bottom:4,left:8}}>
                  <XAxis type="number" hide/>
                  <YAxis type="category" dataKey={axisKey} tick={{fontSize:12,fill:"#475569",fontWeight:600}} width={useMonthly?70:40}/>
                  <Tooltip content={<CTip/>}/>
                  <Bar dataKey="fraude" name="Fraude" fill={COLORS.fraude} radius={[0,4,4,0]}
                    label={{position:"insideRight",fill:"#fff",fontWeight:700,fontSize:9,formatter:fmtM}}/>
                </BarChart>
              </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
        {showRobo && (
          <div style={{display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden",background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"6px 8px",height:"100%"}}>
            <CardTitle>
              <span style={{color:"#d97706"}}>🟠 Comparativa Robo</span>
            </CardTitle>
            {isEmpty ? (
              <div style={{padding:24,textAlign:"center",color:"#94a3b8"}}>Sin datos para este filtro</div>
            ) : (
              <div style={{flex:1,minHeight:0}}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical" margin={{top:4,right:80,bottom:4,left:8}}>
                  <XAxis type="number" hide/>
                  <YAxis type="category" dataKey={axisKey} tick={{fontSize:12,fill:"#475569",fontWeight:600}} width={useMonthly?70:40}/>
                  <Tooltip content={<CTip/>}/>
                  <Bar dataKey="robo" name="Robo" fill={COLORS.robo} radius={[0,4,4,0]}
                    label={{position:"insideRight",fill:"#fff",fontWeight:700,fontSize:9,formatter:fmtM}}/>
                </BarChart>
              </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="resp-grid-2" style={{flex:1,minHeight:0}}>
        <div style={{display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden",background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"6px 8px",height:"100%"}}>
          <CardTitle>Perfil de Riesgo Multidimensional</CardTitle>
          {isEmpty ? (
            <div style={{padding:24,textAlign:"center",color:"#94a3b8",flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>Sin datos para este filtro</div>
          ) : (
          <div style={{flex:1,minHeight:0}}>
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0"/>
              <PolarAngleAxis dataKey="axis" tick={{fontSize:9,fill:"#475569"}}/>
              {showFraude && <Radar name="Fraude" dataKey="Fraude" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2}/>}
              {showRobo   && <Radar name="Robo"   dataKey="Robo"   stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2}/>}
              <Legend wrapperStyle={{fontSize:12}}/>
              <Tooltip content={<CTip/>}/>
            </RadarChart>
          </ResponsiveContainer>
          </div>
          )}
        </div>

        <div style={{display:"flex",flexDirection:"column",minHeight:0,overflow:"hidden",background:"#fff",borderRadius:10,border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.05)",padding:"6px 8px",height:"100%"}}>
          <CardTitle>Proporción de Pérdidas (años seleccionados)</CardTitle>
          {donutData.length === 0 ? (
            <div style={{padding:24,textAlign:"center",color:"#94a3b8",flex:1,display:"flex",alignItems:"center",justifyContent:"center"}}>Sin datos para este filtro</div>
          ) : (
          <div style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1,justifyContent:"center"}}>
            <div style={{position:"relative",width:180,height:180}}>
              <PieChart width={180} height={180}>
                <Pie data={donutData} cx={90} cy={90} innerRadius={54} outerRadius={82}
                  dataKey="value" paddingAngle={2}>
                  {donutData.map((e,i)=><Cell key={i} fill={e.color}/>)}
                </Pie>
                <Tooltip formatter={v=>[fmtM(v)]}/>
              </PieChart>
              <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",
                alignItems:"center",justifyContent:"center",pointerEvents:"none"}}>
                <span style={{fontSize:20,fontWeight:900,color:"#1e293b"}}>
                  {fmtM(donutData.reduce((s,d)=>s+d.value,0))}
                </span>
                <span style={{fontSize:11,color:"#64748b"}}>Total</span>
              </div>
            </div>
            <div style={{display:"flex",gap:20,marginTop:12}}>
              {donutData.map(d=>(
                <div key={d.name} style={{display:"flex",alignItems:"center",gap:6,fontSize:13}}>
                  <div style={{width:12,height:12,borderRadius:"50%",background:d.color}}/>
                  <span style={{color:"#64748b",fontWeight:500}}>{d.name}</span>
                </div>
              ))}
            </div>
          </div>
          )}
        </div>
      </div>

      <div className="heatmap-shell" style={{flex:1,minHeight:0,overflow:"hidden"}}>
        <Heatmap totalsRaw={MONTHLY_TOTALS}
          years={heatYears.length?heatYears:MONTH_YEARS}
          monthOrder={MONTH_ORDER}
          monthLabels={MONTH_LABELS}
          yearColors={heatColors.length?heatColors:MONTH_YEAR_COLORS}/>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// TAB DETALLE 
// ─────────────────────────────────────────────────────────────────────────────
function TabDetails({data, typeFilter, isLoading}) {
  const showFraude = typeFilter !== "robo";
  const showRobo   = typeFilter !== "fraude";
  if(isLoading) return <div style={{padding:32,textAlign:"center",color:"#475569"}}>Cargando...</div>;

  const sumFraude   = data.reduce((s,d)=>s+d.fraude,0);
  const sumRobo     = data.reduce((s,d)=>s+d.robo,  0);
  const sumIncF     = data.reduce((s,d)=>s+d.inc_fraude,0);
  const sumIncR     = data.reduce((s,d)=>s+d.inc_robo,  0);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:10,height:"100%",minHeight:0}}>
      <Card style={{flex:1,minHeight:0,overflow:"auto"}}>
        <CardTitle>Matriz de Detalle Financiero</CardTitle>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
            <thead>
              <tr style={{background:"#f8fafc",borderBottom:"2px solid #e2e8f0"}}>
                <th style={{padding:"10px 16px",textAlign:"left",fontWeight:700,fontSize:11,
                  letterSpacing:0.5,textTransform:"uppercase",color:"#475569"}}>Año</th>
                {showFraude && <>
                  <th style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontSize:11,
                    textTransform:"uppercase",color:"#dc2626"}}>Fraude ($)</th>
                  <th style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontSize:11,
                    textTransform:"uppercase",color:"#dc2626"}}>Fraude (#)</th>
                </>}
                {showRobo && <>
                  <th style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontSize:11,
                    textTransform:"uppercase",color:"#d97706"}}>Robo ($)</th>
                  <th style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontSize:11,
                    textTransform:"uppercase",color:"#d97706"}}>Robo (#)</th>
                </>}
                <th style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontSize:11,
                  textTransform:"uppercase",color:"#475569",background:"#f8fafc"}}>Total ($)</th>
                <th style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontSize:11,
                  textTransform:"uppercase",color:"#475569",background:"#f8fafc"}}>Total (#)</th>
              </tr>
            </thead>
            <tbody>
              {[...data].reverse().map(d=>{
                const rowTotal = (showFraude ? d.fraude : 0) + (showRobo ? d.robo : 0);
                const rowInc   = (showFraude ? d.inc_fraude : 0) + (showRobo ? d.inc_robo : 0);
                return (
                  <tr key={d.year} style={{borderBottom:"1px solid #f1f5f9"}}
                    onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                  >
                    <td style={{padding:"10px 16px",fontWeight:600,color:"#0f172a"}}>{d.year}</td>
                    {showFraude && <>
                      <td style={{padding:"10px 16px",textAlign:"right",fontFamily:"monospace",color:"#dc2626",fontSize:12}}>{fmtCurrency(d.fraude)}</td>
                      <td style={{padding:"10px 16px",textAlign:"right",fontFamily:"monospace",color:"#dc262680"}}>{fmtNum(d.inc_fraude)}</td>
                    </>}
                    {showRobo && <>
                      <td style={{padding:"10px 16px",textAlign:"right",fontFamily:"monospace",color:"#d97706",fontSize:12}}>{fmtCurrency(d.robo)}</td>
                      <td style={{padding:"10px 16px",textAlign:"right",fontFamily:"monospace",color:"#d9770680"}}>{fmtNum(d.inc_robo)}</td>
                    </>}
                    <td style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontFamily:"monospace",fontSize:12,background:"#fafafa"}}>{fmtCurrency(rowTotal)}</td>
                    <td style={{padding:"10px 16px",textAlign:"right",fontWeight:700,fontFamily:"monospace",background:"#fafafa"}}>{fmtNum(rowInc)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="resp-grid-2" style={{flexShrink:0}}>
        <Card>
          <CardTitle>Costo Promedio por Incidente</CardTitle>
          <p style={{fontSize:11,color:"#94a3b8",marginBottom:16}}>Monto total ÷ Número de incidentes (años seleccionados)</p>
          <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:40,flex:1}}>
            {showFraude && (
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:28,fontWeight:900,color:"#ef4444"}}>
                  {sumIncF > 0 ? fmtM(sumFraude/sumIncF) : "N/A"}
                </div>
                <div style={{fontSize:11,color:"#94a3b8",marginTop:4}}>Fraude</div>
                {sumIncF > 0 && <div style={{fontSize:10,color:"#cbd5e1",marginTop:4}}>{fmtCurrency(sumFraude)} ÷ {fmtNum(sumIncF)}</div>}
              </div>
            )}
            {showFraude && showRobo && <div style={{width:1,height:48,background:"#e2e8f0"}}/>}
            {showRobo && (
              <div style={{textAlign:"center"}}>
                <div style={{fontSize:28,fontWeight:900,color:"#f59e0b"}}>
                  {sumIncR > 0 ? fmtM(sumRobo/sumIncR) : "N/A"}
                </div>
                <div style={{fontSize:11,color:"#94a3b8",marginTop:4}}>Robo</div>
                {sumIncR > 0 && <div style={{fontSize:10,color:"#cbd5e1",marginTop:4}}>{fmtCurrency(sumRobo)} ÷ {fmtNum(sumIncR)}</div>}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardTitle>Distribución de Riesgo</CardTitle>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart
              data={[
                ...(showFraude ? [{name:"Fraude", impacto: sumFraude+sumRobo>0 ? Math.round(sumFraude/(sumFraude+sumRobo)*100) : 0,
                  frecuencia: sumIncF+sumIncR>0 ? Math.round(sumIncF/(sumIncF+sumIncR)*100) : 0}] : []),
                ...(showRobo   ? [{name:"Robo",   impacto: sumFraude+sumRobo>0 ? Math.round(sumRobo/(sumFraude+sumRobo)*100) : 0,
                  frecuencia: sumIncF+sumIncR>0 ? Math.round(sumIncR/(sumIncF+sumIncR)*100) : 0}] : []),
              ]}
              layout="vertical" margin={{top:4,right:16,bottom:4,left:8}}>
              <XAxis type="number" hide/>
              <YAxis type="category" dataKey="name" width={50} tick={{fontSize:12,fill:"#475569"}}/>
              <Tooltip formatter={v=>[`${v}%`]}/>
              <Legend wrapperStyle={{fontSize:12}}/>
              <Bar dataKey="impacto"    name="% Impacto"    fill="#6366f1" radius={[0,3,3,0]}/>
              <Bar dataKey="frecuencia" name="% Frecuencia" fill="#cbd5e1" radius={[0,3,3,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DESGLOSE DE IMPACTO
// ─────────────────────────────────────────────────────────────────────────────
const YEAR_GRAD = {
  "2025":["#ef9a9a","#c65b5b"], "2024":["#93c5fd","#4f83c2"], "2023":["#86d7c5","#2f8f7a"],
  "2022":["#c4b5fd","#7a63b7"], "2021":["#f8c88f","#bf8547"], "2020":["#99e2d8","#3f9f92"],
  "2019":["#aab4ff","#5d67b3"], "2018":["#f5b3d2","#b96793"], "2017":["#9dd9e8","#4d92a6"],
  "2016":["#cbe7a4","#78984f"],
};
const YEAR_COLOR = {
  "2025":"#c65b5b","2024":"#4f83c2","2023":"#2f8f7a","2022":"#7a63b7","2021":"#bf8547",
  "2020":"#3f9f92","2019":"#5d67b3","2018":"#b96793","2017":"#4d92a6","2016":"#78984f",
};

// NUEVO: Paleta de colores para comparación múltiple
const COMP_COLORS = ["#b85c5c", "#4f83c2", "#2f8f7a", "#bf8547", "#7a63b7", "#b96793", "#4d92a6", "#9a6b4a"];

const QUICK_MONTHS = {
  "Q1":["ENE","FEB","MAR"], "Q2":["ABR","MAY","JUN"], "Q3":["JUL","AGO","SEP"], "Q4":["OCT","NOV","DIC"],
  "H1":["ENE","FEB","MAR","ABR","MAY","JUN"], "H2":["JUL","AGO","SEP","OCT","NOV","DIC"],
};

const CATS_DEF = [
  {title:"RDL",              cat:"fraude", w:{"2025":0.043,"2024":0.048,"2023":0.052,"2022":0.049,"2021":0.045,"2020":0.040,"2019":0.038,"2018":0.036,"2017":0.034,"2016":0.033}},
  {title:"SPT",              cat:"fraude", w:{"2025":0.049,"2024":0.052,"2023":0.048,"2022":0.044,"2021":0.042,"2020":0.038,"2019":0.036,"2018":0.034,"2017":0.032,"2016":0.031}},
  {title:"FRSCI",            cat:"fraude", w:{"2025":0.038,"2024":0.051,"2023":0.055,"2022":0.050,"2021":0.047,"2020":0.043,"2019":0.041,"2018":0.038,"2017":0.036,"2016":0.034}},
  {title:"FRSCA",            cat:"fraude", w:{"2025":0.033,"2024":0.038,"2023":0.041,"2022":0.037,"2021":0.035,"2020":0.032,"2019":0.030,"2018":0.028,"2017":0.026,"2016":0.025}},
  {title:"Bypass",           cat:"fraude", w:{"2025":0.044,"2024":0.058,"2023":0.062,"2022":0.056,"2021":0.053,"2020":0.048,"2019":0.046,"2018":0.043,"2017":0.041,"2016":0.039}},
  {title:"IRSF",             cat:"fraude", w:{"2025":0.065,"2024":0.072,"2023":0.078,"2022":0.070,"2021":0.066,"2020":0.060,"2019":0.058,"2018":0.054,"2017":0.052,"2016":0.049}},
  {title:"Contra Cargos TC", cat:"fraude", w:{"2025":0.098,"2024":0.110,"2023":0.095,"2022":0.086,"2021":0.081,"2020":0.074,"2019":0.071,"2018":0.066,"2017":0.063,"2016":0.060}},
  {title:"Brecha de Aprov",  cat:"fraude", w:{"2025":0.057,"2024":0.063,"2023":0.068,"2022":0.061,"2021":0.058,"2020":0.053,"2019":0.051,"2018":0.047,"2017":0.045,"2016":0.043}},
  {title:"Otros Fraude",     cat:"fraude", w:{"2025":0.028,"2024":0.032,"2023":0.035,"2022":0.032,"2021":0.030,"2020":0.027,"2019":0.026,"2018":0.024,"2017":0.023,"2016":0.022}},
  {title:"Cables",           cat:"robo",   w:{"2025":0.155,"2024":0.165,"2023":0.180,"2022":0.162,"2021":0.153,"2020":0.139,"2019":0.133,"2018":0.124,"2017":0.119,"2016":0.113}},
  {title:"Baterías",         cat:"robo",   w:{"2025":0.088,"2024":0.092,"2023":0.085,"2022":0.077,"2021":0.072,"2020":0.066,"2019":0.063,"2018":0.059,"2017":0.056,"2016":0.053}},
  {title:"Cobre",            cat:"robo",   w:{"2025":0.063,"2024":0.068,"2023":0.072,"2022":0.065,"2021":0.061,"2020":0.056,"2019":0.053,"2018":0.050,"2017":0.047,"2016":0.045}},
  {title:"C. Eléctricos",    cat:"robo",   w:{"2025":0.052,"2024":0.058,"2023":0.055,"2022":0.050,"2021":0.047,"2020":0.043,"2019":0.041,"2018":0.038,"2017":0.036,"2016":0.034}},
  {title:"Gas Oil",          cat:"robo",   w:{"2025":0.040,"2024":0.045,"2023":0.042,"2022":0.038,"2021":0.036,"2020":0.032,"2019":0.031,"2018":0.029,"2017":0.027,"2016":0.026}},
  {title:"G. Vandalismo",    cat:"robo",   w:{"2025":0.033,"2024":0.038,"2023":0.035,"2022":0.032,"2021":0.030,"2020":0.027,"2019":0.026,"2018":0.024,"2017":0.023,"2016":0.022}},
];

const DESGLOSE_DATA = CATS_DEF.map(cat => {
  const values = {};
  ALL_YEARS.forEach(y => {
    const base = ANNUAL[y][cat.cat === "fraude" ? "fraude" : "robo"];
    values[y] = Math.round(base * (cat.w[y] || 0.03)); 
  });
  return { title: cat.title, cat: cat.cat, values };
});

function DesgloseImpacto() {
  const [selYears, setSelYears]   = useState(["2024","2025","2026"]);
  const [catFilter, setCatFilter] = useState("all");
  const [search, setSearch]       = useState("");
  const [focusedCard, setFocusedCard] = useState(null);
  const [drillDownYear, setDrillDownYear] = useState(null);
  const [drillDownCardTitle, setDrillDownCardTitle] = useState(null);
  const [viewMode, setViewMode]   = useState("grid");
  const [selMonths, setSelMonths] = useState([]);
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  
  // Estados para comparación múltiple
  const [selCats, setSelCats]     = useState([]);
  const [catDrop, setCatDrop]     = useState(false);

  useEffect(()=>{
    if(selYears.length===0){
      setSelYears(["2024","2025","2026"]);
    }
  },[selYears]);

  useEffect(()=>{
    const onKey = (e)=>{
      if(e.key==="Escape") setFocusedCard(null);
    };
    window.addEventListener("keydown",onKey);
    return ()=>window.removeEventListener("keydown",onKey);
  },[]);

  useEffect(()=>{
    if(!focusedCard) {
      document.body.style.overflow = "";
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return ()=>{
      document.body.style.overflow = prevOverflow;
    };
  },[focusedCard]);

  useEffect(()=>{
    const onScroll = ()=>{
      setShowScrollButtons(window.scrollY > 400);
    };
    window.addEventListener("scroll",onScroll);
    onScroll();
    return ()=>window.removeEventListener("scroll",onScroll);
  },[]);

  const toggleY = y => setSelYears(p =>
    (p.includes(y) && p.length===1)
      ? p
      : p.includes(y)
        ? p.filter(x=>x!==y)
        : [...p,y].sort((a,b)=>parseInt(a)-parseInt(b))
  );

  const toggleCat = catTitle => setSelCats(p => 
    p.includes(catTitle) ? p.filter(x=>x!==catTitle) : [...p, catTitle]
  );

  const resetFilters = () => {
    setSelYears(["2024","2025","2026"]);
    setSelMonths([]);
    setCatFilter("all");
    setSearch("");
    setSelCats([]);
    setFocusedCard(null);
    setDrillDownYear(null);
    setDrillDownCardTitle(null);
  };

  const getLineStroke = (categoryTitle, index=0) => {
    const cat = DESGLOSE_DATA.find(c => c.title===categoryTitle)?.cat;
    const fraudeShades = ["#b85c5c", "#a34a4a", "#cc7777", "#8f3e3e"];
    const roboShades = ["#bf8547", "#a36f3a", "#d19b61", "#8c5f2f"];
    if(cat === "fraude") return fraudeShades[index % fraudeShades.length];
    if(cat === "robo") return roboShades[index % roboShades.length];
    return COMP_COLORS[index % COMP_COLORS.length];
  };

  const displayed = DESGLOSE_DATA
    .filter(d => catFilter==="all" || d.cat===catFilter)
    .filter(d => !search || d.title.toLowerCase().includes(search.toLowerCase()))
    .filter(d => selCats.length === 0 || selCats.includes(d.title));

  const monthButtonLabel = selMonths.length===0
    ? "Todos los meses"
    : selMonths.length===MONTH_ORDER.length
      ? "12 meses"
      : selMonths.length<=3
        ? selMonths.map(code=>MONTH_LABELS[code]||code).join(", ")
        : `${selMonths.length} meses`;
  const monthButtonLabelShort = monthButtonLabel.length > 14
    ? `${monthButtonLabel.slice(0,14)}…`
    : monthButtonLabel;
  
  const monthFactor = selMonths.length ? selMonths.length/12 : 1;

  // Data para LineChart comparativa superior
  const compData = selYears.map(y => {
    const obj = { year: y };
    selCats.forEach(cTitle => {
      const catDef = DESGLOSE_DATA.find(c => c.title === cTitle);
      if (catDef) obj[cTitle] = (catDef.values[y] || 0) * monthFactor;
    });
    return obj;
  });

  const getCategoryMonthlyBars = (cat, year) => {
    const annualType = ANNUAL[year]?.[cat.cat] || 0;
    const yearValue = cat.values[year] || 0;
    const ratio = annualType > 0 ? (yearValue / annualType) : 0;

    return MOCK_MONTHLY_DATA
      .filter(m => String(m.year) === String(year))
      .map(m => {
        const monthBase = cat.cat === "fraude" ? m.fraude : m.robo;
        const monthValue = annualType > 0 ? (monthBase * ratio) : (yearValue / 12);
        return {
          key: m.monthCode,
          label: MONTH_LABELS[m.monthCode] || m.monthCode,
          value: monthValue * monthFactor,
          isYear: false,
        };
      });
  };

  const renderCategoryCard = (cat, isFocused=false) => {
    const barsYears = selYears.length ? selYears : ["2024","2025","2026"];
    const yearCount = barsYears.length;

    const isDrillActive = !!drillDownYear && drillDownCardTitle === cat.title;
    const annualBars = barsYears.map(y => ({
      key: y,
      label: y,
      value: (cat.values[y] || 0) * monthFactor,
      isYear: true,
    }));
    const bars = isDrillActive ? getCategoryMonthlyBars(cat, drillDownYear) : annualBars;

    const barCount = bars.length;
    const compactBars = barCount > 6;
    const ultraBars = barCount > 10;
    const valFontSize = ultraBars ? 7 : (compactBars ? 8 : 11);
    const yearFontSize = ultraBars ? 7 : (compactBars ? 8 : (isFocused ? 12 : 10));
    const barGap = ultraBars ? 1 : (compactBars ? 2 : 4);
    const showBarValues = barCount <= 8;

    const allVals = [...bars.map(b=>b.value)];
    const maxVal  = Math.max(...allVals, 1) * 1.15;
    const v24     = (cat.values["2024"] || 0) * monthFactor;
    const vCurrent = bars.length ? bars[bars.length-1].value : 0;
    const diff    = vCurrent - v24;
    const isUp    = diff > 0;
    const diffPct = v24 > 0 ? Math.abs(diff/v24*100).toFixed(1) : "0.0";

    return (
      <div key={cat.title} style={{
        background:"#fff", borderRadius:16, border: selCats.includes(cat.title) ? "2px solid #4f46e5" : "1px solid #f1f5f9",
        boxShadow: selCats.includes(cat.title) ? "0 0 0 4px rgba(79,70,229,0.1)" : "0 6px 18px -8px rgba(0,0,0,0.18)",
        padding:isFocused?"1.25rem":"10px", display:"flex", flexDirection:"column",
        minHeight: isFocused ? "100%" : 220,
        position:"relative",
        transition:"all 0.3s ease",
        cursor:"default",
      }}
        onMouseEnter={e=>{ if(!isFocused){ e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow= selCats.includes(cat.title) ? "0 10px 20px rgba(79,70,229,0.2)" : "0 10px 20px rgba(0,0,0,0.12)"; }}}
        onMouseLeave={e=>{ if(!isFocused){ e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow= selCats.includes(cat.title) ? "0 0 0 4px rgba(79,70,229,0.1)" : "0 4px 6px -1px rgba(0,0,0,0.08)"; }}}
      >
        <div style={{position:"absolute",top:0,left:0,right:0,height:6,borderTopLeftRadius:16,borderTopRightRadius:16,
          background:cat.cat==="fraude"?COLORS.fraude:COLORS.robo}}/>

        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            {isDrillActive && (
              <button onClick={()=>{ setDrillDownYear(null); setDrillDownCardTitle(null); }} style={{
                border:"none", background:"#eef2ff", color:"#4f46e5", borderRadius:8,
                padding:"4px 10px", minWidth:116, fontSize:12, fontWeight:700, cursor:"pointer", whiteSpace:"nowrap"
              }}>← Volver</button>
            )}
            <span style={{fontWeight:700,fontSize:isFocused?16:14,color:"#0f172a"}}>{cat.title}</span>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:11,fontWeight:700,padding:"3px 7px",borderRadius:6,
              background:isUp?"#fee2e2":"#dcfce7",color:isUp?"#dc2626":"#16a34a"}}>
              {isUp?"▲":"▼"} {diffPct}% <span style={{fontWeight:400,opacity:0.75,fontSize:"0.8em"}}>vs '24</span>
            </span>
            {!isFocused ? (
              <button onClick={()=>setFocusedCard(cat)} style={{
                background:"transparent",border:"none",cursor:"pointer",
                fontSize:15,color:"#64748b",padding:"2px 4px",borderRadius:4,lineHeight:1
              }}>⤢</button>
            ) : (
              <button onClick={()=>setFocusedCard(null)} style={{
                background:"#0f172a",border:"none",cursor:"pointer",color:"#fff",
                fontSize:12,padding:"6px 10px",borderRadius:8,fontWeight:700
              }}>Cerrar</button>
            )}
          </div>
        </div>

        <div style={{flex:1,display:"flex",alignItems:"flex-end",
          justifyContent:"space-between",gap:barGap,paddingTop:isFocused?30:14,paddingBottom:isDrillActive?10:6,overflow:"hidden",transition:"all 0.3s ease"}}>

          {bars.map((b,idx)=>{
            const hp  = maxVal > 0 ? (b.value/maxVal)*100 : 0;
            const [c1,c2] = b.isYear
              ? (YEAR_GRAD[b.label] || ["#9fb2c7","#5e7893"])
              : (cat.cat === "fraude" ? ["#ef9a9a", "#c65b5b"] : ["#f8c88f", "#bf8547"]);
            const isBoundary = idx===0 || idx===bars.length-1;
            const showYearLabel = isDrillActive ? true : (!ultraBars || isBoundary || parseInt(b.label)%2===0);

            return (
              <div key={b.key} style={{display:"flex",flexDirection:"column",alignItems:"center",
                flex:1,height:"100%",justifyContent:"flex-end",transition:"all 0.3s ease",cursor:b.isYear?"pointer":"default"}}
                title={`${b.label}: ${fmtUS(b.value)}`}
                onClick={()=>{
                  if(!isDrillActive && b.isYear){
                    setDrillDownYear(b.label);
                    setDrillDownCardTitle(cat.title);
                  }
                }}
              >
                {showBarValues && (
                  <div style={{fontSize:valFontSize,fontWeight:700,color:"#1e293b",lineHeight:1.2,
                    marginBottom:2,whiteSpace:"nowrap",fontFeatureSettings:'"tnum"',transition:"all 0.3s ease",
                    maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis"}}>
                    {fmtUS(b.value)}
                  </div>
                )}

                <div style={{flex: 1, width: "100%", display: "flex", alignItems: "flex-end"}}>
                  <div style={{width:"100%",height:`${hp}%`,minHeight:4,borderRadius:"4px 4px 0 0",
                    background:`linear-gradient(180deg,${c1} 0%,${c2} 100%)`,
                    border:"1px solid rgba(15,23,42,0.10)",
                    boxShadow:"0 1px 2px rgba(15,23,42,0.12)",
                    transition:"all 0.3s ease"}}/>
                </div>

                <div style={{marginTop:4,fontSize:isDrillActive?10:yearFontSize,color:"#334155",
                  fontWeight:700,textTransform:"uppercase",lineHeight:1,transition:"all 0.3s ease",
                  maxWidth:"100%",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{showYearLabel ? b.label : ""}</div>
              </div>
            );
          })}

        </div>

        <div style={{borderTop:"1px solid #f1f5f9",paddingTop:8,marginTop:4,
          display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <span style={{fontSize:11,color:"#64748b",fontWeight:500}}>{isDrillActive ? `Total ${drillDownYear}` : "Total visible"}</span>
          <span style={{fontSize:13,color:"#0f172a",fontWeight:800}}>{fmtUS(bars.reduce((s,b)=>s+b.value,0))}</span>
        </div>
      </div>
    );
  };

  return (
    <div style={{height:"100%",background:"#f8fafc",padding:"8px 12px",overflow:"hidden",display:"flex",flexDirection:"column"}}>
      {catDrop && <div onClick={()=>setCatDrop(false)} style={{position:"fixed",inset:0,zIndex:40}}/>}

      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",
        paddingBottom:8,borderBottom:"1px solid #e2e8f0",marginBottom:8,flexWrap:"wrap",gap:8}}>
        <div>
          <h1 style={{fontSize:26,fontWeight:800,color:"#0f172a",letterSpacing:"-0.03em",margin:0}}>
            Desglose de Impacto
            <span title="Las barras muestran la pérdida por categoría para datos reales (anual o mensual)." style={{marginLeft:8,fontSize:16,color:"#94a3b8"}}>ℹ️</span>
          </h1>
          <p style={{color:"#64748b",fontWeight:500,fontSize:14,margin:"4px 0 0"}}>
            Robos y Fraudes (RD$) · Análisis Multianual
          </p>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:10,flexWrap:"wrap"}}>
          <div style={{position:"relative"}}>
            <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:"#94a3b8",fontSize:14}}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Buscar categoría..."
              style={{width:220,padding:"8px 32px 8px 32px",borderRadius:8,border:"1px solid #e2e8f0",
                fontFamily:"inherit",fontSize:14,color:"#0f172a",background:"#fff",outline:"none",minHeight:36}}/>
            {search && (
              <button onClick={()=>setSearch("")} style={{
                position:"absolute",right:6,top:"50%",transform:"translateY(-50%)",
                border:"none",background:"transparent",cursor:"pointer",color:"#94a3b8",fontWeight:800,fontSize:14
              }}>✕</button>
            )}
          </div>
          
          <div style={{position:"relative"}}>
            <button onClick={()=>setCatDrop(!catDrop)} style={{
              padding:"8px 16px",borderRadius:8,border: selCats.length > 0 ? "1px solid #4f46e5" : "1px solid #e2e8f0",
              fontFamily:"inherit",fontSize:14,fontWeight:700,cursor:"pointer",
              background: selCats.length > 0 ? "#eef2ff" : "#fff",
              color: selCats.length > 0 ? "#4f46e5" : "#475569", transition:"all .15s",
              display:"flex", alignItems:"center", gap:6, minHeight:36
            }}>
              ⊞ Comparar {selCats.length > 0 && `(${selCats.length})`}
            </button>
            
            {catDrop && (
              <div style={{position:"absolute",top:"115%",right:0,width:250,background:"#fff",
                border:"1px solid #e2e8f0",borderRadius:12,boxShadow:"0 10px 25px -5px rgba(0,0,0,0.1)",
                zIndex:50, maxHeight:320, overflowY:"auto", padding:12}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10,paddingBottom:10,borderBottom:"1px solid #f1f5f9"}}>
                  <span style={{fontSize:11,fontWeight:800,color:"#64748b",textTransform:"uppercase"}}>Selecciona 2 o más</span>
                  <button onClick={()=>setSelCats([])} style={{background:"none",border:"none",color:"#ef4444",fontSize:11,fontWeight:600,cursor:"pointer"}}>Limpiar</button>
                </div>
                {DESGLOSE_DATA.filter(d => catFilter==="all" || d.cat===catFilter).map(cat => (
                  <label key={cat.title} style={{display:"flex",alignItems:"center",gap:10,padding:"8px",cursor:"pointer",borderRadius:8,
                    background: selCats.includes(cat.title) ? "#f8fafc" : "transparent"}}>
                    <input type="checkbox" checked={selCats.includes(cat.title)} onChange={()=>toggleCat(cat.title)} style={{cursor:"pointer"}}/>
                    <span style={{fontSize:13,color: selCats.includes(cat.title) ? "#0f172a" : "#475569",fontWeight:500}}>{cat.title}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div style={{display:"flex",background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,padding:3,gap:3}}>
            {["all","fraude","robo"].map(f=>(
              <button key={f} onClick={()=>{setCatFilter(f); setSelCats([]);}} style={{
                padding:"4px 10px",borderRadius:6,border:"none",cursor:"pointer",fontFamily:"inherit",
                fontSize:12,fontWeight:700,minHeight:28,
                background:catFilter===f?"#eef2ff":"transparent",
                color:catFilter===f?"#4f46e5":"#64748b",transition:"all .15s"
              }}>{f==="all"?"Todo":f==="fraude"?"Fraude":"Robo"}</button>
            ))}
          </div>
          <div style={{display:"flex",background:"#fff",border:"1px solid #e2e8f0",borderRadius:8}}>
            <button onClick={()=>setViewMode("grid")} style={{
              padding:"4px 10px",border:"none",background:viewMode==="grid"?"#eef2ff":"transparent",
              borderRadius:"8px 0 0 8px",cursor:"pointer",fontWeight:700,fontSize:12,color:viewMode==="grid"?"#4f46e5":"#64748b"
            }}>🗂 Grid</button>
            <button onClick={()=>setViewMode("table")} style={{
              padding:"4px 10px",border:"none",background:viewMode==="table"?"#eef2ff":"transparent",
              borderRadius:"0 8px 8px 0",cursor:"pointer",fontWeight:700,fontSize:12,color:viewMode==="table"?"#4f46e5":"#64748b"
            }}>📑 Tabla</button>
          </div>
          
          {/* Filtro de meses */}
          <div style={{position:"relative"}}>
            <button onClick={()=>setMonthPickerOpen(o=>!o)} style={{
              display:"flex",alignItems:"center",gap:8,minWidth:0,maxWidth:170,
              background:"#fff",border:"1px solid #e2e8f0",padding:"4px 10px",
              borderRadius:8,cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:700,color:"#334155",minHeight:28
            }}>
              <span role="img" aria-label="calendar">📅</span>
              <span title={monthButtonLabel} style={{minWidth:0,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",display:"inline-block",maxWidth:110}}>
                {monthButtonLabelShort}
              </span>
            </button>
            {monthPickerOpen && (
              <>
                <div style={{position:"fixed",inset:0,zIndex:90}} onClick={()=>setMonthPickerOpen(false)}/>
                <div style={{position:"absolute",top:"calc(100% + 4px)",left:0,
                  background:"#fff",border:"1px solid #e2e8f0",borderRadius:8,
                  boxShadow:"0 10px 28px #0002",zIndex:100,minWidth:200,padding:8}}>
                  <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>
                    {Object.entries(QUICK_MONTHS).map(([label,arr])=>(
                      <button key={label} className="pill" style={{cursor:"pointer"}} onClick={()=>setSelMonths(arr)}>
                        {label}
                      </button>
                    ))}
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",
                    padding:"4px 8px 8px",borderBottom:"1px solid #f1f5f9",marginBottom:6}}>
                    <span style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase"}}>Meses</span>
                    <button onClick={()=>{
                      setSelMonths(selMonths.length===MONTH_ORDER.length ? [] : MONTH_ORDER.slice());
                    }} style={{fontSize:11,color:"#4f46e5",fontWeight:600,border:"none",background:"none",cursor:"pointer"}}>
                      {selMonths.length===MONTH_ORDER.length?"Ninguno":"Todos"}
                    </button>
                  </div>
                  {MONTH_ORDER.map(code=>(
                    <div key={code} onClick={()=>{
                      setSelMonths(prev => prev.includes(code) ? prev.filter(x=>x!==code) : [...prev,code]);
                    }} style={{
                      display:"flex",alignItems:"center",gap:8,padding:"6px 10px",
                      borderRadius:6,cursor:"pointer"
                    }}
                      onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                    >
                      <div style={{width:16,height:16,borderRadius:4,border:"2px solid #cbd5e1",
                        background:selMonths.includes(code)?"#4f46e5":"#fff",
                        display:"flex",alignItems:"center",justifyContent:"center"}}>
                        {selMonths.includes(code)&&<span style={{color:"#fff",fontSize:10,fontWeight:900}}>✓</span>}
                      </div>
                      <span style={{fontSize:13,fontWeight:500,color:"#334155"}}>{MONTH_LABELS[code]||code}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .pill{padding:6px 10px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;font-size:12px;font-weight:600;color:#475569;}
        .pill.reset{cursor:pointer;color:#4f46e5;border-style:dashed;}
        .empty-state{padding:18px;border:1px dashed #e2e8f0;border-radius:10px;color:#64748b;text-align:center;margin-bottom:12px;}
        .fs-close{position:fixed;top:12px;right:16px;z-index:210;background:#0f172acc;color:#fff;border:none;border-radius:999px;padding:8px 10px;font-weight:800;cursor:pointer;}
        .desglose-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:1200px;margin:0 auto;width:100%}
        @media (max-width: 1024px){.desglose-grid{grid-template-columns:repeat(2,1fr)}}
        @media (max-width: 640px){.desglose-grid{grid-template-columns:1fr}}
      `}</style>
      <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>
        {selYears.length !== ALL_YEARS.length && (
          <span className="pill">Años: {selYears.join(", ")}</span>
        )}
        {selMonths.length > 0 && (
          <span className="pill">Meses: {selMonths.map(m=>MONTH_LABELS[m]||m).join(", ")}</span>
        )}
        {catFilter !== "all" && <span className="pill">Tipo: {catFilter}</span>}
        {search && <span className="pill">Búsqueda: “{search}”</span>}
        <span className="pill reset" onClick={resetFilters}>Limpiar</span>
      </div>
      {displayed.length===0 && (
        <div className="empty-state">
          Sin resultados con los filtros actuales. <button onClick={resetFilters} style={{border:"none",background:"none",color:"#4f46e5",fontWeight:700,cursor:"pointer"}}>Restablecer filtros</button>
        </div>
      )}

      {/* Year chips */}
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12,flexWrap:"wrap"}}>
        <span style={{fontSize:13,fontWeight:600,color:"#64748b"}}>Años:</span>
        {ALL_YEARS.map(y=>(
          <button key={y} onClick={()=>toggleY(y)} style={{
            padding:"4px 10px",borderRadius:999,border:"none",cursor:"pointer",fontFamily:"inherit",
            fontSize:12,fontWeight:700,transition:"all .15s",minHeight:28,
            background:selYears.includes(y)?`${YEAR_COLOR[y]}22`:"#f1f5f9",
            color:selYears.includes(y)?"#0f172a":"#64748b",
            outline:selYears.includes(y)?`2px solid ${YEAR_COLOR[y]}`:"1px solid #e2e8f0",
          }}>{y}</button>
        ))}
        <button onClick={()=>setSelYears([...ALL_YEARS])} style={{
          padding:"4px 10px",borderRadius:6,border:"1px dashed #cbd5e1",background:"transparent",
          cursor:"pointer",fontSize:12,fontWeight:600,color:"#94a3b8",fontFamily:"inherit",minHeight:28
        }}>Todos</button>
        <button onClick={()=>setSelYears(["2024","2025","2026"])} style={{
          padding:"4px 10px",borderRadius:6,border:"1px dashed #cbd5e1",background:"transparent",
          cursor:"pointer",fontSize:12,fontWeight:600,color:"#94a3b8",fontFamily:"inherit",minHeight:28
        }}>Últimos 3</button>
      </div>

      {/* Gráfica Comparativa (Solo aparece si hay 2 o más seleccionados) */}
      {selCats.length >= 2 && (
        <div style={{marginBottom: 12}}>
          <div style={{background:"#fff", borderRadius:16, border:"1px solid #e2e8f0", padding:"1.25rem 1.5rem", boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}>
            <div style={{marginBottom: 12, display:"flex", justifyContent:"space-between", alignItems:"center"}}>
              <div>
                <h3 style={{margin:0, fontSize:16, fontWeight:800, color:"#0f172a"}}>📈 Comparativa Cruzada</h3>
                <p style={{margin:0, fontSize:12, color:"#64748b"}}>Mapa comparativo por año para {selCats.length} categorías</p>
              </div>
              <button onClick={()=>setSelCats([])} style={{padding:"6px 12px", background:"#fee2e2", color:"#dc2626", border:"none", borderRadius:6, fontSize:12, fontWeight:700, cursor:"pointer"}}>
                Cerrar Comparación
              </button>
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={compData} margin={{top:8,right:16,bottom:0,left:0}}>
                <CartesianGrid strokeDasharray="4 4" stroke="#dbe4ee"/>
                <XAxis dataKey="year" tick={{fontSize:12,fill:"#334155",fontWeight:600}}/>
                <YAxis tickFormatter={fmtM} tick={{fontSize:12,fill:"#334155",fontWeight:600}} width={64}/>
                <Tooltip content={<CTip/>}/>
                <Legend wrapperStyle={{fontSize:12}}/>
                {selCats.map((cTitle, i) => (
                  <Line
                    key={cTitle}
                    type="monotone"
                    dataKey={cTitle}
                    name={cTitle}
                    stroke={getLineStroke(cTitle, i)}
                    strokeWidth={3}
                    dot={{r:4,fill:"#fff",stroke:getLineStroke(cTitle, i),strokeWidth:2}}
                    activeDot={{r:6,fill:"#fff",stroke:getLineStroke(cTitle, i),strokeWidth:2}}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {viewMode==="grid" ? (
      <div className="desglose-grid">
        {displayed.map(cat => renderCategoryCard(cat,false))}
      </div>
      ) : (
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",background:"#fff",borderRadius:12,overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}>
            <thead style={{background:"#f8fafc",position:"sticky",top:0,zIndex:10}}>
              <tr>
                <th style={{textAlign:"left",padding:"10px 12px",fontSize:12,color:"#475569"}}>Categoría</th>
                <th style={{textAlign:"left",padding:"10px 12px",fontSize:12,color:"#475569"}}>Tipo</th>
                {selYears.map(y=>(
                  <th key={y} style={{textAlign:"right",padding:"10px 12px",fontSize:12,color:"#475569"}}>{y}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayed.map(cat=>(
                <tr key={cat.title} style={{borderBottom:"1px solid #f1f5f9"}}>
                  <td style={{padding:"10px 12px",fontWeight:700,color:"#0f172a"}}>{cat.title}</td>
                  <td style={{padding:"10px 12px",color:"#64748b",fontWeight:600}}>
                    <span style={{padding:"2px 8px",borderRadius:12,background:(cat.cat==="fraude"?COLORS.fraude:COLORS.robo)+"1A",
                      color:cat.cat==="fraude"?COLORS.fraude:COLORS.robo,fontSize:11,fontWeight:700,textTransform:"capitalize"}}>
                      {cat.cat}
                    </span>
                  </td>
                  {selYears.map(y=>(
                    <td key={y} style={{padding:"10px 12px",textAlign:"right",fontFeatureSettings:'\"tnum\"',color:"#0f172a"}}>{fmtUS((cat.values[y]||0)*monthFactor)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div style={{height:48}}/>

      {selCats.length > 0 && showScrollButtons && (
        <button
          onClick={()=>setSelCats([])}
          style={{
            position:"fixed",
            bottom:"80px",
            right:"30px",
            zIndex:1000,
            background:"#4f46e5",
            color:"#fff",
            border:"none",
            borderRadius:999,
            padding:"12px 18px",
            fontSize:13,
            fontWeight:700,
            boxShadow:"0 12px 28px rgba(15,23,42,0.35)",
            cursor:"pointer"
          }}
        >
          Limpiar selección
        </button>
      )}

      {focusedCard && (
        <div style={{position:"fixed",inset:0,zIndex:500,background:"rgba(255,255,255,0.86)",backdropFilter:"blur(5px)",padding:"2.5vh 2vw"}}>
          <div style={{width:"100%",height:"100%",display:"flex",alignItems:"center",justifyContent:"center"}}>
            <div style={{width:"80vw",height:"80vh",display:"flex",flexDirection:"column",transition:"all 0.3s ease"}}>
              {renderCategoryCard(focusedCard,true)}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// INVESTIGACIONES
// ─────────────────────────────────────────────────────────────────────────────
const TEND = [{m:"Ene",v:55},{m:"Feb",v:70},{m:"Mar",v:73},{m:"Abr",v:70},
  {m:"May",v:65},{m:"Jun",v:70},{m:"Jul",v:78},{m:"Ago",v:68},{m:"Sep",v:83}];

const STATUS_DATA = [
  {name:"Recibidas",    value:204,color:"#1e3a8a"},{name:"En Revisión",  value:38, color:"#3b82f6"},
  {name:"Procedentes",  value:94, color:"#10b981"},{name:"Improcedentes",value:34, color:"#64748b"},
  {name:"Desechadas",   value:19, color:"#f59e0b"},{name:"Rechazadas",   value:19, color:"#ef4444"},
];
const SOURCE_DATA = [
  {name:"SICORP",             value:34,color:"#b91c1c"},{name:"Seguridad Filiales",value:33,color:"#fcd34d"},
  {name:"Desechadas AMX",     value:10,color:"#f59e0b"},{name:"Rechazadas",        value:10,color:"#a855f7"},
  {name:"Personas & Cultura", value:8, color:"#3b82f6"},{name:"RRHH Filiales",     value:5, color:"#0ea5e9"},
];
const CLASS_DATA = [
  {name:"Fraude",                   value:103,color:"#ef4444"},{name:"Integridad y Dignidad",    value:25,color:"#f97316"},
  {name:"Comportamiento Antiético", value:18, color:"#f59e0b"},{name:"Info. Falsa",              value:18,color:"#eab308"},
  {name:"Derechos Humanos",         value:19, color:"#84cc16"},{name:"Acoso Laboral",            value:11,color:"#10b981"},
  {name:"Conflicto Interés",        value:7,  color:"#06b6d4"},{name:"Discriminación",           value:2, color:"#3b82f6"},
  {name:"Datos Personales",         value:1,  color:"#6366f1"},
];

function SvgDonut({r=70,d1,d2,c1,c2,label,sub1,v1,sub2,v2,size=192}) {
  const cx=size/2, cy=size/2;
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1}}>
      <div style={{position:"relative",width:size,height:size,maxWidth:"100%"}}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{transform:"rotate(-90deg)"}}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={c1} strokeWidth={20}
            strokeDasharray={`${d1} ${2*Math.PI*r-d1}`}/>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={c2} strokeWidth={20}
            strokeDasharray={`${d2} ${2*Math.PI*r-d2}`} strokeDashoffset={-d1}/>
        </svg>
        <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span style={{fontSize:26,fontWeight:900,color:"#1e293b"}}>{label}</span>
        </div>
      </div>
      <div style={{display:"flex",justifyContent:"space-around",width:"100%",marginTop:14,padding:"0 16px"}}>
        <div style={{textAlign:"center"}}>
          <div style={{fontSize:18,fontWeight:800,color:c1}}>{v1}</div>
          <div style={{fontSize:11,color:"#94a3b8",fontWeight:500}}>{sub1}</div>
        </div>
        <div style={{textAlign:"center"}}>
          <div style={{fontSize:18,fontWeight:800,color:c2}}>{v2}</div>
          <div style={{fontSize:11,color:"#94a3b8",fontWeight:500}}>{sub2}</div>
        </div>
      </div>
    </div>
  );
}

function InvestigacionesPortal() {
  const MC = ({children,title}) => (
    <div style={{background:"#fff",borderRadius:12,border:"1px solid #e2e8f0",
      boxShadow:"0 1px 3px rgba(0,0,0,0.06)",padding:"12px",
      display:"flex",flexDirection:"column",minHeight:160}}>
      <p style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase",
        letterSpacing:"0.08em",marginBottom:8}}>{title}</p>
      {children}
    </div>
  );
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12,height:"100%",overflow:"auto"}}>
      <MC title="% Denuncias Procedentes vs No Procedentes">
        <SvgDonut r={70} d1={299.74} d2={145.27} c1="#10b981" c2="#ef4444"
          label="68%" sub1="Procedentes" v1="98%" sub2="No Procedentes" v2="33%" size={140}/>
      </MC>
      <MC title="% Denuncias con Evidencia Adjunta">
        <div style={{display:"flex",flexDirection:"column",gap:22,marginTop:8}}>
          {[{l:"Con evidencia",p:75,c:"#2563eb"},{l:"Sin evidencia",p:45,c:"#38bdf8"}].map(b=>(
            <div key={b.l}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:7}}>
                <span style={{fontSize:13,fontWeight:500,color:"#334155"}}>{b.l}</span>
                <span style={{fontSize:13,fontWeight:700,color:b.c}}>{b.p}%</span>
              </div>
              <div style={{height:12,background:"#f1f5f9",borderRadius:6,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${b.p}%`,background:b.c,borderRadius:6}}/>
              </div>
            </div>
          ))}
        </div>
      </MC>
      <MC title="Tendencia Mensual de Denuncias">
        <div style={{width:"100%",height:120}}>
          <svg width="100%" height="100%" viewBox="0 0 360 160" preserveAspectRatio="none">
            <line x1="0" y1="140" x2="360" y2="140" stroke="#f1f5f9" strokeWidth="1"/>
            <line x1="0" y1="90"  x2="360" y2="90"  stroke="#f1f5f9" strokeWidth="1"/>
            <line x1="0" y1="40"  x2="360" y2="40"  stroke="#f1f5f9" strokeWidth="1"/>
            <polyline points="20,90 60,70 100,65 140,70 180,80 220,70 260,55 300,75 340,40"
              fill="none" stroke="#2563eb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            {[[20,90],[60,70],[100,65],[140,70],[180,80],[220,70],[260,55],[300,75],[340,40]].map(([x,y],i)=>(
              <circle key={i} cx={x} cy={y} r="4" fill="#2563eb"/>
            ))}
            {[["Ene",20],["Feb",60],["Mar",100],["Abr",140],["May",180],["Jun",220],["Jul",260],["Ago",300],["Sep",340]].map(([l,x])=>(
              <text key={l} x={x} y="158" fontSize="10" fill="#94a3b8" textAnchor="middle">{l}</text>
            ))}
          </svg>
        </div>
      </MC>
      <MC title="Tiempo Promedio de Cierre (Días)">
        <div style={{display:"flex",flexDirection:"column",gap:18,marginTop:8}}>
          {[{l:"Fraude",d:"18d",p:72},{l:"Ética",d:"12d",p:48},{l:"Acoso",d:"9d",p:36}].map(b=>(
            <div key={b.l} style={{display:"flex",alignItems:"center",gap:10}}>
              <span style={{minWidth:52,fontSize:13,fontWeight:500,color:"#475569"}}>{b.l}</span>
              <div style={{flex:1,height:10,background:"#f1f5f9",borderRadius:5,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${b.p}%`,background:"#2563eb",borderRadius:5}}/>
              </div>
              <span style={{minWidth:32,fontSize:13,fontWeight:700,color:"#0f172a",textAlign:"right"}}>{b.d}</span>
            </div>
          ))}
        </div>
      </MC>
      <MC title="Casos en Revisión por Antigüedad">
        <div style={{display:"flex",alignItems:"flex-end",justifyContent:"space-around",flex:1,paddingBottom:16}}>
          {[{l:"<30 días",h:80,c:"#22d3ee"},{l:"31-60 días",h:60,c:"#22d3ee"},{l:">60 días",h:40,c:"#2563eb"}].map(b=>(
            <div key={b.l} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:8}}>
              <div style={{width:64,height:b.h,background:b.c,borderRadius:"6px 6px 0 0"}}/>
              <span style={{fontSize:11,fontWeight:500,color:"#64748b"}}>{b.l}</span>
            </div>
          ))}
        </div>
      </MC>
      <MC title="% Casos Confirmados vs Improcedentes">
        <SvgDonut r={70} d1={317.62} d2={101.5} c1="#2563eb" c2="#38bdf8"
          label="72%" sub1="Confirmados" v1="72%" sub2="Improcedentes" v2="23%" size={140}/>
      </MC>
      <MC title="Casos con Medida Disciplinaria">
        <div style={{display:"flex",flexDirection:"column",gap:18,marginTop:8}}>
          {[{l:"Amonestación",p:55},{l:"Suspensión",p:75},{l:"Despido",p:25}].map(b=>(
            <div key={b.l} style={{display:"flex",alignItems:"center",gap:14}}>
              <span style={{minWidth:96,fontSize:13,fontWeight:500,color:"#475569"}}>{b.l}</span>
              <div style={{flex:1,height:10,background:"#f1f5f9",borderRadius:5,overflow:"hidden"}}>
                <div style={{height:"100%",width:`${b.p}%`,background:"#2563eb",borderRadius:5}}/>
              </div>
            </div>
          ))}
        </div>
      </MC>
      <MC title="Métricas Clave del Trimestre">
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flex:1,paddingBottom:16}}>
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:52,fontWeight:900,color:"#2563eb",lineHeight:1}}>12</div>
            <div style={{fontSize:13,fontWeight:700,color:"#1e293b",marginTop:6}}>Casos Judicializables</div>
            <div style={{fontSize:10,color:"#94a3b8",marginTop:4,textTransform:"uppercase",letterSpacing:"0.08em"}}>Este Trimestre</div>
          </div>
          <div style={{position:"relative",width:128,height:128}}>
            <svg viewBox="0 0 128 128" width="128" height="128" style={{transform:"rotate(-90deg)"}}>
              <circle cx="64" cy="64" r="55" fill="none" stroke="#2563eb" strokeWidth="12" strokeDasharray="207.34 138.23"/>
              <circle cx="64" cy="64" r="55" fill="none" stroke="#38bdf8" strokeWidth="12" strokeDasharray="138.23 207.34" strokeDashoffset="-207.34"/>
            </svg>
            <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
              <span style={{fontSize:20,fontWeight:800,color:"#38bdf8"}}>60%</span>
              <span style={{fontSize:9,color:"#94a3b8",textTransform:"uppercase",letterSpacing:"0.05em",fontWeight:600}}>Anónimas</span>
            </div>
          </div>
        </div>
      </MC>
    </div>
  );
}

function InvestigacionesDashboard() {
  const [subView, setSubView] = useState("dashboard");
  const total = 204;
  return (
    <div style={{display:"flex",flexDirection:"column",gap:10,height:"100%",minHeight:0}}>
      <div style={{display:"flex",background:"#1e293b",padding:4,borderRadius:10,gap:4,width:"fit-content"}}>
        {[{id:"dashboard",l:"Dashboard"},{id:"portal",l:"Portal Denuncias"},{id:"guia",l:"Guía Informativa"}].map(v=>(
          <button key={v.id} onClick={()=>setSubView(v.id)} style={{
            padding:"6px 16px",borderRadius:7,border:"none",cursor:"pointer",
            fontFamily:"inherit",fontSize:13,fontWeight:600,
            background:subView===v.id?"#4f46e5":"transparent",
            color:subView===v.id?"#fff":"#94a3b8",transition:"all .2s"
          }}>{v.l}</button>
        ))}
      </div>

      {subView!=="portal" && (
        <div className="resp-grid-4">
          {[
            {l:"Total Recibidas",value:204,sub:"Volumen Total",         icon:"📋",c:"#2563eb"},
            {l:"Finalizadas",    value:128,sub:"Proc. + Improcedentes", icon:"✅",c:"#10b981"},
            {l:"En Revisión",    value:38, sub:"19% del total",         icon:"🔍",c:"#6366f1"},
            {l:"Descartadas",    value:38, sub:"Rechazadas + Desechadas",icon:"❌",c:"#64748b"},
          ].map((k,i)=>(
            <div key={i} style={{background:"#fff",borderRadius:12,padding:"10px 12px",
              border:"1px solid #e2e8f0",boxShadow:"0 1px 3px rgba(0,0,0,0.06)",
              position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",bottom:0,left:0,right:0,height:3,background:k.c}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                <div>
                  <p style={{fontSize:11,color:"#64748b",textTransform:"uppercase",letterSpacing:1,fontWeight:600,marginBottom:6}}>{k.l}</p>
                  <h3 style={{fontSize:24,fontWeight:900,color:"#0f172a",margin:0}}>{k.value}</h3>
                  <p style={{fontSize:11,color:"#94a3b8",marginTop:4}}>{k.sub}</p>
                </div>
                <div style={{padding:6,borderRadius:6,background:k.c+"18",fontSize:16}}>{k.icon}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {subView==="dashboard" && (
        <div style={{display:"flex",flexDirection:"column",gap:10,flex:1,minHeight:0,overflow:"hidden"}}>
          {/* Grid de 2 columnas para gráficos principales */}
          <div className="resp-grid-2" style={{flex:1,minHeight:0}}>
            {/* Card 1: Clasificación de Incidentes */}
            <Card style={{height:"100%",padding:"12px 14px"}}>
              <CardTitle badge={<span style={{fontSize:10,background:"#fee2e2",color:"#b91c1c",
                padding:"2px 8px",borderRadius:99,border:"1px solid #fecaca",fontWeight:700}}>
                ALERTA: 50% FRAUDE</span>}>
                🔴 Clasificación de Incidentes
              </CardTitle>
              <div style={{flex:1,minHeight:0}}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={CLASS_DATA} layout="vertical" margin={{top:8,right:80,bottom:8,left:8}}>
                    <XAxis type="number" hide/>
                    <YAxis type="category" dataKey="name" width={160} tick={{fontSize:12,fill:"#475569"}}/>
                    <Tooltip formatter={v=>[v,"Casos"]}
                      contentStyle={{background:"#0f172a",border:"none",borderRadius:8,fontSize:12}}/>
                    <Bar dataKey="value" name="Casos" radius={[0,4,4,0]}
                      label={{position:"insideRight",fill:"#fff",fontWeight:700,fontSize:11,
                        formatter:v=>`${v} (${Math.round(v/204*100)}%)`}}>
                      {CLASS_DATA.map((e,i)=><Cell key={i} fill={e.color}/>)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Card 2: Fuentes de Reporte */}
            <Card style={{height:"100%",padding:"12px 14px"}}>
              <CardTitle>👥 Fuentes de Reporte</CardTitle>
              <div style={{flex:1,minHeight:0,display:"flex",flexDirection:"column",gap:8}}>
                <div style={{flex:1,minHeight:0}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={SOURCE_DATA} cx="50%" cy="50%" outerRadius="80%"
                        dataKey="value" nameKey="name" paddingAngle={2}>
                        {SOURCE_DATA.map((e,i)=><Cell key={i} fill={e.color}/>)}
                      </Pie>
                      <Tooltip formatter={v=>[`${v}%`]}
                        contentStyle={{background:"#0f172a",border:"none",borderRadius:8,fontSize:12}}/>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Leyenda custom debajo del gráfico */}
                <div style={{display:"grid",gridTemplateColumns:"repeat(2, 1fr)",gap:"6px 12px",flexShrink:0}}>
                  {SOURCE_DATA.map((d,i)=>[
                    <div key={i} style={{display:"flex",alignItems:"center",gap:6,fontSize:12}}>
                      <div style={{width:10,height:10,borderRadius:"50%",background:d.color,flexShrink:0}}/>
                      <span style={{color:"#475569",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{d.name}</span>
                      <span style={{color:"#0f172a",fontWeight:700,marginLeft:"auto"}}>{d.value}%</span>
                    </div>
                  ])}
                </div>
              </div>
            </Card>
          </div>

          {/* Card 3: Detalle del Flujo de Casos - ancho completo */}
          <Card style={{flex:1,minHeight:100,padding:"12px 14px"}}>
            <CardTitle>Detalle del Flujo de Casos</CardTitle>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px 48px"}}>
              {STATUS_DATA.map(s=>{
                const pct = Math.round((s.value/total)*100);
                return (
                  <div key={s.name}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
                      <span style={{fontSize:13,fontWeight:500,color:"#475569"}}>{s.name}</span>
                      <span style={{fontSize:13,fontWeight:700,color:"#0f172a"}}>{s.value} ({pct}%)</span>
                    </div>
                    <div style={{height:10,background:"#f1f5f9",borderRadius:5,overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${pct}%`,background:s.color,borderRadius:5}}/>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {subView==="portal" && (
        <div style={{flex:1,minHeight:0,overflow:"hidden"}}>
          <InvestigacionesPortal/>
        </div>
      )}

      {subView==="guia" && (
        <div style={{display:"flex",flexDirection:"column",gap:12,flex:1,overflow:"auto",minHeight:0}}>
          <div style={{background:"linear-gradient(135deg,#4f46e5,#1d4ed8)",borderRadius:14,padding:"1rem 1.25rem",color:"#fff"}}>
            <div style={{display:"flex",gap:16,alignItems:"flex-start"}}>
              <div style={{padding:12,background:"rgba(255,255,255,0.12)",borderRadius:10,fontSize:24}}>ℹ️</div>
              <div>
                <h2 style={{fontWeight:800,fontSize:22,margin:"0 0 8px"}}>Entendiendo los Datos</h2>
                <p style={{color:"#c7d2fe",maxWidth:700,margin:0,fontSize:14,lineHeight:1.7}}>
                  Este panel refleja la salud ética de la organización. Un alto volumen de reportes (204) indica una cultura de transparencia fuerte.
                </p>
              </div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div style={{background:"#fff",borderRadius:12,padding:"1rem",borderLeft:"4px solid #ef4444",boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}>
              <h3 style={{fontWeight:800,color:"#0f172a",marginBottom:8}}>Punto Crítico: Fraude (50%)</h3>
              <p style={{color:"#475569",fontSize:13,lineHeight:1.7,marginBottom:12}}>La mitad de todas las investigaciones están relacionadas con fraude, sugiriendo vulnerabilidades en los controles financieros.</p>
              <div style={{background:"#fef2f2",borderRadius:8,padding:12,fontSize:12,color:"#991b1b",fontWeight:600}}>
                Acción: Auditar procesos de aprobación de gastos y control de activos.
              </div>
            </div>
            <div style={{background:"#fff",borderRadius:12,padding:"1rem",borderLeft:"4px solid #10b981",boxShadow:"0 1px 3px rgba(0,0,0,0.06)"}}>
              <h3 style={{fontWeight:800,color:"#0f172a",marginBottom:8}}>Eficacia del Proceso</h3>
              <p style={{color:"#475569",fontSize:13,lineHeight:1.7,marginBottom:12}}>De las denuncias finalizadas (128), el 73% (94) resultaron <strong>Procedentes</strong>.</p>
              <div style={{background:"#f0fdf4",borderRadius:8,padding:12,fontSize:12,color:"#166534",fontWeight:600}}>
                Los canales de denuncia están siendo utilizados correctamente, con baja tasa de improcedentes.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────────────────────────────────────
export default function FraudDashboard({ onClose }: { onClose?: () => void }) {
  const [mainView, setMainView]     = useState("dashboard");
  const [tab, setTab]               = useState("overview");
  const [startYear, setStartYear]   = useState(ALL_YEARS[ALL_YEARS.length - 3]);
  const [startMonth, setStartMonth] = useState(1);
  const [endYear, setEndYear]       = useState(ALL_YEARS[ALL_YEARS.length - 1]);
  const [endMonth, setEndMonth]     = useState(12);
  const [rangeMode, setRangeMode]   = useState(true); 
  const [singleYear, setSingleYear] = useState(ALL_YEARS[ALL_YEARS.length - 1]);
  const [selMonths, setSelMonths]   = useState([]);
  
  // Nuevo estado para el Popover que engloba a todo el selector de fechas
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);
  
  const [typeFilter, setTypeFilter] = useState("all");
  const [isLoading]                 = useState(false);
  const [error]                     = useState(null);
  const [showGlobalScrollTop, setShowGlobalScrollTop] = useState(false);
  const [showKPIs, setShowKPIs] = useState(false);

  useEffect(()=>{
    const onKey = e => {
      if(e.altKey && e.key==="1") setTab("overview");
      if(e.altKey && e.key==="2") setTab("comparative");
      if(e.altKey && e.key==="3") setTab("details");
    };
    window.addEventListener("keydown",onKey);
    return ()=>window.removeEventListener("keydown",onKey);
  },[]);

  useEffect(()=>{
    const onScroll = ()=>{
      setShowGlobalScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll",onScroll);
    onScroll();
    return ()=>window.removeEventListener("scroll",onScroll);
  },[]);

  const filteredData = useMemo(() => {
    const applyType = (m) => {
      const fraude = typeFilter==="robo"   ? 0 : m.fraude;
      const robo   = typeFilter==="fraude" ? 0 : m.robo;
      return {
        ...m,
        fraude,
        robo,
        total: typeFilter==="robo" ? m.robo : typeFilter==="fraude" ? m.fraude : m.total,
        inc_fraude: typeFilter==="robo"   ? 0 : m.inc_fraude,
        inc_robo:   typeFilter==="fraude" ? 0 : m.inc_robo,
        inc_total:  typeFilter==="robo"   ? m.inc_robo
                  : typeFilter==="fraude" ? m.inc_fraude
                  : m.inc_total,
        label: `${m.year}-${String(m.month).padStart(2,"0")}`,
      };
    };

    let monthlyFiltered;
    const toKeyInternal = (y, m) => parseInt(y)*12 + (m-1);

    if(rangeMode){
      const startKey = toKeyInternal(startYear, startMonth);
      const endKey   = toKeyInternal(endYear, endMonth);
      monthlyFiltered = MOCK_MONTHLY_DATA
        .filter(m => {
          const k = toKeyInternal(m.year, m.month);
          return k >= startKey && k <= endKey;
        })
        .map(applyType);
    } else {
      const monthSet = selMonths.length ? new Set(selMonths) : null; 
      monthlyFiltered = MOCK_MONTHLY_DATA
        .filter(m => String(m.year)===singleYear && (!monthSet || monthSet.has(m.monthCode)))
        .map(applyType);
    }

    const byYear = {};
    monthlyFiltered.forEach(m=>{
      const y = String(m.year);
      if(!byYear[y]) byYear[y] = {year:y,fraude:0,robo:0,inc_fraude:0,inc_robo:0,tolerance:0};
      byYear[y].fraude     += m.fraude;
      byYear[y].robo       += m.robo;
      byYear[y].inc_fraude += m.inc_fraude;
      byYear[y].inc_robo   += m.inc_robo;
      byYear[y].tolerance  += m.tolerance; 
    });

    const grouped = Object.values(byYear)
      .map((d) => ({
        ...d,
        total: d.fraude + d.robo,
        inc_total: d.inc_fraude + d.inc_robo,
      }))
      .sort((a,b)=>parseInt(a.year)-parseInt(b.year));

    return { grouped, monthlyFiltered };
  }, [startYear, startMonth, endYear, endMonth, singleYear, selMonths, rangeMode, typeFilter]);

  const aggregatedData = filteredData.grouped;
  const monthlySeries  = filteredData.monthlyFiltered;

  const kpiTotal = aggregatedData.reduce((s,d)=>s+d.total,0);
  const kpiIncF  = aggregatedData.reduce((s,d)=>s+d.inc_fraude,0);
  const kpiIncR  = aggregatedData.reduce((s,d)=>s+d.inc_robo,0);
  const kpiInc   = kpiIncF + kpiIncR;
  const kpiTol   = aggregatedData.reduce((s,d)=>s+d.tolerance,0);
  const latestFiltered = aggregatedData.length ? aggregatedData[aggregatedData.length - 1] : null;
  const latestFilteredYear = latestFiltered?.year || "N/A";
  const latestFilteredIncCount = latestFiltered?.inc_total || 0;

  const fmtMonthRangeLabel = (m,y) => {
    const code = MONTH_ORDER[m-1];
    const lbl  = MONTH_LABELS[code] || code;
    return `${lbl} ${y}`;
  };
  const kpiRangeLabel = rangeMode
    ? `${fmtMonthRangeLabel(startMonth,startYear)} - ${fmtMonthRangeLabel(endMonth,endYear)}`
    : (selMonths.length
        ? `${singleYear} (${selMonths.map(code=>MONTH_LABELS[code]||code).join(", ")})`
        : singleYear);
  const toKey = (y,m) => parseInt(y)*12 + (m-1);

  const NavBtn = ({id,label}) => (
    <button onClick={()=>setMainView(id)} style={{
      padding:"6px 12px",borderRadius:6,border:"none",cursor:"pointer",
      fontFamily:"inherit",fontSize:13,fontWeight:700,minHeight:32,
      background:mainView===id?"#4f46e5":"transparent",
      color:mainView===id?"#fff":"#94a3b8",transition:"all .2s"
    }}>{label}</button>
  );

  const selectStyle = { padding:"6px 10px", borderRadius:6, border:"1px solid #cbd5e1", background:"#fff", fontWeight:700, fontSize:14, color:"#334155", minHeight:36 };

  // KPIs always based on the latest year available
  const _lastYear = ALL_YEARS[ALL_YEARS.length - 1];
  const _lastAnnual = ANNUAL[_lastYear] || { fraude: 0, robo: 0 };
  const _lastIncF = (INC[_lastYear]?.fraude) || 0;
  const _lastIncR = (INC[_lastYear]?.robo) || 0;
  const _lastFraude = typeFilter === "robo" ? 0 : _lastAnnual.fraude;
  const _lastRobo = typeFilter === "fraude" ? 0 : _lastAnnual.robo;
  const _lastTotal = typeFilter === "robo" ? _lastRobo : typeFilter === "fraude" ? _lastFraude : (_lastAnnual.fraude + _lastAnnual.robo);
  const _lastInc = typeFilter === "robo" ? _lastIncR : typeFilter === "fraude" ? _lastIncF : (_lastIncF + _lastIncR);

  const kpis = [
    {
      label: `Impacto Total (${_lastYear})${typeFilter!=="all"?" ("+( typeFilter==="fraude"?"Fraude":"Robo")+")":""}`,
      value: `RD$${fmtNum(_lastTotal)}`,
      sub: `Tolerancia: ${fmtM(TOLERANCE[_lastYear] || 0)}`,
      icon: "💵",
      bg: "#3b82f6",
    },
    {
      label: `Total Incidentes (${_lastYear})`,
      value: fmtNum(_lastInc),
      sub: `Incidentes ${_lastYear}: ${fmtNum(_lastInc)}`,
      icon: "⚠️",
      bg: "#f59e0b",
    },
    { label: `Impacto vs Ingresos (${_lastYear})`, value: "0.03%", sub: "Meta: < 0.05%", icon: "🎯", bg: "#10b981" },
  ];

  return (
    <div style={{height:"100%",background:"#e2e8f0",fontFamily:"'Segoe UI',system-ui,sans-serif",overflow:"hidden",display:"flex",flexDirection:"column"}}>
      <style>{`
        :focus-visible { outline:2px solid #4f46e5; outline-offset:2px; }
        .card-base { border:1px solid #e2e8f0; border-radius:12px; box-shadow:0 1px 3px rgba(0,0,0,0.06); background:#fff; }
        .heatmap-cell { transition:transform .12s ease, box-shadow .12s ease; }
        .heatmap-cell:hover { transform:translateY(-2px) scale(1.02); box-shadow:0 8px 18px rgba(0,0,0,0.08); }
        .heatmap-shell .heatmap-cell { transition:transform .12s ease, box-shadow .12s ease; }

        /* --- SISTEMA RESPONSIVO GLOBAL --- */
        
        .resp-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .resp-header-top { display:flex; gap:8px; align-items:center; }
        .resp-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px; }
        .resp-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

        /* Reglas para pantallas medianas (tablets / iframe Power Apps) */
        @media (max-width: 1200px) {
          .resp-grid-4 { grid-template-columns: repeat(2, 1fr); }
          .resp-grid-3 { grid-template-columns: repeat(2, 1fr); }
        }

        /* Reglas para tablets pequeñas */
        @media (max-width: 900px) {
          .resp-grid-4 { grid-template-columns: repeat(2, 1fr); gap: 12px; }
          .resp-grid-3 { grid-template-columns: repeat(2, 1fr); }
          .compact-dashboard-header { flex-wrap: wrap !important; gap: 8px !important; padding: 10px 1rem !important; }
          .hide-mobile { display: none !important; }
        }

        /* Reglas para Celulares y Pantallas Pequeñas */
        @media (max-width: 768px) {
          .compact-dashboard-header { flex-direction: column; align-items: flex-start !important; height: auto !important; padding: 12px 1rem !important; gap: 10px !important; }
          .compact-dashboard-header > div { width: 100%; flex-wrap: wrap; justify-content: flex-start !important; }
          .hide-mobile { display: none !important; }
          .resp-grid-2 { grid-template-columns: 1fr; }
          .resp-grid-3 { grid-template-columns: 1fr; }
          .resp-grid-4 { grid-template-columns: 1fr; }
          .resp-header-top { flex-wrap: wrap; height: auto !important; padding: 10px !important; }
        }
      `}</style>

      <div className="resp-header-top" style={{background:"#0f172a",color:"#fff",padding:"6px 1rem",
        display:"flex",gap:8,alignItems:"center",justifyContent:"space-between",
        minHeight:36,zIndex:50,boxShadow:"0 2px 8px #0006",flexShrink:0}}>
        <div style={{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap"}}>
          {onClose && (
            <button onClick={onClose} style={{
              padding:"6px 10px",borderRadius:6,border:"1px solid #334155",cursor:"pointer",
              fontFamily:"inherit",fontSize:13,fontWeight:700,minHeight:32,
              background:"#1e293b",color:"#fff",display:"flex",alignItems:"center",gap:6
            }}>← Volver</button>
          )}
          <NavBtn id="dashboard"      label="Tablero de Impacto por Dolo"/>
          <NavBtn id="breakdown"      label="Desglose de Impacto"/>
          <NavBtn id="investigations" label="Investigaciones"/>
        </div>
        <HeaderActions pbiUrl={PBI_URL} />
      </div>

      {mainView==="dashboard" && (
        <>
          {/* AQUÍ COMIENZA EL HEADER COMPACTO EN 1 SOLA LÍNEA */}
          <div className="compact-dashboard-header" style={{
            background:"#fff", borderBottom:"1px solid #e2e8f0", padding:"6px 1rem",
            display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap",
            zIndex:40, minHeight:40, boxShadow:"0 1px 4px rgba(0,0,0,0.06)", flexShrink:0
          }}>
            {/* 1. Título Pestaña */}
            <div style={{display:"flex", alignItems:"center", gap:6, fontWeight:800, color:"#0f172a", fontSize:13, whiteSpace:"nowrap"}}>
              <span style={{fontSize:15}}>📊</span> Impacto por Dolo
            </div>

            <div style={{width:1, height:20, background:"#e2e8f0"}} className="hide-mobile"/>

            {/* 2. Tabs */}
            <div style={{display:"flex", gap:3}}>
              {[ {id:"overview", l:"Resumen"}, {id:"comparative", l:"Comparativas"}, {id:"details", l:"Detalle"} ].map(t=>(
                <button key={t.id} onClick={()=>setTab(t.id)} style={{
                  padding:"4px 10px", borderRadius:6, border:"none", cursor:"pointer", fontFamily:"inherit",
                  fontSize:12, fontWeight:700, background:tab===t.id?"#eef2ff":"transparent",
                  color:tab===t.id?"#4f46e5":"#64748b", transition:"all .15s", minHeight:28
                }}>{t.l}</button>
              ))}
            </div>

            <div style={{width:1, height:20, background:"#e2e8f0"}} className="hide-mobile"/>

            {/* 3. Filtro Tipo */}
            <div style={{display:"flex", background:"#f1f5f9", borderRadius:6, border:"1px solid #e2e8f0", padding:1, gap:1}}>
              {[["all","Todo"],["fraude","Fraude"],["robo","Robo"]].map(([v,l])=>(
                <button key={v} onClick={()=>setTypeFilter(v)} style={{
                  padding:"2px 8px", borderRadius:4, border:"none", cursor:"pointer", fontFamily:"inherit",
                  fontSize:11, fontWeight:700, background:typeFilter===v?"#fff":"transparent",
                  color:typeFilter===v?"#0f172a":"#64748b", boxShadow:typeFilter===v?"0 1px 2px #0002":"none", transition:"all .15s"
                }}>{l}</button>
              ))}
            </div>

            <div style={{width:1, height:20, background:"#e2e8f0"}} className="hide-mobile"/>

            {/* 4. Selector Fechas Colapsable */}
            <div style={{position:"relative"}}>
              <button onClick={()=>setDatePopoverOpen(o=>!o)} style={{
                  display:"flex", alignItems:"center", gap:6, padding:"4px 10px", borderRadius:6,
                  border:datePopoverOpen?"1px solid #4f46e5":"1px solid #cbd5e1",
                  background:datePopoverOpen?"#eef2ff":"#fff", cursor:"pointer", fontFamily:"inherit",
                  fontSize:12, fontWeight:700, color:datePopoverOpen?"#4f46e5":"#334155", transition:"all .15s", minHeight:28
              }}>
                📅 {kpiRangeLabel} <span style={{fontSize:10}}>{datePopoverOpen ? "▲" : "▼"}</span>
              </button>
              {datePopoverOpen && (
                <>
                  <div style={{position:"fixed",inset:0,zIndex:90}} onClick={()=>setDatePopoverOpen(false)}/>
                  <div style={{position:"absolute",top:"100%",left:0,marginTop:6,background:"#fff",border:"1px solid #e2e8f0",borderRadius:12,boxShadow:"0 10px 25px -5px rgba(0,0,0,0.1)",zIndex:100,padding:16,width:320}}>
                    
                    <div style={{display:"flex", gap:6, marginBottom:16, flexWrap:"wrap"}}>
                      <span style={{fontSize:11, fontWeight:700, color:"#94a3b8", width:"100%", textTransform:"uppercase"}}>Atajos Rápidos</span>
                      <button className="pill" onClick={()=>{ setRangeMode(true); setStartYear("2026"); setStartMonth(1); setEndYear("2026"); setEndMonth(12); setDatePopoverOpen(false); }}>Este Año</button>
                      <button className="pill" onClick={()=>{ setRangeMode(true); setStartYear("2025"); setStartMonth(1); setEndYear("2025"); setEndMonth(12); setDatePopoverOpen(false); }}>2025</button>
                      <button className="pill" onClick={()=>{ setRangeMode(true); setStartYear("2024"); setStartMonth(1); setEndYear("2024"); setEndMonth(12); setDatePopoverOpen(false); }}>2024</button>
                      <button className="pill" onClick={()=>{ setRangeMode(true); setStartYear(ALL_YEARS[0]); setStartMonth(1); setEndYear("2026"); setEndMonth(12); setDatePopoverOpen(false); }}>Todo</button>
                    </div>

                    <div style={{display:"flex", background:"#f1f5f9", borderRadius:6, border:"1px solid #e2e8f0", padding:2, marginBottom:12}}>
                      <button onClick={()=>setRangeMode(true)} style={{
                        flex:1, padding:"6px", border:"none", borderRadius:4, cursor:"pointer", fontWeight:700, fontSize:14,
                        background:rangeMode?"#fff":"transparent", color:rangeMode?"#4f46e5":"#64748b", boxShadow:rangeMode?"0 1px 2px #0002":"none"
                      }}>Por Rango</button>
                      <button onClick={()=>setRangeMode(false)} style={{
                        flex:1, padding:"6px", border:"none", borderRadius:4, cursor:"pointer", fontWeight:700, fontSize:14,
                        background:!rangeMode?"#fff":"transparent", color:!rangeMode?"#4f46e5":"#64748b", boxShadow:!rangeMode?"0 1px 2px #0002":"none"
                      }}>Año + Meses</button>
                    </div>

                    {rangeMode ? (
                      <div style={{display:"flex", flexDirection:"column", gap:8}}>
                        <div style={{display:"flex", alignItems:"center", gap:8}}>
                          <span style={{fontSize:12,fontWeight:600,color:"#475569",width:40}}>Desde:</span>
                          <select value={startMonth} onChange={e=>{
                            const m = parseInt(e.target.value); setStartMonth(m);
                            if(toKey(startYear,m) > toKey(endYear,endMonth)){ setEndYear(startYear); setEndMonth(m); }
                          }} style={selectStyle}>
                            {MONTH_ORDER.map((code,i)=>(<option key={code} value={i+1}>{MONTH_LABELS[code]||code}</option>))}
                          </select>
                          <select value={startYear} onChange={e=>{
                            const y = e.target.value; setStartYear(y);
                            if(toKey(y,startMonth) > toKey(endYear,endMonth)){ setEndYear(y); setEndMonth(startMonth); }
                          }} style={selectStyle}>
                            {ALL_YEARS.map(y=>(<option key={y} value={y}>{y}</option>))}
                          </select>
                        </div>
                        <div style={{display:"flex", alignItems:"center", gap:8}}>
                          <span style={{fontSize:12,fontWeight:600,color:"#475569",width:40}}>Hasta:</span>
                          <select value={endMonth} onChange={e=>{
                            const m = parseInt(e.target.value); setEndMonth(m);
                            if(toKey(startYear,startMonth) > toKey(endYear,m)){ setStartYear(endYear); setStartMonth(m); }
                          }} style={selectStyle}>
                            {MONTH_ORDER.map((code,i)=>(<option key={code} value={i+1}>{MONTH_LABELS[code]||code}</option>))}
                          </select>
                          <select value={endYear} onChange={e=>{
                            const y = e.target.value; setEndYear(y);
                            if(toKey(startYear,startMonth) > toKey(y,endMonth)){ setStartYear(y); setStartMonth(endMonth); }
                          }} style={selectStyle}>
                            {ALL_YEARS.map(y=>(<option key={y} value={y}>{y}</option>))}
                          </select>
                        </div>
                      </div>
                    ) : (
                      <div style={{display:"flex", flexDirection:"column", gap:8}}>
                        <div style={{display:"flex", alignItems:"center", gap:8}}>
                          <span style={{fontSize:12,fontWeight:600,color:"#475569",width:40}}>Año:</span>
                          <select value={singleYear} onChange={e=>setSingleYear(e.target.value)} style={selectStyle}>
                            {ALL_YEARS.map(y=>(<option key={y} value={y}>{y}</option>))}
                          </select>
                        </div>
                        <div style={{marginTop:12, borderTop:"1px solid #e2e8f0", paddingTop:12}}>
                          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:8}}>
                            {Object.entries(QUICK_MONTHS).map(([label,arr])=>(
                              <button key={label} className="pill" style={{cursor:"pointer", padding:"2px 8px", fontSize:11}} onClick={()=>setSelMonths(arr)}>{label}</button>
                            ))}
                          </div>
                          <div style={{display:"flex",justifyContent:"space-between", marginBottom:8}}>
                            <span style={{fontSize:11,fontWeight:700,color:"#64748b",textTransform:"uppercase"}}>Meses</span>
                            <button onClick={()=>setSelMonths(selMonths.length===MONTH_ORDER.length?[]:MONTH_ORDER.slice())} style={{fontSize:11,color:"#4f46e5",fontWeight:600,border:"none",background:"none",cursor:"pointer"}}>
                              {selMonths.length===MONTH_ORDER.length?"Ninguno":"Todos"}
                            </button>
                          </div>
                          <div style={{display:"grid", gridTemplateColumns:"repeat(3, 1fr)", gap:6}}>
                            {MONTH_ORDER.map(code=>(
                              <div key={code} onClick={()=>{
                                setSelMonths(prev => prev.includes(code) ? prev.filter(x=>x!==code) : [...prev,code]);
                              }} style={{
                                display:"flex",alignItems:"center",gap:6,padding:"4px",
                                borderRadius:6,cursor:"pointer", background:selMonths.includes(code)?"#eef2ff":"#f8fafc",
                                border:selMonths.includes(code)?"1px solid #a5b4fc":"1px solid #e2e8f0"
                              }}>
                                <span style={{fontSize:11,fontWeight:600,color:selMonths.includes(code)?"#4338ca":"#475569"}}>{MONTH_LABELS[code]||code}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div style={{flex:1}}/>

            {/* 5. Leyenda */}
            <div style={{display:"flex", gap:10, fontSize:12, fontWeight:700, color:"#475569", alignItems:"center"}}>
              <span style={{display:"flex", alignItems:"center", gap:4}}><span style={{width:10,height:10,background:COLORS.fraude,borderRadius:3}}/> Fraude</span>
              <span style={{display:"flex", alignItems:"center", gap:4}}><span style={{width:10,height:10,background:COLORS.robo,borderRadius:3}}/> Robo</span>
            </div>

            {/* 5.5 Toggle KPIs */}
            <button onClick={()=>setShowKPIs(v=>!v)} style={{
              background:showKPIs?"#eef2ff":"#f1f5f9", border:"none", borderRadius:6, cursor:"pointer",
              color:showKPIs?"#4f46e5":"#64748b", fontSize:12, padding:"4px 10px", fontWeight:700,
              transition:"all .15s", minHeight:28, display:"flex", alignItems:"center", gap:4
            }} title={showKPIs?"Ocultar KPIs":"Mostrar KPIs"}>
              {showKPIs?"👁️":"👁️‍🗨️"} KPIs
            </button>

            {/* 6. Reset */}
            <button onClick={()=>{
              // reset to last 3 years window by default
              const last = ALL_YEARS[ALL_YEARS.length - 1];
              const firstOfLast3 = ALL_YEARS[Math.max(0, ALL_YEARS.length - 3)];
              setRangeMode(true);
              setStartYear(firstOfLast3); setStartMonth(1);
              setEndYear(last);           setEndMonth(12);
              setSingleYear(last); setSelMonths([]);
              setTypeFilter("all"); setTab("overview");
            }} style={{
              background:"#fee2e2", border:"none", borderRadius:6, cursor:"pointer", color:"#ef4444", fontSize:12, padding:"4px 10px", fontWeight:700, transition:"all .15s", minHeight:28
            }} title="Limpiar Filtros">✕ Limpiar</button>
          </div>

          {/* CONTENIDO PRINCIPAL — LAYOUT FLEX ESTRICTO SIN SCROLL */}
          <div style={{maxWidth:1200,margin:"0 auto",padding:"8px 12px",flex:1,overflow:"hidden",display:"flex",flexDirection:"column",minHeight:0}}>

            {error && (
              <div style={{padding:8,borderRadius:8,background:"#fef2f2",color:"#b91c1c",marginBottom:8,border:"1px solid #fecdd3",fontSize:13,fontWeight:600}}>
                No pudimos cargar los datos. Intenta recargar o ajusta filtros.
              </div>
            )}

            {showKPIs && (
            <div className="resp-grid-3" style={{flexShrink:0,marginBottom:8}}>
              {kpis.map((k,i)=>(
                <div key={i} style={{background:"#fff",borderRadius:6,padding:"6px 10px",
                  border:"1px solid #e2e8f0",boxShadow:"0 1px 2px rgba(0,0,0,0.04)",
                  display:"flex",alignItems:"center",justifyContent:"space-between"}}
                >
                  <div>
                    <p style={{fontSize:11,color:"#64748b",fontWeight:600,marginBottom:2}}>{k.label}</p>
                    <h4 style={{fontSize:15,fontWeight:900,color:"#0f172a",margin:0}}>{k.value}</h4>
                    <span style={{fontSize:10,fontWeight:700,
                      color:i===0||i===2?"#059669":"#94a3b8",
                      background:i===0||i===2?"#f0fdf4":"transparent",
                      padding:i===0||i===2?"1px 6px":"0",borderRadius:3}}>{k.sub}</span>
                  </div>
                  <div style={{padding:6,borderRadius:6,background:k.bg+"22",fontSize:16}}>{k.icon}</div>
                </div>
              ))}
            </div>
            )}

            {/* Tabs con flex estricto */}
            <div style={{flex:1,minHeight:0,overflow:"hidden"}}>
              {tab==="overview"    && <TabOverview    data={aggregatedData} typeFilter={typeFilter} isLoading={isLoading}
                useMonthly={ (rangeMode ? (toKey(endYear,endMonth) - toKey(startYear,startMonth) + 1) : (selMonths.length||12)) < 24 }
                monthlyData={monthlySeries}
                hideTolerance={ rangeMode ? startYear===endYear : true }
                onYearClick={(y)=>{
                  const yearStr = String(y);
                  setRangeMode(false);
                  setSingleYear(yearStr);
                  setSelMonths([]);
                  setTab("overview");
                }}
              />}
              {tab==="comparative" && <TabComparative
                data={aggregatedData}
                monthlyData={monthlySeries}
                useMonthly={(rangeMode ? (toKey(endYear,endMonth) - toKey(startYear,startMonth) + 1) : (selMonths.length||12)) < 24}
                typeFilter={typeFilter}
                isLoading={isLoading}
                startYear={startYear}
                endYear={endYear}
                rangeMode={rangeMode}
                singleYear={singleYear}
              />}
              {tab==="details"     && <TabDetails     data={aggregatedData} typeFilter={typeFilter} isLoading={isLoading}/>}
            </div>
          </div>
        </>
      )}

      {mainView==="breakdown" && (
        <div style={{flex:1,minHeight:0,overflow:"hidden"}}>
          <DesgloseImpacto/>
        </div>
      )}

      {mainView==="investigations" && (
        <div style={{maxWidth:1200,margin:"0 auto",padding:"8px 12px",flex:1,overflow:"hidden"}}>
          <InvestigacionesDashboard/>
        </div>
      )}

      {showGlobalScrollTop && (
        <button
          onClick={()=>window.scrollTo({ top: 0, behavior: "smooth" })}
          style={{
            position:"fixed",
            bottom:"30px",
            right:"30px",
            zIndex:1000,
            background:"#1e293b",
            color:"#fff",
            border:"none",
            borderRadius:"50%",
            width:44,
            height:44,
            fontSize:16,
            fontWeight:800,
            boxShadow:"0 12px 28px rgba(15,23,42,0.35)",
            cursor:"pointer",
            display:"flex",
            alignItems:"center",
            justifyContent:"center"
          }}
          aria-label="Ir arriba"
          title="Ir arriba"
        >
          ▲
        </button>
      )}

    </div>
  );
}