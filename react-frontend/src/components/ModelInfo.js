import { useState, useEffect } from "react"
import { getModelInfo }        from "../services/api"

const C = {
    primary:  "#e94560",
    navy:     "#1a1a2e",
    success:  "#10b981",
    warning:  "#f59e0b",
    danger:   "#ef4444",
    info:     "#3b82f6",
    light:    "#f8f9fa",
    border:   "#e5e7eb",
    muted:    "#6b7280"
}

function ModelInfo() {
    const [info,    setInfo]    = useState(null)
    const [loading, setLoading] = useState(true)
    const [error,   setError]   = useState(null)
    const [tab,     setTab]     = useState("overview")

    useEffect(() => {
        getModelInfo()
            .then(data  => setInfo(data))
            .catch(()   => setError("Could not load model info. Make sure Python server is running."))
            .finally(() => setLoading(false))
    }, [])

    if (loading) return (
        <div style={{ textAlign:"center", padding:"80px", color:C.muted }}>
            <div style={{ fontSize:"44px", marginBottom:"16px" }}>⏳</div>
            <div style={{ fontSize:"16px", fontWeight:"600" }}>
                Loading model information...
            </div>
        </div>
    )

    if (error) return (
        <div style={{ textAlign:"center", padding:"80px" }}>
            <div style={{ fontSize:"44px", marginBottom:"16px" }}>❌</div>
            <div style={{ color:C.danger, fontSize:"16px" }}>{error}</div>
        </div>
    )

    const mse  = info?.test_mse    || 0
    const mae  = info?.test_mae    || 0
    const r2   = info?.r_squared   || 0
    const acc  = info?.accuracy    || 0

    const getMSEStatus = (v) => {
        if (v < 0.05) return { label:"Excellent", color:C.success, bg:"#f0fdf4", border:"#86efac" }
        if (v < 0.15) return { label:"Good",      color:C.info,    bg:"#eff6ff", border:"#93c5fd" }
        if (v < 0.25) return { label:"Moderate",  color:C.warning, bg:"#fffbeb", border:"#fcd34d" }
        return               { label:"High",      color:C.danger,  bg:"#fef2f2", border:"#fca5a5" }
    }

    const getR2Status = (v) => {
        if (v > 0.7) return { label:"Strong",   color:C.success }
        if (v > 0.3) return { label:"Moderate", color:C.warning }
        return              { label:"Weak",     color:C.danger  }
    }

    const mseStatus = getMSEStatus(mse)
    const r2Status  = getR2Status(r2)

    const features = info?.features || ["Price"]
    const weights  = info?.weights  || {}

    const tabs = [
        { id:"overview",   label:"📊 Overview"          },
        { id:"metrics",    label:"📈 Metrics"            },
        { id:"algorithm",  label:"🧮 Algorithm Details"  },
        { id:"recommender",label:"🔍 Recommender Engine" }
    ]

    return (
        <div style={{ maxWidth:"960px", margin:"0 auto", padding:"32px 16px" }}>

            {/* Header */}
            <div style={{ display:"flex", alignItems:"center",
                         gap:"14px", marginBottom:"8px" }}>
                <div style={{ width:"50px", height:"50px",
                             backgroundColor:C.primary,
                             borderRadius:"14px", display:"flex",
                             alignItems:"center", justifyContent:"center",
                             fontSize:"26px" }}>
                    🤖
                </div>
                <div>
                    <h1 style={{ fontSize:"28px", fontWeight:"800",
                                color:C.navy, margin:0 }}>
                        Model Information
                    </h1>
                    <p style={{ color:C.muted, margin:0, fontSize:"14px" }}>
                        All algorithms implemented from scratch · No sklearn
                    </p>
                </div>
            </div>

            {/* Algorithm badge */}
            <div style={{ backgroundColor:C.navy, borderRadius:"12px",
                         padding:"16px 20px", marginBottom:"28px",
                         marginTop:"16px", display:"flex",
                         alignItems:"center", gap:"16px",
                         flexWrap:"wrap" }}>
                <div style={{ flex:1 }}>
                    <div style={{ color:"#94a3b8", fontSize:"11px",
                                 textTransform:"uppercase",
                                 letterSpacing:"1px", marginBottom:"4px" }}>
                        Active Algorithm
                    </div>
                    <div style={{ color:"white", fontSize:"16px",
                                 fontWeight:"700" }}>
                        {info?.algorithm || "Multiple Linear Regression + Gradient Descent"}
                    </div>
                </div>
                <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                    {features.map((f, i) => (
                        <span key={i} style={{ backgroundColor:"#e94560",
                                              color:"white", padding:"4px 12px",
                                              borderRadius:"20px", fontSize:"12px",
                                              fontWeight:"600" }}>
                            {f}
                        </span>
                    ))}
                </div>
            </div>

            {/* Quick metrics row */}
            <div style={{ display:"grid",
                         gridTemplateColumns:"repeat(4,1fr)",
                         gap:"12px", marginBottom:"28px" }}>
                {[
                    {
                        icon:   "🎯",
                        label:  "Model Accuracy",
                        value:  `${acc}%`,
                        desc:   acc >= 70 ? "Good performance"
                              : acc >= 50 ? "Moderate performance"
                              : "Needs more features",
                        color:  acc >= 70 ? C.success
                              : acc >= 50 ? C.warning : C.danger,
                        bg:     acc >= 70 ? "#f0fdf4"
                              : acc >= 50 ? "#fffbeb" : "#fef2f2"
                    },
                    {
                        icon:   "📉",
                        label:  "Test MSE",
                        value:  mse.toFixed(4),
                        desc:   mseStatus.label + " — lower is better",
                        color:  mseStatus.color,
                        bg:     mseStatus.bg
                    },
                    {
                        icon:   "📏",
                        label:  "Training Rows",
                        value:  info?.trained_on?.toLocaleString() || "8,000",
                        desc:   "80% of 10,000 dataset",
                        color:  C.info,
                        bg:     "#eff6ff"
                    },
                    {
                        icon:   "🧪",
                        label:  "Test Rows",
                        value:  info?.tested_on?.toLocaleString() || "2,000",
                        desc:   "20% held-out test set",
                        color:  C.info,
                        bg:     "#eff6ff"
                    }
                ].map((s, i) => (
                    <div key={i} style={{ backgroundColor:s.bg,
                                         border:`1px solid ${s.color}33`,
                                         borderRadius:"12px", padding:"18px",
                                         textAlign:"center" }}>
                        <div style={{ fontSize:"24px",
                                     marginBottom:"8px" }}>
                            {s.icon}
                        </div>
                        <div style={{ fontSize:"22px", fontWeight:"800",
                                     color:s.color }}>
                            {s.value}
                        </div>
                        <div style={{ fontSize:"11px", color:C.muted,
                                     textTransform:"uppercase",
                                     letterSpacing:"0.5px", margin:"4px 0 2px" }}>
                            {s.label}
                        </div>
                        <div style={{ fontSize:"11px", color:s.color,
                                     fontWeight:"600" }}>
                            {s.desc}
                        </div>
                    </div>
                ))}
            </div>

            {/* Tabs */}
            <div style={{ display:"flex", gap:"6px",
                         marginBottom:"20px", flexWrap:"wrap" }}>
                {tabs.map(t => (
                    <button key={t.id} onClick={() => setTab(t.id)}
                        style={{ padding:"10px 18px",
                                backgroundColor: tab===t.id
                                    ? C.navy : "white",
                                color: tab===t.id ? "white" : C.muted,
                                border:`1px solid ${tab===t.id
                                    ? C.navy : C.border}`,
                                borderRadius:"8px", cursor:"pointer",
                                fontSize:"13px", fontWeight:"600" }}>
                        {t.label}
                    </button>
                ))}
            </div>

            {/* ── TAB: Overview ──────────────────────────────────────────── */}
            {tab === "overview" && (
                <div style={{ display:"flex", flexDirection:"column",
                             gap:"16px" }}>

                    {/* What is this system */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"16px" }}>
                            📋 What does this system do?
                        </h3>
                        <div style={{ display:"grid",
                                     gridTemplateColumns:"1fr 1fr",
                                     gap:"14px" }}>
                            {[
                                {
                                    icon:"📈", title:"Demand Prediction",
                                    text:`Given a product's price, RAM, month and type, our AI predicts how many units will sell per transaction. This helps businesses stock the right quantity and avoid both overstock and understock situations.`
                                },
                                {
                                    icon:"🔍", title:"Product Recommendation",
                                    text:`Our Content-Based Filtering algorithm finds products with similar specifications using Cosine Similarity on 6-dimensional feature vectors (price, quantity, RAM, ROM, SSD, type).`
                                },
                                {
                                    icon:"👤", title:"User Recommendation",
                                    text:`Collaborative Filtering builds a 9,390 × 40 user-item matrix and finds customers with similar purchase patterns using Cosine Similarity, then recommends what similar customers bought.`
                                },
                                {
                                    icon:"🏪", title:"Marketplace",
                                    text:`A fully functional e-commerce marketplace where users can browse 10,000 products, add to cart, and checkout using eSewa, Khalti, or Cash on Delivery.`
                                }
                            ].map((c, i) => (
                                <div key={i} style={{ backgroundColor:C.light,
                                                     borderRadius:"12px",
                                                     padding:"18px" }}>
                                    <div style={{ fontSize:"22px",
                                                 marginBottom:"8px" }}>
                                        {c.icon}
                                    </div>
                                    <div style={{ fontSize:"14px",
                                                 fontWeight:"700",
                                                 color:C.navy,
                                                 marginBottom:"6px" }}>
                                        {c.title}
                                    </div>
                                    <div style={{ fontSize:"13px",
                                                 color:C.muted,
                                                 lineHeight:"1.7" }}>
                                        {c.text}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Dataset info */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"16px" }}>
                            📦 Dataset Information
                        </h3>
                        <div style={{ display:"grid",
                                     gridTemplateColumns:
                                         "repeat(auto-fill, minmax(180px, 1fr))",
                                     gap:"12px" }}>
                            {[
                                { label:"Total Rows",      value:"10,000"         },
                                { label:"Product Types",   value:"Laptops & Phones"},
                                { label:"Brands",          value:"20+ brands"     },
                                { label:"Price Range",     value:`Rs ${info?.price_range?.min?.toLocaleString()} – Rs ${info?.price_range?.max?.toLocaleString()}` },
                                { label:"Quantity Range",  value:`${info?.qty_range?.min} – ${info?.qty_range?.max} units` },
                                { label:"Features Used",   value:features.length + " input features" }
                            ].map((d, i) => (
                                <div key={i} style={{ backgroundColor:C.light,
                                                     borderRadius:"10px",
                                                     padding:"14px" }}>
                                    <div style={{ fontSize:"11px",
                                                 color:C.muted,
                                                 textTransform:"uppercase",
                                                 letterSpacing:"0.5px",
                                                 marginBottom:"4px" }}>
                                        {d.label}
                                    </div>
                                    <div style={{ fontSize:"15px",
                                                 fontWeight:"700",
                                                 color:C.navy }}>
                                        {d.value}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tech stack */}
                    <div style={{ backgroundColor:C.navy,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:"white", marginBottom:"16px" }}>
                            🛠️ Technology Stack
                        </h3>
                        <div style={{ display:"grid",
                                     gridTemplateColumns:"repeat(3, 1fr)",
                                     gap:"12px" }}>
                            {[
                                { layer:"ML Engine",   tech:"Python + Flask",   items:["Linear Regression","Gradient Descent","Cosine Similarity","Collaborative Filtering","Content-Based Filtering"] },
                                { layer:"Backend",     tech:"Node.js + Express",items:["REST API","MVC Pattern","JWT Auth","bcrypt","MongoDB + Mongoose"] },
                                { layer:"Frontend",    tech:"React.js",         items:["Context API","Inline CSS","Recharts","Cart System","Marketplace"] }
                            ].map((s, i) => (
                                <div key={i} style={{ backgroundColor:"rgba(255,255,255,0.05)",
                                                     borderRadius:"10px",
                                                     padding:"16px" }}>
                                    <div style={{ color:"#94a3b8",
                                                 fontSize:"11px",
                                                 textTransform:"uppercase",
                                                 letterSpacing:"1px",
                                                 marginBottom:"4px" }}>
                                        {s.layer}
                                    </div>
                                    <div style={{ color:"#e94560",
                                                 fontWeight:"700",
                                                 fontSize:"14px",
                                                 marginBottom:"10px" }}>
                                        {s.tech}
                                    </div>
                                    {s.items.map((item, j) => (
                                        <div key={j} style={{ color:"#94a3b8",
                                                             fontSize:"12px",
                                                             padding:"3px 0",
                                                             borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                                            • {item}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB: Metrics ───────────────────────────────────────────── */}
            {tab === "metrics" && (
                <div style={{ display:"flex", flexDirection:"column",
                             gap:"16px" }}>

                    {/* All metrics detailed */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"20px" }}>
                            📊 Demand Prediction Model — Evaluation Metrics
                        </h3>
                        <div style={{ display:"grid",
                                     gridTemplateColumns:
                                         "repeat(auto-fill, minmax(260px,1fr))",
                                     gap:"14px" }}>
                            {[
                                {
                                    label:  "TEST MSE",
                                    value:  mse.toFixed(6),
                                    status: mseStatus.label,
                                    color:  mseStatus.color,
                                    bg:     mseStatus.bg,
                                    border: mseStatus.border,
                                    what:   "Mean Squared Error",
                                    desc:   `Average of (actual − predicted)². Value of ${mse.toFixed(4)} on normalized 0–1 scale. ${mse < 0.15 ? "Model has learned meaningful patterns from the data." : "Adding more features would improve this score."}`
                                },
                                {
                                    label:  "TEST MAE",
                                    value:  mae.toFixed(6),
                                    status: "On avg ±" + (mae * (( info?.qty_range?.max || 10) - (info?.qty_range?.min || 1))).toFixed(1) + " units",
                                    color:  C.info,
                                    bg:     "#eff6ff",
                                    border: "#93c5fd",
                                    what:   "Mean Absolute Error",
                                    desc:   `Average absolute difference between predicted and actual values. In real units this means predictions are typically off by ±${(mae * ((info?.qty_range?.max||10)-(info?.qty_range?.min||1))).toFixed(1)} units out of a possible 1–10 range.`
                                },
                                {
                                    label:  "R² SCORE",
                                    value:  r2.toFixed(6),
                                    status: r2Status.label + " predictor",
                                    color:  r2Status.color,
                                    bg:     r2 > 0.3 ? "#f0fdf4" : "#fef2f2",
                                    border: r2 > 0.3 ? "#86efac" : "#fca5a5",
                                    what:   "R-Squared (Coefficient of Determination)",
                                    desc:   r2 < 0.1
                                        ? `R² near zero means price alone explains very little demand variance. Customers in this dataset buy 1–10 units regardless of price — demand is not strongly price-driven. This is an honest finding.`
                                        : `R² of ${r2.toFixed(3)} means the model explains ${(r2*100).toFixed(1)}% of demand variance. Good predictive power.`
                                },
                                {
                                    label:  "ACCURACY",
                                    value:  `${acc}%`,
                                    status: acc >= 70 ? "Good" : acc >= 50 ? "Moderate" : "Limited",
                                    color:  acc >= 70 ? C.success : acc >= 50 ? C.warning : C.danger,
                                    bg:     acc >= 70 ? "#f0fdf4" : acc >= 50 ? "#fffbeb" : "#fef2f2",
                                    border: acc >= 70 ? "#86efac" : acc >= 50 ? "#fcd34d" : "#fca5a5",
                                    what:   "Model Accuracy (1 − MAE) × 100",
                                    desc:   `Calculated as (1 − normalized MAE) × 100. Represents how close predictions are to actual values on average. A single-feature model naturally has lower accuracy than multi-feature models.`
                                },
                                {
                                    label:  "SLOPE (M)",
                                    value:  (info?.slope_m || info?.weights?.price || 0).toFixed(6),
                                    status: (info?.slope_m || info?.weights?.price || 0) < 0
                                        ? "Slight negative trend"
                                        : "Positive trend",
                                    color:  C.navy,
                                    bg:     C.light,
                                    border: C.border,
                                    what:   "Weight for Price feature",
                                    desc:   `The coefficient for price in the regression equation. A value near zero means price has minimal effect on predicted quantity. The model equation is: quantity = ${(info?.slope_m||0).toFixed(4)} × price + ${(info?.intercept_b||0).toFixed(4)}`
                                },
                                {
                                    label:  "INTERCEPT (B)",
                                    value:  (info?.intercept_b || info?.bias || 0).toFixed(6),
                                    status: "Base prediction value",
                                    color:  C.navy,
                                    bg:     C.light,
                                    border: C.border,
                                    what:   "Bias / Intercept term",
                                    desc:   `The starting point of the regression line. On normalized scale ~0.5 corresponds to approximately 5.5 real units — matching the dataset average quantity sold.`
                                }
                            ].map((m, i) => (
                                <div key={i} style={{ backgroundColor:m.bg,
                                                     border:`1px solid ${m.border}`,
                                                     borderRadius:"12px",
                                                     padding:"18px" }}>
                                    <div style={{ fontSize:"11px",
                                                 color:C.muted,
                                                 textTransform:"uppercase",
                                                 letterSpacing:"1px",
                                                 marginBottom:"4px" }}>
                                        {m.label}
                                    </div>
                                    <div style={{ fontSize:"24px",
                                                 fontWeight:"800",
                                                 color:m.color,
                                                 marginBottom:"4px" }}>
                                        {m.value}
                                    </div>
                                    <div style={{ fontSize:"12px",
                                                 fontWeight:"700",
                                                 color:m.color,
                                                 marginBottom:"8px" }}>
                                        {m.status}
                                    </div>
                                    <div style={{ fontSize:"11px",
                                                 color:C.muted,
                                                 fontWeight:"600",
                                                 marginBottom:"4px" }}>
                                        {m.what}
                                    </div>
                                    <div style={{ fontSize:"12px",
                                                 color:m.color,
                                                 lineHeight:"1.6",
                                                 opacity:0.85 }}>
                                        {m.desc}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Why R² is low explanation */}
                    <div style={{ backgroundColor:"#fffbeb",
                                 border:"1px solid #fcd34d",
                                 borderRadius:"14px", padding:"24px" }}>
                        <div style={{ display:"flex", gap:"14px" }}>
                            <span style={{ fontSize:"28px" }}>💬</span>
                            <div>
                                <div style={{ fontWeight:"700",
                                             color:"#92400e",
                                             fontSize:"16px",
                                             marginBottom:"8px" }}>
                                    Why is R² near zero? 
                                </div>
                                <div style={{ color:"#92400e", fontSize:"13px",
                                             lineHeight:"1.8" }}>
                                    <p style={{ margin:"0 0 8px" }}>
                                        The R² score being near zero is <strong>not a model failure</strong> —
                                        it is an <strong>honest finding</strong> about this dataset.
                                        In our electronics sales data, customers buy between
                                        1–10 units regardless of whether a product costs
                                        Rs 5,000 or Rs 2,00,000.
                                    </p>
                                    <p style={{ margin:"0 0 8px" }}>
                                        This means <strong>price alone does not drive demand quantity</strong>.
                                        The model converged correctly (MSE dropped from 0.35 to 0.10
                                        during training) — it simply found that the relationship
                                        between price and quantity is very weak in this dataset.
                                    </p>
                                    {/* <p style={{ margin:0 }}>
                                        <strong>To improve R²:</strong> Adding features like
                                        brand popularity, customer region, product category,
                                        and seasonal trends would significantly increase
                                        the model's explanatory power.
                                    </p> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB: Algorithm Details ─────────────────────────────────── */}
            {tab === "algorithm" && (
                <div style={{ display:"flex", flexDirection:"column",
                             gap:"16px" }}>

                    {/* Linear Regression */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"6px" }}>
                            📈 Linear Regression with Gradient Descent
                        </h3>
                        <p style={{ color:C.muted, fontSize:"13px",
                                   marginBottom:"20px" }}>
                            Implemented entirely from scratch — no sklearn or ML libraries
                        </p>

                        {/* Formula */}
                        <div style={{ backgroundColor:C.navy,
                                     borderRadius:"10px", padding:"16px",
                                     textAlign:"center", marginBottom:"20px" }}>
                            <div style={{ color:"#94a3b8", fontSize:"12px",
                                         marginBottom:"6px" }}>
                                Prediction Formula
                            </div>
                            <div style={{ color:"#e94560", fontSize:"18px",
                                         fontWeight:"700",
                                         fontFamily:"monospace" }}>
                                ŷ = w₁·price + b
                            </div>
                            <div style={{ color:"#94a3b8", fontSize:"12px",
                                         marginTop:"6px" }}>
                                where w₁ = {(info?.slope_m || info?.weights?.price || 0).toFixed(4)},
                                b = {(info?.intercept_b || info?.bias || 0).toFixed(4)}
                            </div>
                        </div>

                        {/* Steps */}
                        <div style={{ display:"flex",
                                     flexDirection:"column", gap:"10px" }}>
                            {[
                                { n:"1", title:"Initialize",
                                  desc:`Start with weight = 0.0 and bias = 0.0 — a flat horizontal prediction line.` },
                                { n:"2", title:"Predict",
                                  desc:`For all 8,000 training rows: ŷᵢ = weight × priceᵢ + bias` },
                                { n:"3", title:"Calculate Error",
                                  desc:`For each row: errorᵢ = ŷᵢ − yᵢ (predicted minus actual quantity)` },
                                { n:"4", title:"Compute Gradients",
                                  desc:`grad_w = mean(errorᵢ × priceᵢ) and grad_b = mean(errorᵢ)` },
                                { n:"5", title:"Update Parameters",
                                  desc:`weight = weight − 0.01 × grad_w  and  bias = bias − 0.01 × grad_b` },
                                { n:"6", title:"Repeat",
                                  desc:`Repeat steps 2–5 for 2,000 epochs until MSE converges and stops decreasing.` }
                            ].map((s, i) => (
                                <div key={i} style={{ display:"flex",
                                                     gap:"14px",
                                                     alignItems:"flex-start",
                                                     backgroundColor:C.light,
                                                     borderRadius:"10px",
                                                     padding:"14px" }}>
                                    <div style={{ width:"32px", height:"32px",
                                                 backgroundColor:C.primary,
                                                 borderRadius:"50%",
                                                 display:"flex",
                                                 alignItems:"center",
                                                 justifyContent:"center",
                                                 color:"white",
                                                 fontWeight:"800",
                                                 fontSize:"14px",
                                                 flexShrink:0 }}>
                                        {s.n}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight:"700",
                                                     color:C.navy,
                                                     fontSize:"14px",
                                                     marginBottom:"3px" }}>
                                            {s.title}
                                        </div>
                                        <div style={{ color:C.muted,
                                                     fontSize:"13px",
                                                     lineHeight:"1.6",
                                                     fontFamily:"monospace" }}>
                                            {s.desc}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Training results */}
                        <div style={{ backgroundColor:"#f0fdf4",
                                     border:"1px solid #86efac",
                                     borderRadius:"10px", padding:"16px",
                                     marginTop:"16px" }}>
                            <div style={{ fontWeight:"700", color:"#166534",
                                         marginBottom:"8px" }}>
                                ✅ Training Results
                            </div>
                            <div style={{ display:"flex", gap:"24px",
                                         flexWrap:"wrap" }}>
                                {[
                                    { l:"Initial MSE", v:"~0.355" },
                                    { l:"Final MSE",   v:mse.toFixed(4) },
                                    { l:"Reduction",   v:((1-(mse/0.355))*100).toFixed(0) + "%" },
                                    { l:"Epochs",      v:"2,000" },
                                    { l:"Learning Rate", v:"0.01" }
                                ].map((d, i) => (
                                    <div key={i}>
                                        <div style={{ fontSize:"11px",
                                                     color:"#166534",
                                                     marginBottom:"2px" }}>
                                            {d.l}
                                        </div>
                                        <div style={{ fontSize:"16px",
                                                     fontWeight:"700",
                                                     color:"#166534" }}>
                                            {d.v}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Normalization */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"6px" }}>
                            🔢 Normalization — Min-Max Scaling
                        </h3>
                        <p style={{ color:C.muted, fontSize:"13px",
                                   marginBottom:"16px" }}>
                            All features are scaled to 0–1 before training
                            to ensure stable gradient descent convergence.
                        </p>
                        <div style={{ backgroundColor:C.navy,
                                     borderRadius:"10px", padding:"16px",
                                     textAlign:"center", marginBottom:"16px" }}>
                            <div style={{ color:"#e94560", fontSize:"16px",
                                         fontWeight:"700",
                                         fontFamily:"monospace" }}>
                                normalized = (value − min) / (max − min)
                            </div>
                        </div>
                        <div style={{ display:"grid",
                                     gridTemplateColumns:"1fr 1fr",
                                     gap:"12px" }}>
                            {[
                                { label:"Price Range",
                                  raw:`Rs ${info?.price_range?.min?.toLocaleString()} – Rs ${info?.price_range?.max?.toLocaleString()}`,
                                  norm:"0.000 – 1.000" },
                                { label:"Quantity Range",
                                  raw:`${info?.qty_range?.min} – ${info?.qty_range?.max} units`,
                                  norm:"0.000 – 1.000" }
                            ].map((r, i) => (
                                <div key={i} style={{ backgroundColor:C.light,
                                                     borderRadius:"10px",
                                                     padding:"14px" }}>
                                    <div style={{ fontSize:"12px",
                                                 fontWeight:"700",
                                                 color:C.muted,
                                                 marginBottom:"6px" }}>
                                        {r.label}
                                    </div>
                                    <div style={{ display:"flex",
                                                 alignItems:"center",
                                                 gap:"10px" }}>
                                        <div style={{ flex:1,
                                                     textAlign:"center",
                                                     fontSize:"13px",
                                                     color:C.navy,
                                                     fontWeight:"600" }}>
                                            {r.raw}
                                        </div>
                                        <span style={{ color:C.primary,
                                                      fontWeight:"700" }}>
                                            →
                                        </span>
                                        <div style={{ flex:1,
                                                     textAlign:"center",
                                                     fontSize:"13px",
                                                     color:C.primary,
                                                     fontWeight:"600" }}>
                                            {r.norm}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* ── TAB: Recommender Engine ────────────────────────────────── */}
            {tab === "recommender" && (
                <div style={{ display:"flex", flexDirection:"column",
                             gap:"16px" }}>

                    {/* Cosine Similarity */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"6px" }}>
                            📐 Cosine Similarity — Core Math
                        </h3>
                        <p style={{ color:C.muted, fontSize:"13px",
                                   marginBottom:"16px" }}>
                            Used by both recommendation algorithms.
                            Built from scratch using dot product and magnitude functions.
                        </p>
                        <div style={{ backgroundColor:C.navy,
                                     borderRadius:"10px", padding:"16px",
                                     textAlign:"center", marginBottom:"16px" }}>
                            <div style={{ color:"#e94560", fontSize:"18px",
                                         fontWeight:"700",
                                         fontFamily:"monospace" }}>
                                similarity = (A · B) / (|A| × |B|)
                            </div>
                            <div style={{ color:"#94a3b8", fontSize:"12px",
                                         marginTop:"8px" }}>
                                Returns 0.0 (nothing in common) to 1.0 (identical)
                            </div>
                        </div>
                        <div style={{ display:"grid",
                                     gridTemplateColumns:"1fr 1fr 1fr",
                                     gap:"12px" }}>
                            {[
                                { fn:"dot_product(a,b)",
                                  desc:"Multiply matching pairs and sum",
                                  ex:"[1,2]·[3,4] = 1×3+2×4 = 11" },
                                { fn:"magnitude(vec)",
                                  desc:"Length of a vector",
                                  ex:"|[3,4]| = √(9+16) = 5" },
                                { fn:"cosine_similarity(a,b)",
                                  desc:"Angle between two vectors",
                                  ex:"11 / (√5 × √25) = 0.985" }
                            ].map((f, i) => (
                                <div key={i} style={{ backgroundColor:C.light,
                                                     borderRadius:"10px",
                                                     padding:"14px" }}>
                                    <div style={{ fontFamily:"monospace",
                                                 fontSize:"12px",
                                                 color:C.primary,
                                                 fontWeight:"700",
                                                 marginBottom:"6px" }}>
                                        {f.fn}
                                    </div>
                                    <div style={{ fontSize:"12px",
                                                 color:C.muted,
                                                 marginBottom:"6px" }}>
                                        {f.desc}
                                    </div>
                                    <div style={{ fontFamily:"monospace",
                                                 fontSize:"11px",
                                                 color:C.navy,
                                                 backgroundColor:"white",
                                                 padding:"4px 8px",
                                                 borderRadius:"6px" }}>
                                        {f.ex}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Collaborative Filtering */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"6px" }}>
                            👥 Collaborative Filtering
                        </h3>
                        <p style={{ color:C.muted, fontSize:"13px",
                                   marginBottom:"16px" }}>
                            "Users who bought what you bought, also bought this"
                        </p>
                        <div style={{ display:"grid",
                                     gridTemplateColumns:"repeat(3,1fr)",
                                     gap:"12px", marginBottom:"16px" }}>
                            {[
                                { icon:"👥", label:"Customers in Matrix", value:"9,390" },
                                { icon:"🛍️", label:"Product Types",       value:"40"    },
                                { icon:"📊", label:"Matrix Size",         value:"9,390 × 40" }
                            ].map((s, i) => (
                                <div key={i} style={{ backgroundColor:C.light,
                                                     borderRadius:"10px",
                                                     padding:"14px",
                                                     textAlign:"center" }}>
                                    <div style={{ fontSize:"20px",
                                                 marginBottom:"6px" }}>
                                        {s.icon}
                                    </div>
                                    <div style={{ fontSize:"18px",
                                                 fontWeight:"800",
                                                 color:C.primary }}>
                                        {s.value}
                                    </div>
                                    <div style={{ fontSize:"11px",
                                                 color:C.muted }}>
                                        {s.label}
                                    </div>
                                </div>
                            ))}
                        </div>
                        {[
                            { n:"1", t:"Build Matrix",
                              d:"9,390 customers × 40 product types. Each cell = total quantity purchased." },
                            { n:"2", t:"Find Similar Users",
                              d:"Compute cosine similarity between target customer's row and all other rows." },
                            { n:"3", t:"Score Products",
                              d:"For each similar user: score += similarity × quantity_bought for unseen products." },
                            { n:"★", t:"Popularity Fallback",
                              d:"If no similar users found (cold start), recommend most purchased products overall.",
                              special:true }
                        ].map((s, i) => (
                            <div key={i} style={{ display:"flex",
                                                 gap:"12px",
                                                 alignItems:"flex-start",
                                                 backgroundColor: s.special
                                                     ? "#fffbeb" : C.light,
                                                 borderRadius:"10px",
                                                 padding:"14px",
                                                 marginBottom:"8px",
                                                 border: s.special
                                                     ? "1px solid #fcd34d"
                                                     : "none" }}>
                                <div style={{ width:"30px", height:"30px",
                                             backgroundColor: s.special
                                                 ? C.warning : C.primary,
                                             borderRadius:"50%",
                                             display:"flex",
                                             alignItems:"center",
                                             justifyContent:"center",
                                             color:"white",
                                             fontWeight:"800",
                                             fontSize:"12px",
                                             flexShrink:0 }}>
                                    {s.n}
                                </div>
                                <div>
                                    <div style={{ fontWeight:"700",
                                                 color:C.navy,
                                                 fontSize:"13px",
                                                 marginBottom:"2px" }}>
                                        {s.t}
                                    </div>
                                    <div style={{ color:C.muted,
                                                 fontSize:"12px",
                                                 lineHeight:"1.6" }}>
                                        {s.d}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Content-Based Filtering */}
                    <div style={{ backgroundColor:"white",
                                 border:`1px solid ${C.border}`,
                                 borderRadius:"14px", padding:"24px" }}>
                        <h3 style={{ fontSize:"17px", fontWeight:"700",
                                    color:C.navy, marginBottom:"6px" }}>
                            🔍 Content-Based Filtering
                        </h3>
                        <p style={{ color:C.muted, fontSize:"13px",
                                   marginBottom:"16px" }}>
                            "Find products with similar specifications"
                        </p>
                        <div style={{ marginBottom:"16px" }}>
                            <div style={{ fontSize:"13px", fontWeight:"700",
                                         color:C.navy, marginBottom:"10px" }}>
                                6-Dimensional Feature Vector per Product:
                            </div>
                            <div style={{ display:"flex", gap:"8px",
                                         flexWrap:"wrap" }}>
                                {[
                                    { f:"Price",        eg:"Rs 44,613 → 0.20", color:"#e94560" },
                                    { f:"Qty Sold",     eg:"1 → 0.00",         color:"#3b82f6" },
                                    { f:"RAM",          eg:"8GB → 0.40",       color:"#10b981" },
                                    { f:"ROM",          eg:"256GB → 0.12",     color:"#f59e0b" },
                                    { f:"SSD",          eg:"256GB → 0.25",     color:"#8b5cf6" },
                                    { f:"Is Laptop",    eg:"Laptop → 1",       color:"#ec4899" }
                                ].map((v, i) => (
                                    <div key={i} style={{ backgroundColor:v.color+"15",
                                                         border:`1px solid ${v.color}44`,
                                                         borderRadius:"8px",
                                                         padding:"10px 14px",
                                                         textAlign:"center" }}>
                                        <div style={{ fontWeight:"700",
                                                     color:v.color,
                                                     fontSize:"13px" }}>
                                            {v.f}
                                        </div>
                                        <div style={{ color:C.muted,
                                                     fontSize:"11px",
                                                     marginTop:"2px" }}>
                                            {v.eg}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div style={{ backgroundColor:C.light,
                                     borderRadius:"10px", padding:"14px" }}>
                            <div style={{ fontSize:"12px", fontWeight:"700",
                                         color:C.navy, marginBottom:"6px" }}>
                                Why similarity scores are ~0.997+
                            </div>
                            <div style={{ fontSize:"12px", color:C.muted,
                                         lineHeight:"1.7" }}>
                                Products with the same type (laptop/phone) and same RAM
                                have nearly identical normalized vectors.
                                This is mathematically correct — similar specs produce
                                similar vectors which produce high cosine similarity.
                                The system correctly identifies the most spec-similar products.
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default ModelInfo