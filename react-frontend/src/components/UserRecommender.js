import { useState }              from "react"
import { useCart }               from "../context/CartContext"
import { recommendForUser,
         getAllCustomers }        from "../services/api"

function UserRecommender({ onNavigate }) {
    const { addToCart, cart }             = useCart()
    const [customerName, setCustomerName] = useState("")
    const [customers,    setCustomers]    = useState([])
    const [filtered,     setFiltered]     = useState([])
    const [results,      setResults]      = useState(null)
    const [loading,      setLoading]      = useState(false)
    const [loadingList,  setLoadingList]  = useState(false)
    const [error,        setError]        = useState(null)
    const [showDrop,     setShowDrop]     = useState(false)
    const [toastMsg,     setToastMsg]     = useState(null)

    const showToast = (msg) => {
        setToastMsg(msg)
        setTimeout(() => setToastMsg(null), 3000)
    }

    const inCart = (key) =>
        cart.items.some(i =>
            i.productCode === key ||
            `${i.brand}_${i.product}` === key
        )

    const handleAddToCart = async (rec) => {
        const code = rec.product_key ||
                     `${rec.brand}_${rec.product}`
        const result = await addToCart({
            productCode: code,
            product:     rec.product,
            brand:       rec.brand,
            model:       rec.model || "",
            price:       rec.price,
            ram:         rec.ram  || "",
            rom:         "",
            ssd:         "",
            quantity:    1
        })
        showToast(result.success
            ? `✅ ${rec.brand} ${rec.model || rec.product} added to cart!`
            : `❌ ${result.error}`)
    }

    const handleBuyNow = async (rec) => {
        await handleAddToCart(rec)
        onNavigate && onNavigate("checkout")
    }

    const loadCustomers = async () => {
        if (customers.length > 0) return
        setLoadingList(true)
        try {
            const data = await getAllCustomers()
            setCustomers(data.customers.map(c => c.customerName))
        } catch {
            setError("Could not load customers.")
        } finally {
            setLoadingList(false)
        }
    }

    const handleInput = (value) => {
        setCustomerName(value)
        if (value.length > 1) {
            setFiltered(
                customers
                    .filter(c => c.toLowerCase()
                        .includes(value.toLowerCase()))
                    .slice(0, 8)
            )
            setShowDrop(true)
        } else {
            setFiltered([])
            setShowDrop(false)
        }
    }

    const selectCustomer = (name) => {
        setCustomerName(name)
        setFiltered([])
        setShowDrop(false)
    }

    const handleRecommend = async () => {
        if (!customerName.trim()) {
            setError("Please enter a customer name")
            return
        }
        setLoading(true)
        setError(null)
        setResults(null)
        try {
            const data = await recommendForUser(customerName.trim())
            setResults(data)
        } catch (err) {
            setError(
                err.response?.data?.error || "Customer not found."
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div style={{ maxWidth:"960px", margin:"0 auto",
                     padding:"32px 16px" }}>

            {/* Toast */}
            {toastMsg && (
                <div style={{ position:"fixed", top:"80px", right:"24px",
                             backgroundColor: toastMsg.startsWith("✅")
                                 ? "#f0fdf4" : "#fef2f2",
                             border:`1px solid ${toastMsg.startsWith("✅")
                                 ? "#86efac" : "#fca5a5"}`,
                             color: toastMsg.startsWith("✅")
                                 ? "#166534" : "#991b1b",
                             padding:"14px 20px", borderRadius:"12px",
                             fontWeight:"600", fontSize:"14px",
                             zIndex:999,
                             boxShadow:"0 4px 20px rgba(0,0,0,0.15)" }}>
                    {toastMsg}
                </div>
            )}

            {/* Header */}
            <div style={{ display:"flex", alignItems:"center",
                         gap:"14px", marginBottom:"8px" }}>
                <div style={{ width:"50px", height:"50px",
                             backgroundColor:"#e94560",
                             borderRadius:"14px", display:"flex",
                             alignItems:"center",
                             justifyContent:"center",
                             fontSize:"26px" }}>
                    👤
                </div>
                <div>
                    <h2 style={{ fontSize:"28px", fontWeight:"800",
                                color:"#1a1a2e", marginBottom:"4px" }}>
                        User Recommender
                    </h2>
                    <p style={{ color:"#6b7280", margin:0,
                               fontSize:"14px" }}>
                        Personalised recommendations ·
                        Collaborative Filtering · Cosine Similarity
                    </p>
                </div>
            </div>

            {/* Info banner */}
            <div style={{ backgroundColor:"#eff6ff",
                         border:"1px solid #bfdbfe",
                         borderRadius:"12px", padding:"14px 18px",
                         display:"flex", gap:"12px",
                         marginBottom:"24px", marginTop:"16px" }}>
                <span style={{ fontSize:"20px" }}>💡</span>
                <div style={{ color:"#1e40af", fontSize:"13px",
                             lineHeight:"1.6" }}>
                    <strong>How it works:</strong> Our System finds customers
                    with similar purchase histories using{" "}
                    <strong>Cosine Similarity</strong> on a{" "}
                    <strong>9,390 × 40 user-item matrix</strong>.
                    It then recommends products those similar customers
                    bought — personalised just for them.
                    You can add recommended products straight to your cart!
                </div>
            </div>

            {/* Stats row */}
            <div style={{ display:"grid",
                         gridTemplateColumns:"1fr 1fr 1fr",
                         gap:"12px", marginBottom:"24px" }}>
                {[
                    { icon:"👥", label:"Total Customers",
                      value:"9,390" },
                    { icon:"🛍️", label:"Product Types",
                      value:"40" },
                    { icon:"🧮", label:"Algorithm",
                      value:"Collab. Filter" }
                ].map((s, i) => (
                    <div key={i} style={{ backgroundColor:"#f8f9fa",
                                         border:"1px solid #e5e7eb",
                                         borderRadius:"12px",
                                         padding:"16px",
                                         textAlign:"center" }}>
                        <div style={{ fontSize:"22px",
                                     marginBottom:"6px" }}>
                            {s.icon}
                        </div>
                        <div style={{ fontSize:"17px", fontWeight:"800",
                                     color:"#1a1a2e" }}>
                            {s.value}
                        </div>
                        <div style={{ fontSize:"11px", color:"#6b7280",
                                     textTransform:"uppercase",
                                     letterSpacing:"0.5px" }}>
                            {s.label}
                        </div>
                    </div>
                ))}
            </div>

            {/* Input */}
            <div style={{ backgroundColor:"white",
                         border:"2px solid #e5e7eb",
                         borderRadius:"14px", padding:"24px",
                         marginBottom:"20px" }}>
                <h3 style={{ fontSize:"16px", fontWeight:"700",
                            color:"#1a1a2e", marginBottom:"6px" }}>
                    Enter Customer Name
                </h3>
                <p style={{ color:"#6b7280", fontSize:"13px",
                           marginBottom:"16px" }}>
                    Type a customer name to get their personalised
                    product recommendations. Start typing and select
                    from the dropdown.
                </p>

                <div style={{ position:"relative" }}>
                    <div style={{ display:"flex", gap:"8px" }}>
                        <input
                            type="text"
                            value={customerName}
                            onChange={e => handleInput(e.target.value)}
                            onFocus={loadCustomers}
                            onBlur={() =>
                                setTimeout(() => setShowDrop(false), 200)}
                            placeholder="Type a customer name e.g. Larry Smith"
                            style={{ flex:1, padding:"12px 16px",
                                    fontSize:"15px", borderRadius:"8px",
                                    border:"2px solid #e5e7eb",
                                    outline:"none" }}
                        />
                        <button
                            onClick={handleRecommend}
                            disabled={loading}
                            style={{ padding:"12px 24px",
                                    backgroundColor: loading
                                        ? "#ccc" : "#e94560",
                                    color:"white", border:"none",
                                    borderRadius:"8px",
                                    cursor: loading
                                        ? "not-allowed" : "pointer",
                                    fontSize:"15px", fontWeight:"700",
                                    whiteSpace:"nowrap" }}>
                            {loading ? "Finding..." : "Get Recommendations"}
                        </button>
                    </div>

                    {loadingList && (
                        <p style={{ color:"#888", fontSize:"12px",
                                   marginTop:"4px" }}>
                            Loading customer database...
                        </p>
                    )}

                    {showDrop && filtered.length > 0 && (
                        <div style={{ position:"absolute", top:"100%",
                                     left:0, right:"200px",
                                     backgroundColor:"white",
                                     border:"1px solid #e5e7eb",
                                     borderRadius:"10px", zIndex:10,
                                     boxShadow:"0 4px 16px rgba(0,0,0,0.12)",
                                     marginTop:"4px", maxHeight:"240px",
                                     overflowY:"auto" }}>
                            {filtered.map((name, i) => (
                                <div key={i}
                                    onMouseDown={() => selectCustomer(name)}
                                    style={{ padding:"11px 16px",
                                            cursor:"pointer",
                                            borderBottom:"1px solid #f5f5f5",
                                            fontSize:"14px",
                                            color:"#1a1a2e",
                                            display:"flex",
                                            alignItems:"center",
                                            gap:"8px" }}>
                                    <span style={{ fontSize:"16px" }}>👤</span>
                                    {name}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {error && (
                <div style={{ backgroundColor:"#fef2f2",
                             border:"1px solid #fca5a5",
                             borderRadius:"10px", padding:"14px 18px",
                             color:"#991b1b", marginBottom:"16px",
                             display:"flex", gap:"10px" }}>
                    <span>⚠️</span> {error}
                </div>
            )}

            {/* Results */}
            {results && (
                <div>
                    {/* Customer info banner */}
                    <div style={{ backgroundColor:"#1a1a2e",
                                 borderRadius:"14px", padding:"20px 24px",
                                 marginBottom:"20px",
                                 display:"flex",
                                 justifyContent:"space-between",
                                 alignItems:"center",
                                 flexWrap:"wrap", gap:"12px" }}>
                        <div>
                            <div style={{ color:"#94a3b8", fontSize:"12px",
                                         textTransform:"uppercase",
                                         letterSpacing:"1px",
                                         marginBottom:"4px" }}>
                                Recommendations for
                            </div>
                            <div style={{ color:"white", fontSize:"20px",
                                         fontWeight:"800" }}>
                                👤 {results.customer}
                            </div>
                            <div style={{ color:"#94a3b8", fontSize:"13px",
                                         marginTop:"4px" }}>
                                {results.algorithm}
                            </div>
                        </div>
                        <div style={{ backgroundColor:"#e94560",
                                     color:"white", padding:"10px 20px",
                                     borderRadius:"10px", fontWeight:"700",
                                     fontSize:"14px" }}>
                            {results.recommendations.length} products found
                        </div>
                    </div>

                    {/* Product cards */}
                    <div style={{ display:"grid",
                                 gridTemplateColumns:
                                     "repeat(auto-fill, minmax(210px, 1fr))",
                                 gap:"16px",
                                 marginBottom:"20px" }}>
                        {results.recommendations.map((r, i) => {
                            const key  = r.product_key ||
                                         `${r.brand}_${r.product}`
                            const added = inCart(key)
                            return (
                                <div key={i} style={{
                                    backgroundColor: "white",
                                    borderRadius:    "14px",
                                    padding:         "20px",
                                    border:          "1px solid #eee",
                                    display:         "flex",
                                    flexDirection:   "column",
                                    gap:             "8px"
                                }}>
                                    {/* Product icon */}
                                    <div style={{
                                        backgroundColor: "#f8f9fa",
                                        borderRadius:    "10px",
                                        padding:         "14px",
                                        textAlign:       "center",
                                        fontSize:        "34px"
                                    }}>
                                        {r.product === "Laptop"
                                            ? "💻" : "📱"}
                                    </div>

                                    {/* Rank + score */}
                                    <div style={{ display:"flex",
                                                 justifyContent:"space-between",
                                                 alignItems:"center" }}>
                                        <span style={{ fontSize:"22px",
                                                      fontWeight:"900",
                                                      color:"#e94560" }}>
                                            #{i + 1}
                                        </span>
                                        <span style={{
                                            backgroundColor: "#f1f5f9",
                                            color:           "#475569",
                                            fontSize:        "11px",
                                            padding:         "3px 8px",
                                            borderRadius:    "20px"
                                        }}>
                                            Score: {r.score}
                                        </span>
                                    </div>

                                    <div style={{ fontWeight:"700",
                                                 color:"#1a1a2e",
                                                 fontSize:"15px" }}>
                                        {r.brand}
                                    </div>
                                    {r.model && (
                                        <div style={{ color:"#6b7280",
                                                     fontSize:"13px" }}>
                                            {r.model}
                                        </div>
                                    )}
                                    <div style={{ color:"#888",
                                                 fontSize:"12px" }}>
                                        {r.product}
                                    </div>
                                    <div style={{ fontSize:"20px",
                                                 fontWeight:"800",
                                                 color:"#e94560" }}>
                                        Rs {r.price?.toLocaleString()}
                                    </div>
                                    {r.ram && (
                                        <div style={{ fontSize:"11px",
                                                     color:"#888",
                                                     backgroundColor:"#f1f5f9",
                                                     padding:"3px 8px",
                                                     borderRadius:"6px",
                                                     display:"inline-block" }}>
                                            RAM: {r.ram}
                                        </div>
                                    )}

                                    {/* Cart buttons */}
                                    <div style={{ display:"flex", gap:"8px",
                                                 marginTop:"auto",
                                                 paddingTop:"8px" }}>
                                        <button
                                            onClick={() => handleAddToCart(r)}
                                            style={{
                                                flex:            1,
                                                padding:         "9px 6px",
                                                backgroundColor: added
                                                    ? "#10b981" : "#e94560",
                                                color:           "white",
                                                border:          "none",
                                                borderRadius:    "8px",
                                                cursor:          "pointer",
                                                fontSize:        "12px",
                                                fontWeight:      "700"
                                            }}>
                                            {added ? "✓ In Cart" : "🛒 Add"}
                                        </button>
                                        <button
                                            onClick={() => handleBuyNow(r)}
                                            style={{
                                                flex:            1,
                                                padding:         "9px 6px",
                                                backgroundColor: "transparent",
                                                color:           "#1a1a2e",
                                                border:          "2px solid #1a1a2e",
                                                borderRadius:    "8px",
                                                cursor:          "pointer",
                                                fontSize:        "12px",
                                                fontWeight:      "700"
                                            }}>
                                            Buy Now
                                        </button>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Cart summary bar */}
                    {cart.count > 0 && (
                        <div style={{ backgroundColor:"#1a1a2e",
                                     borderRadius:"12px",
                                     padding:"18px 24px",
                                     display:"flex",
                                     justifyContent:"space-between",
                                     alignItems:"center",
                                     flexWrap:"wrap", gap:"12px" }}>
                            <div style={{ color:"white", fontSize:"14px" }}>
                                🛒 <strong>{cart.count}</strong> item
                                {cart.count!==1?"s":""} in cart ·{" "}
                                <strong>
                                    Rs {cart.total?.toLocaleString()}
                                </strong>
                            </div>
                            <div style={{ display:"flex", gap:"10px" }}>
                                <button
                                    onClick={() =>
                                        onNavigate && onNavigate("cart")}
                                    style={{ backgroundColor:"transparent",
                                            color:"white",
                                            border:"1px solid rgba(255,255,255,0.3)",
                                            padding:"8px 16px",
                                            borderRadius:"8px",
                                            cursor:"pointer",
                                            fontSize:"13px" }}>
                                    View Cart
                                </button>
                                <button
                                    onClick={() =>
                                        onNavigate && onNavigate("checkout")}
                                    style={{ backgroundColor:"#e94560",
                                            color:"white", border:"none",
                                            padding:"8px 16px",
                                            borderRadius:"8px",
                                            cursor:"pointer",
                                            fontSize:"13px",
                                            fontWeight:"700" }}>
                                    Checkout →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Link to product recommender */}
                    <div style={{ marginTop:"16px",
                                 backgroundColor:"#f8f9fa",
                                 border:"1px solid #e5e7eb",
                                 borderRadius:"12px",
                                 padding:"18px 24px",
                                 display:"flex",
                                 justifyContent:"space-between",
                                 alignItems:"center",
                                 flexWrap:"wrap", gap:"12px" }}>
                        <div>
                            <div style={{ fontWeight:"700", color:"#1a1a2e",
                                         fontSize:"15px", marginBottom:"4px" }}>
                                🔍 Want to explore more?
                            </div>
                            <div style={{ color:"#6b7280", fontSize:"13px" }}>
                                Search for specific products or brands
                                in our Product Recommender
                            </div>
                        </div>
                        <button
                            onClick={() =>
                                onNavigate && onNavigate("recommend")}
                            style={{ backgroundColor:"#1a1a2e",
                                    color:"white", padding:"10px 20px",
                                    borderRadius:"10px", border:"none",
                                    cursor:"pointer", fontWeight:"700",
                                    fontSize:"14px" }}>
                            Product Recommender →
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default UserRecommender