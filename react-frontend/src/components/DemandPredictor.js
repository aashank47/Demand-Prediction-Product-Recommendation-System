import { useState }                   from "react"
import { LineChart, Line, XAxis,
         YAxis, CartesianGrid,
         Tooltip, Legend,
         ResponsiveContainer,
         ReferenceLine }              from "recharts"

const C = {
    primary:   "#e94560",
    navy:      "#1a1a2e",
    success:   "#10b981",
    warning:   "#f59e0b",
    danger:    "#ef4444",
    info:      "#3b82f6",
    light:     "#f8f9fa",
    border:    "#e5e7eb",
    muted:     "#6b7280"
}

const sugColors = {
    success: { bg:"#f0fdf4", border:"#86efac", text:"#166534", ibg:"#dcfce7" },
    warning: { bg:"#fffbeb", border:"#fcd34d", text:"#92400e", ibg:"#fef9c3" },
    danger:  { bg:"#fef2f2", border:"#fca5a5", text:"#991b1b", ibg:"#fee2e2" },
    info:    { bg:"#eff6ff", border:"#93c5fd", text:"#1e40af", ibg:"#dbeafe" }
}

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun",
                "Jul","Aug","Sep","Oct","Nov","Dec"]

function DemandPredictor({ onNavigate }) {
    const [form, setForm] = useState({
        price: "", ram: "8", month: new Date().getMonth() + 1,
        is_laptop: "0"
    })
    const [result,    setResult]    = useState(null)
    const [chartData, setChartData] = useState([])
    const [loading,   setLoading]   = useState(false)
    const [chartLoad, setChartLoad] = useState(false)
    const [error,     setError]     = useState(null)

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

    const handlePredict = async () => {
        if (!form.price || isNaN(form.price) || Number(form.price) <= 0) {
            setError("Please enter a valid price greater than 0")
            return
        }
        setLoading(true)
        setError(null)
        try {
            const res = await fetch("http://localhost:4000/ml/predict", {
                method:  "POST",
                headers: { "Content-Type": "application/json" },
                body:    JSON.stringify({
                    price:     Number(form.price),
                    ram:       Number(form.ram),
                    month:     Number(form.month),
                    is_laptop: Number(form.is_laptop)
                })
            })
            setResult(await res.json())
        } catch {
            setError("Could not connect. Make sure all servers are running.")
        } finally {
            setLoading(false)
        }
    }

    const loadChart = async () => {
        setChartLoad(true)
        try {
            const prices = Array.from({length:20}, (_,i) => 10000 + i*10000)
            const res = await fetch("http://localhost:4000/ml/predict/batch", {
                method:  "POST",
                headers: { "Content-Type": "application/json" },
                body:    JSON.stringify({
                    prices,
                    ram:       Number(form.ram),
                    month:     Number(form.month),
                    is_laptop: Number(form.is_laptop)
                })
            })
            const data = await res.json()
            setChartData(data.predictions.map(p => ({
                price:    `Rs ${(p.price/1000).toFixed(0)}k`,
                quantity: p.predicted_quantity
            })))
        } catch { setError("Failed to load chart.") }
        finally  { setChartLoad(false) }
    }

    const getPriceCat = p => {
        if (p < 20000)  return "Budget"
        if (p < 60000)  return "Mid-Range"
        if (p < 120000) return "Premium"
        return "Flagship"
    }

    const getLevel = qty => {
    if (qty >= 5.7)
        return {
            label:"High Demand",
            color:C.success,
            bg:"#f0fdf4",
            border:"#86efac",
            emoji:"🔥"
        }

    if (qty >= 5.0)
        return {
            label:"Moderate Demand",
            color:C.warning,
            bg:"#fffbeb",
            border:"#fcd34d",
            emoji:"📊"
        }

    return {
        label:"Low Demand",
        color:C.danger,
        bg:"#fef2f2",
        border:"#fca5a5",
        emoji:"⚠️"
    }
}

    const qty   = result?.predicted_quantity
    const level = qty ? getLevel(qty) : null

    return (
        <div style={{ maxWidth:"920px", margin:"0 auto", padding:"32px 16px" }}>

            {/* Header */}
            <div style={{ display:"flex", alignItems:"center", gap:"14px", marginBottom:"8px" }}>
                <div style={{ width:"50px", height:"50px", backgroundColor:C.primary,
                             borderRadius:"14px", display:"flex", alignItems:"center",
                             justifyContent:"center", fontSize:"26px" }}>
                    📈
                </div>
                <div>
                    <h1 style={{ fontSize:"30px", fontWeight:"800", color:C.navy, margin:0 }}>
                        Demand Predictor
                    </h1>
                    <p style={{ color:C.muted, margin:0, fontSize:"14px" }}>
                        Forecasting demand using product price, RAM size, sales month, and product type 
                    </p>
                </div>
            </div>

            {/* Info banner */}
            <div style={{ backgroundColor:"#eff6ff", border:"1px solid #bfdbfe",
                         borderRadius:"12px", padding:"16px 20px",
                         display:"flex", gap:"14px", alignItems:"flex-start",
                         marginBottom:"28px", marginTop:"16px" }}>
                <span style={{ fontSize:"22px" }}>💡</span>
                <div>
                    <div style={{ fontWeight:"700", color:"#1e40af", fontSize:"15px", marginBottom:"3px" }}>
                        How does this work?
                    </div>
                    <div style={{ color:"#1e40af", fontSize:"13px", lineHeight:"1.7" }}>
                        Our AI model is trained on <strong>10,000 real electronics transactions</strong>.
                        It uses <strong>4 features</strong> — product price, RAM size, sales month,
                        and product type — to predict how many units are likely to sell.
                        This helps you make smarter stocking and pricing decisions.
                    </div>
                </div>
            </div>

            {/* Stats row */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr",
                         gap:"12px", marginBottom:"28px" }}>
                {[
                    { icon:"🎯", label:"Trained On",    value:"8,000 rows"  },
                    { icon:"🔢", label:"Output Range",  value:"1 – 10 units"},
                    { icon:"📌", label:"Features Used", value:"4 inputs"    },
                    { icon:"🧮", label:"Algorithm",     value:"Lin. Regress."},
                ].map((s,i) => (
                    <div key={i} style={{ backgroundColor:C.light, border:`1px solid ${C.border}`,
                                         borderRadius:"12px", padding:"16px", textAlign:"center" }}>
                        <div style={{ fontSize:"22px", marginBottom:"6px" }}>{s.icon}</div>
                        <div style={{ fontSize:"17px", fontWeight:"800", color:C.navy }}>{s.value}</div>
                        <div style={{ fontSize:"11px", color:C.muted, textTransform:"uppercase",
                                     letterSpacing:"0.5px", marginTop:"2px" }}>{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Input form */}
            <div style={{ backgroundColor:"white", border:`2px solid ${C.border}`,
                         borderRadius:"16px", padding:"28px", marginBottom:"20px" }}>
                <h3 style={{ fontSize:"17px", fontWeight:"700", color:C.navy,
                            marginBottom:"6px" }}>
                    Enter Product Details
                </h3>
                <p style={{ color:C.muted, fontSize:"13px", marginBottom:"22px" }}>
                    Fill in the details below. More information = more accurate prediction.
                </p>

                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr",
                             gap:"18px", marginBottom:"20px" }}>

                    {/* Price */}
                    <div>
                        <label style={labelStyle}>Price (Rs) *</label>
                        <div style={{ position:"relative" }}>
                            <span style={{ position:"absolute", left:"14px", top:"50%",
                                          transform:"translateY(-50%)", color:C.primary,
                                          fontWeight:"700", fontSize:"15px" }}>Rs</span>
                            <input type="number" value={form.price}
                                onChange={e => set("price", e.target.value)}
                                onKeyDown={e => e.key==="Enter" && handlePredict()}
                                placeholder="e.g. 75000"
                                style={{ ...inputStyle, paddingLeft:"46px",
                                        fontSize:"16px", fontWeight:"600" }} />
                        </div>
                        {form.price && !isNaN(form.price) && Number(form.price) > 0 && (
                            <span style={{ fontSize:"12px", backgroundColor:"#eff6ff",
                                          color:"#1e40af", padding:"2px 10px",
                                          borderRadius:"20px", marginTop:"6px",
                                          display:"inline-block" }}>
                                {getPriceCat(Number(form.price))} segment
                            </span>
                        )}
                    </div>

                    {/* RAM */}
                    <div>
                        <label style={labelStyle}>RAM Size</label>
                        <select value={form.ram} onChange={e => set("ram", e.target.value)}
                                style={inputStyle}>
                            {[4,6,8,12,16,32].map(r => (
                                <option key={r} value={r}>{r} GB</option>
                            ))}
                        </select>
                        <p style={{ fontSize:"12px", color:C.muted, margin:"4px 0 0" }}>
                            Higher RAM products tend to sell differently
                        </p>
                    </div>

                    {/* Month */}
                    <div>
                        <label style={labelStyle}>Sales Month</label>
                        <select value={form.month} onChange={e => set("month", e.target.value)}
                                style={inputStyle}>
                            {MONTHS.map((m,i) => (
                                <option key={i+1} value={i+1}>{m}</option>
                            ))}
                        </select>
                        <p style={{ fontSize:"12px", color:C.muted, margin:"4px 0 0" }}>
                            Demand can vary by season
                        </p>
                    </div>

                    {/* Product Type */}
                    <div>
                        <label style={labelStyle}>Product Type</label>
                        <div style={{ display:"flex", gap:"10px" }}>
                            {[
                                { label:"📱 Mobile Phone", val:"0" },
                                { label:"💻 Laptop",        val:"1" }
                            ].map(opt => (
                                <button key={opt.val}
                                    onClick={() => set("is_laptop", opt.val)}
                                    style={{ flex:1, padding:"12px",
                                            backgroundColor: form.is_laptop===opt.val
                                                ? C.navy : "white",
                                            color: form.is_laptop===opt.val
                                                ? "white" : C.muted,
                                            border: `2px solid ${form.is_laptop===opt.val
                                                ? C.navy : C.border}`,
                                            borderRadius:"10px", cursor:"pointer",
                                            fontSize:"14px", fontWeight:"600" }}>
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Quick select prices */}
                <div style={{ marginBottom:"20px" }}>
                    <div style={{ fontSize:"12px", color:C.muted, marginBottom:"8px",
                                 fontWeight:"600" }}>
                        Quick price select:
                    </div>
                    <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                        {[{l:"Budget",p:15000},{l:"Mid-Range",p:50000},
                           {l:"Premium",p:100000},{l:"Flagship",p:180000}].map(opt => (
                            <button key={opt.l}
                                onClick={() => set("price", String(opt.p))}
                                style={{ padding:"6px 14px",
                                        backgroundColor: Number(form.price)===opt.p
                                            ? C.primary : "transparent",
                                        color: Number(form.price)===opt.p
                                            ? "white" : C.muted,
                                        border:`1px solid ${Number(form.price)===opt.p
                                            ? C.primary : C.border}`,
                                        borderRadius:"20px", cursor:"pointer",
                                        fontSize:"12px" }}>
                                {opt.l} · Rs {(opt.p/1000).toFixed(0)}k
                            </button>
                        ))}
                    </div>
                </div>

                <button onClick={handlePredict} disabled={loading}
                    style={{ width:"100%", padding:"16px",
                            backgroundColor: loading ? "#ccc" : C.primary,
                            color:"white", border:"none", borderRadius:"12px",
                            cursor: loading ? "not-allowed" : "pointer",
                            fontSize:"17px", fontWeight:"700",
                            boxShadow: loading ? "none" : "0 4px 14px rgba(233,69,96,0.35)" }}>
                    {loading ? "⏳  Analysing data..." : "🔮  Predict Demand Now"}
                </button>
            </div>

            {error && (
                <div style={{ backgroundColor:"#fef2f2", border:"1px solid #fca5a5",
                             borderRadius:"10px", padding:"14px 18px", color:"#991b1b",
                             marginBottom:"20px", display:"flex", gap:"10px" }}>
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Results */}
            {result && level && (
                <div>
                    {/* Result hero */}
                    <div style={{ backgroundColor:level.bg, border:`2px solid ${level.border}`,
                                 borderRadius:"16px", padding:"28px", marginBottom:"20px" }}>
                        <div style={{ display:"flex", justifyContent:"space-between",
                                     alignItems:"flex-start", flexWrap:"wrap", gap:"20px" }}>
                            <div>
                                <div style={{ display:"flex", alignItems:"center",
                                             gap:"10px", marginBottom:"14px" }}>
                                    <span style={{ fontSize:"30px" }}>{level.emoji}</span>
                                    <span style={{ backgroundColor:level.color, color:"white",
                                                  padding:"5px 16px", borderRadius:"20px",
                                                  fontSize:"14px", fontWeight:"700" }}>
                                        {level.label}
                                    </span>
                                </div>
                                <div style={{ fontSize:"64px", fontWeight:"900",
                                             color:level.color, lineHeight:1 }}>
                                    {qty}
                                    <span style={{ fontSize:"22px", fontWeight:"600",
                                                  color:C.muted, marginLeft:"10px" }}>
                                        units
                                    </span>
                                </div>
                                <div style={{ color:C.navy, fontSize:"15px",
                                             marginTop:"10px", fontWeight:"500" }}>
                                    predicted per transaction
                                </div>
                            </div>
                            <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                                {[
                                    { l:"Price",        v:`Rs ${Number(result.price).toLocaleString()}` },
                                    { l:"RAM",          v:`${result.ram} GB` },
                                    { l:"Month",        v:MONTHS[result.month-1] },
                                    { l:"Type",         v:result.is_laptop ? "Laptop" : "Mobile Phone" },
                                    { l:"Model R²",     v:result.model_r2 },
                                ].map((m,i) => (
                                    <div key={i} style={{ backgroundColor:"white",
                                                         borderRadius:"8px", padding:"10px 16px",
                                                         minWidth:"180px" }}>
                                        <div style={{ fontSize:"11px", color:C.muted,
                                                     textTransform:"uppercase", letterSpacing:"1px" }}>
                                            {m.l}
                                        </div>
                                        <div style={{ fontSize:"16px", fontWeight:"700",
                                                     color:C.navy }}>
                                            {m.v}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        {/* Demand bar */}
                        <div style={{ marginTop:"22px" }}>
                            <div style={{ display:"flex", justifyContent:"space-between",
                                         marginBottom:"6px" }}>
                                <span style={{ fontSize:"12px", color:C.muted }}>
                                    Demand Level
                                </span>
                                <span style={{ fontSize:"12px", fontWeight:"700",
                                              color:level.color }}>
                                    {(((qty-1)/9)*100).toFixed(0)}%
                                </span>
                            </div>
                            <div style={{ height:"12px", backgroundColor:"white",
                                         borderRadius:"99px", overflow:"hidden" }}>
                                <div style={{ height:"100%",
                                             width:`${((qty-1)/9)*100}%`,
                                             backgroundColor:level.color,
                                             borderRadius:"99px",
                                             transition:"width 1s ease" }} />
                            </div>
                            <div style={{ display:"flex", justifyContent:"space-between",
                                         marginTop:"4px" }}>
                                <span style={{ fontSize:"11px", color:C.muted }}>
                                    1 unit (Low)
                                </span>
                                <span style={{ fontSize:"11px", color:C.muted }}>
                                    10 units (High)
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* What does this mean */}
                    <div style={{ backgroundColor:"white", border:`1px solid ${C.border}`,
                                 borderRadius:"16px", padding:"24px", marginBottom:"20px" }}>
                        <h3 style={{ fontSize:"18px", fontWeight:"700", color:C.navy,
                                    marginBottom:"16px" }}>
                            📖 What does this prediction mean?
                        </h3>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr",
                                     gap:"14px" }}>
                            {[
                                {
                                    icon:"🛒", title:"In Simple Terms",
                                    text:`For a ${result.is_laptop ? "laptop" : "mobile phone"} priced at Rs ${Number(result.price).toLocaleString()} with ${result.ram}GB RAM in ${MONTHS[result.month-1]}, customers are predicted to buy ${qty} unit${qty!==1?"s":""} per purchase. Our model analysed 10,000 similar transactions to arrive at this number.`
                                },
                                {
                                    icon:"📦", title:"Stock Planning",
                                    text:`If you expect 100 customers this month, prepare approximately ${(qty*100).toFixed(0)} units. Always maintain a safety buffer — we recommend keeping ${Math.ceil(qty*1.2)} units minimum in stock to avoid running out during peak periods.`
                                },
                                {
                                    icon:"💰", title:"Revenue Estimate",
                                    text:`At ${qty} units per transaction × Rs ${Number(result.price).toLocaleString()} = Rs ${(qty*Number(result.price)).toLocaleString()} revenue per sale. Over 100 transactions that is Rs ${(qty*Number(result.price)*100).toLocaleString()} in potential revenue.`
                                },
                                {
                                    icon:"🏪", title:"Market Insight",
                                    text:`This falls in the ${getPriceCat(result.price)} segment. ${qty>=7?"Strong demand here — customers see good value at this price point.":qty>=5?"Steady demand — a competitive but standard performer.":"Price sensitivity detected — customers in your market may prefer lower price points for this spec."}`
                                }
                            ].map((c,i) => (
                                <div key={i} style={{ backgroundColor:C.light,
                                                     borderRadius:"12px", padding:"18px" }}>
                                    <div style={{ fontSize:"22px", marginBottom:"8px" }}>
                                        {c.icon}
                                    </div>
                                    <div style={{ fontSize:"14px", fontWeight:"700",
                                                 color:C.navy, marginBottom:"6px" }}>
                                        {c.title}
                                    </div>
                                    <div style={{ fontSize:"13px", color:C.muted,
                                                 lineHeight:"1.7" }}>
                                        {c.text}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                    {/*
                    {result.suggestions && (
                        <div style={{ backgroundColor:"white", border:`1px solid ${C.border}`,
                                     borderRadius:"16px", padding:"24px", marginBottom:"20px" }}>
                            <h3 style={{ fontSize:"18px", fontWeight:"700", color:C.navy,
                                        marginBottom:"16px" }}>
                                ✅ What Should You Do Next?
                            </h3>
                            <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                                {result.suggestions.map((s,i) => {
                                    const c = sugColors[s.type] || sugColors.info
                                    return (
                                        <div key={i} style={{ backgroundColor:c.bg,
                                                             border:`1px solid ${c.border}`,
                                                             borderRadius:"12px", padding:"18px",
                                                             display:"flex", gap:"16px",
                                                             alignItems:"flex-start" }}>
                                            <div style={{ backgroundColor:c.ibg, width:"44px",
                                                         height:"44px", borderRadius:"12px",
                                                         display:"flex", alignItems:"center",
                                                         justifyContent:"center",
                                                         fontSize:"22px", flexShrink:0 }}>
                                                {s.icon}
                                            </div>
                                            <div style={{ flex:1 }}>
                                                <div style={{ fontWeight:"700", color:c.text,
                                                             fontSize:"15px", marginBottom:"5px" }}>
                                                    {s.title}
                                                </div>
                                                <div style={{ color:c.text, fontSize:"13px",
                                                             lineHeight:"1.7", opacity:0.9 }}>
                                                    {s.message}
                                                </div>
                                            </div>
                                            <span style={{ fontSize:"11px", color:c.text,
                                                          backgroundColor:c.ibg,
                                                          padding:"3px 12px", borderRadius:"20px",
                                                          whiteSpace:"nowrap", alignSelf:"flex-start",
                                                          fontWeight:"700" }}>
                                                Step {i+1}
                                            </span>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                    */}

                    {/* Bridge to Product Recommender */}
                    <div style={{ background:`linear-gradient(135deg, ${C.navy} 0%, #16213e 100%)`,
                                 borderRadius:"16px", padding:"28px", marginBottom:"20px" }}>
                        <div style={{ display:"flex", justifyContent:"space-between",
                                     alignItems:"center", flexWrap:"wrap", gap:"20px" }}>
                            <div>
                                <div style={{ color:"#94a3b8", fontSize:"12px",
                                             textTransform:"uppercase", letterSpacing:"1px",
                                             marginBottom:"8px" }}>
                                    Next Step
                                </div>
                                <div style={{ color:"white", fontSize:"20px",
                                             fontWeight:"700", marginBottom:"8px" }}>
                                    🔍 Find Similar Products to Stock
                                </div>
                                <div style={{ color:"#94a3b8", fontSize:"13px",
                                             lineHeight:"1.7", maxWidth:"480px" }}>
                                    Now that you know demand is <strong style={{color:"white"}}>
                                    {level.label.toLowerCase()}</strong> for a
                                    Rs {Number(result.price).toLocaleString()}{" "}
                                    {result.is_laptop ? "laptop" : "mobile phone"},
                                    explore similar products that may perform
                                    even better. Our Product Recommender uses
                                    AI to find the closest alternatives in your catalogue.
                                </div>
                            </div>
                            <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                                <button
                                    onClick={() => onNavigate && onNavigate("recommend")}
                                    style={{ backgroundColor:C.primary, color:"white",
                                            padding:"14px 28px", borderRadius:"12px",
                                            fontWeight:"700", fontSize:"15px",
                                            border:"none", cursor:"pointer",
                                            boxShadow:"0 4px 14px rgba(233,69,96,0.4)" }}>
                                    Find Similar Products →
                                </button>
                                <button
                                    onClick={() => onNavigate && onNavigate("user")}
                                    style={{ backgroundColor:"transparent", color:"white",
                                            padding:"12px 28px", borderRadius:"12px",
                                            fontWeight:"600", fontSize:"14px",
                                            border:"1px solid rgba(255,255,255,0.3)",
                                            cursor:"pointer" }}>
                                    View Customer Recommendations →
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Chart */}
            <div style={{ backgroundColor:"white", border:`1px solid ${C.border}`,
                         borderRadius:"16px", padding:"24px" }}>
                <div style={{ display:"flex", justifyContent:"space-between",
                             alignItems:"flex-start", marginBottom:"16px",
                             flexWrap:"wrap", gap:"12px" }}>
                    <div>
                        <h3 style={{ fontSize:"18px", fontWeight:"700",
                                    color:C.navy, margin:0 }}>
                            📊 Demand vs Price — Full Range
                        </h3>
                        <p style={{ color:C.muted, fontSize:"13px",
                                   margin:"4px 0 0" }}>
                            Visualise how demand changes from Rs 10k to Rs 200k
                            with your current RAM / Month / Type settings
                        </p>
                    </div>
                    <button onClick={loadChart} disabled={chartLoad}
                        style={{ padding:"10px 22px",
                                backgroundColor:"transparent",
                                border:`2px solid ${C.primary}`,
                                color:C.primary, borderRadius:"10px",
                                cursor: chartLoad ? "not-allowed" : "pointer",
                                fontSize:"14px", fontWeight:"700" }}>
                        {chartLoad ? "Loading..." : "Load Chart"}
                    </button>
                </div>

                {chartData.length > 0 ? (
                    <div>
                        <div style={{ display:"flex", gap:"16px",
                                     marginBottom:"12px", flexWrap:"wrap" }}>
                            {[
                                { color:C.danger,  label:"Low (< 5 units)"      },
                                { color:C.warning, label:"Moderate (5–5.69 units)" },
                                { color:C.success, label:"High (≥ 5.7 units)"    }
                            ].map((z,i) => (
                                <div key={i} style={{ display:"flex",
                                                     alignItems:"center", gap:"6px" }}>
                                    <div style={{ width:"12px", height:"12px",
                                                 backgroundColor:z.color,
                                                 borderRadius:"3px" }} />
                                    <span style={{ fontSize:"12px", color:C.muted }}>
                                        {z.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart data={chartData}
                                margin={{ top:10, right:10, left:0, bottom:0 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="price" stroke="#9ca3af"
                                    tick={{ fontSize:11 }} />
                                <YAxis stroke="#9ca3af" domain={[0,10]}
                                    tick={{ fontSize:11 }} />
                                <Tooltip
                                    contentStyle={{ borderRadius:"8px",
                                                   border:`1px solid ${C.border}`,
                                                   fontSize:"13px" }}
                                    formatter={v => [`${v} units`, "Predicted Demand"]} />
                                <ReferenceLine y={5} stroke={C.warning}
                                    strokeDasharray="4 4"
                                    label={{ value:"Moderate", fill:C.warning, fontSize:11 }} />
                                <ReferenceLine y={7} stroke={C.success}
                                    strokeDasharray="4 4"
                                    label={{ value:"High", fill:C.success, fontSize:11 }} />
                                <Line type="monotone" dataKey="quantity"
                                    stroke={C.primary} strokeWidth={3}
                                    dot={{ fill:C.primary, r:4 }}
                                    activeDot={{ r:7 }}
                                    name="Predicted Quantity" />
                            </LineChart>
                        </ResponsiveContainer>
                        <p style={{ textAlign:"center", color:C.muted,
                                   fontSize:"12px", marginTop:"10px" }}>
                            Chart reflects current RAM ({form.ram}GB),
                            Month ({MONTHS[form.month-1]}) and
                            Type ({form.is_laptop==="1" ? "Laptop" : "Mobile Phone"})
                            settings above.
                        </p>
                    </div>
                ) : (
                    <div style={{ textAlign:"center", padding:"48px",
                                 color:C.muted }}>
                        <div style={{ fontSize:"44px", marginBottom:"12px" }}>📉</div>
                        <div style={{ fontSize:"15px", fontWeight:"600",
                                     marginBottom:"6px", color:C.navy }}>
                            Chart not loaded yet
                        </div>
                        <div style={{ fontSize:"13px" }}>
                            Click "Load Chart" to visualise demand
                            across the full price range
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

const labelStyle = {
    display:"block", fontSize:"12px", fontWeight:"700",
    color:"#6b7280", textTransform:"uppercase",
    letterSpacing:"1px", marginBottom:"8px"
}
const inputStyle = {
    width:"100%", padding:"12px 14px", borderRadius:"10px",
    border:"2px solid #e5e7eb", fontSize:"14px",
    outline:"none", boxSizing:"border-box",
    backgroundColor:"white", color:"#1a1a2e"
}

export default DemandPredictor