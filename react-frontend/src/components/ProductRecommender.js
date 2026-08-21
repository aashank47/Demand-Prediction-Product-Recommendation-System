import { useState, useEffect } from "react"
import axios                   from "axios"
import { useCart }             from "../context/CartContext"

const NODE_API = "http://localhost:4000"

const s = {
    container:    { maxWidth:"900px", margin:"0 auto", padding:"32px 16px" },
    title:        { fontSize:"28px", fontWeight:"800", color:"#1a1a2e", marginBottom:"8px" },
    subtitle:     { color:"#6b7280", marginBottom:"24px", lineHeight:"1.6" },
    inputWrapper: { position:"relative", marginBottom:"16px" },
    inputRow:     { display:"flex", gap:"8px" },
    input:        { flex:1, padding:"12px 16px", fontSize:"15px", borderRadius:"8px",
                   border:"2px solid #e5e7eb", outline:"none", boxSizing:"border-box" },
    button:       { padding:"12px 24px", backgroundColor:"#e94560", color:"white",
                   border:"none", borderRadius:"8px", cursor:"pointer",
                   fontSize:"15px", fontWeight:"700", whiteSpace:"nowrap" },
    dropdown:     { position:"absolute", top:"100%", left:0, right:"140px",
                   backgroundColor:"white", border:"1px solid #e5e7eb",
                   borderRadius:"8px", zIndex:10,
                   boxShadow:"0 4px 16px rgba(0,0,0,0.12)",
                   marginTop:"4px", maxHeight:"300px", overflowY:"auto" },
    dropItem:     { padding:"12px 16px", cursor:"pointer",
                   borderBottom:"1px solid #f5f5f5",
                   display:"flex", justifyContent:"space-between",
                   alignItems:"center" },
    dropLeft:     { display:"flex", flexDirection:"column", gap:"2px" },
    dropName:     { fontWeight:"700", color:"#1a1a2e", fontSize:"14px" },
    dropCode:     { fontFamily:"monospace", fontSize:"11px", color:"#aaa" },
    dropRight:    { display:"flex", flexDirection:"column",
                   alignItems:"flex-end", gap:"2px" },
    dropPrice:    { color:"#e94560", fontSize:"13px", fontWeight:"700" },
    dropRam:      { backgroundColor:"#f0f0f0", padding:"1px 6px",
                   borderRadius:"4px", fontSize:"11px", color:"#555" },
    noResults:    { position:"absolute", top:"100%", left:0, right:"140px",
                   backgroundColor:"white", border:"1px solid #e5e7eb",
                   borderRadius:"8px", padding:"12px 16px", color:"#aaa",
                   fontSize:"13px", zIndex:10, marginTop:"4px",
                   boxShadow:"0 4px 16px rgba(0,0,0,0.1)" },
    hintRow:      { display:"flex", gap:"12px", flexWrap:"wrap",
                   marginBottom:"20px", alignItems:"center" },
    hint:         { color:"#e94560", fontWeight:"700", fontSize:"13px" },
    hintText:     { color:"#888", fontSize:"12px", backgroundColor:"#f8f9fa",
                   padding:"4px 10px", borderRadius:"20px" },
    matchedBox:   { display:"flex", alignItems:"center", gap:"10px",
                   backgroundColor:"#f8f9fa", padding:"12px 16px",
                   borderRadius:"8px", marginBottom:"20px", flexWrap:"wrap",
                   borderLeft:"4px solid #e94560" },
    matchedLabel: { color:"#888", fontSize:"13px" },
    matchedName:  { fontWeight:"700", color:"#1a1a2e", fontSize:"15px" },
    matchedPrice: { color:"#e94560", fontSize:"13px" },
    matchedRam:   { backgroundColor:"#e94560", color:"white", fontSize:"11px",
                   padding:"2px 8px", borderRadius:"10px" },
    notFoundBox:  { display:"flex", gap:"12px", alignItems:"flex-start",
                   backgroundColor:"#fffbeb", border:"1px solid #fcd34d",
                   borderRadius:"10px", padding:"14px 16px",
                   marginBottom:"20px" },
    sectionTitle: { fontSize:"20px", fontWeight:"700", color:"#1a1a2e",
                   marginBottom:"4px" },
    algo:         { color:"#888", fontSize:"13px", marginBottom:"16px" },
    grid:         { display:"grid",
                   gridTemplateColumns:"repeat(auto-fill, minmax(220px, 1fr))",
                   gap:"16px" },
    card:         { backgroundColor:"white", borderRadius:"14px", padding:"20px",
                   border:"1px solid #eee", display:"flex",
                   flexDirection:"column", gap:"8px" },
    cardTop:      { display:"flex", justifyContent:"space-between",
                   alignItems:"center" },
    cardBrand:    { fontWeight:"700", color:"#1a1a2e", fontSize:"15px" },
    badge:        { backgroundColor:"#e94560", color:"white", fontSize:"11px",
                   padding:"2px 8px", borderRadius:"12px" },
    cardModel:    { color:"#1a1a2e", fontSize:"14px", fontWeight:"600",
                   margin:0 },
    cardType:     { color:"#888", fontSize:"12px", margin:0 },
    cardPrice:    { fontSize:"20px", fontWeight:"800", color:"#e94560",
                   margin:0 },
    specs:        { display:"flex", gap:"6px", flexWrap:"wrap",
                   fontSize:"11px", color:"#888" },
    soldText:     { color:"#e94560", fontSize:"13px", fontWeight:"700",
                   margin:0 }
}

function ProductRecommender({ onNavigate }) {
    const { addToCart, cart }              = useCart()
    const [searchText,   setSearchText]   = useState("")
    const [suggestions,  setSuggestions]  = useState([])
    const [allProducts,  setAllProducts]  = useState([])
    const [responseData, setResponseData] = useState(null)
    const [loading,      setLoading]      = useState(false)
    const [loadingList,  setLoadingList]  = useState(false)
    const [error,        setError]        = useState(null)
    const [showDrop,     setShowDrop]     = useState(false)
    const [toastMsg,     setToastMsg]     = useState(null)

    useEffect(() => {
        const fetch = async () => {
            setLoadingList(true)
            try {
                const res = await axios.get(`${NODE_API}/products`)
                setAllProducts(res.data.products || [])
            } catch {}
            finally { setLoadingList(false) }
        }
        fetch()
    }, [])

    const showToast = (msg) => {
        setToastMsg(msg)
        setTimeout(() => setToastMsg(null), 3000)
    }

    const inCart = (code) =>
        cart.items.some(i => i.productCode === code)

    const handleAddToCart = async (product) => {
        const code = product.product_code || product.productCode ||
                     `${product.brand}_${product.product}`
        const result = await addToCart({
            productCode: code,
            product:     product.product,
            brand:       product.brand,
            model:       product.model || "",
            price:       product.price,
            ram:         product.ram  || "",
            rom:         product.rom  || "",
            ssd:         product.ssd  || "",
            quantity:    1
        })
        showToast(result.success
            ? `✅ ${product.brand} ${product.model || product.product} added to cart!`
            : `❌ ${result.error}`)
    }

    const handleBuyNow = async (product) => {
        await handleAddToCart(product)
        onNavigate && onNavigate("checkout")
    }

    const handleInput = (value) => {
        setSearchText(value)
        setResponseData(null)
        setError(null)
        if (value.length < 1) {
            setSuggestions([])
            setShowDrop(false)
            return
        }
        const lower    = value.toLowerCase()
        const filtered = allProducts.filter(p => {
            const full  = `${p.brand} ${p.model || ""}`.toLowerCase()
            const brand = (p.brand || "").toLowerCase()
            const model = (p.model || "").toLowerCase()
            const code  = (p.productCode || "").toLowerCase()
            return full.includes(lower) || brand.includes(lower) ||
                   model.includes(lower) || code.includes(lower)
        })
        const seen   = new Set()
        const unique = []
        for (const p of filtered) {
            const key = `${p.brand}_${p.model}`
            if (!seen.has(key)) { seen.add(key); unique.push(p) }
            if (unique.length >= 10) break
        }
        setSuggestions(unique)
        setShowDrop(true)
    }

    const selectSuggestion = (product) => {
        setSearchText(`${product.brand} ${product.model || ""}`.trim())
        setSuggestions([])
        setShowDrop(false)
    }

    const handleRecommend = async () => {
        if (!searchText.trim()) {
            setError("Please enter a product name or brand")
            return
        }
        setLoading(true)
        setError(null)
        setResponseData(null)
        setShowDrop(false)
        try {
            const response = await axios.post(
                `${NODE_API}/ml/recommend/by-name`,
                { product_name: searchText.trim() }
            )
            setResponseData(response.data)
        } catch (err) {
            setError(err.response?.data?.error || "Search failed.")
        } finally {
            setLoading(false)
        }
    }

    // ── Card with cart buttons ────────────────────────────────────────────────
    const ProductCard = ({ p, badge, showSold = false, onFindSimilar }) => {
        const code  = p.product_code || p.productCode ||
                      `${p.brand}_${p.product}`
        const added = inCart(code)

        return (
            <div style={s.card}>
                {/* Icon */}
                <div style={{ backgroundColor:"#f8f9fa", borderRadius:"10px",
                             padding:"16px", textAlign:"center",
                             fontSize:"34px" }}>
                    {p.product === "Laptop" ? "💻" : "📱"}
                </div>

                <div style={s.cardTop}>
                    <span style={s.cardBrand}>{p.brand}</span>
                    {badge && (
                        <span style={{ ...s.badge,
                                      backgroundColor: badge.color || "#e94560" }}>
                            {badge.text}
                        </span>
                    )}
                </div>

                <p style={s.cardModel}>{p.model || p.product}</p>
                <p style={s.cardType}>{p.product}</p>
                <p style={s.cardPrice}>
                    Rs {p.price?.toLocaleString()}
                </p>

                <div style={s.specs}>
                    {p.ram && <span>RAM: {p.ram}</span>}
                    {p.rom && <span>ROM: {p.rom}</span>}
                    {p.ssd && <span>SSD: {p.ssd}</span>}
                </div>

                {showSold && p.total_sold && (
                    <p style={s.soldText}>{p.total_sold} units sold</p>
                )}

                {/* Buttons */}
                <div style={{ display:"flex", gap:"8px", marginTop:"auto",
                             paddingTop:"8px" }}>
                    {p.price ? (
                        <>
                            <button
                                onClick={() => handleAddToCart(p)}
                                style={{ flex:1, padding:"9px 6px",
                                        backgroundColor: added
                                            ? "#10b981" : "#e94560",
                                        color:"white", border:"none",
                                        borderRadius:"8px", cursor:"pointer",
                                        fontSize:"12px", fontWeight:"700" }}>
                                {added ? "✓ In Cart" : "🛒 Add to Cart"}
                            </button>
                            <button
                                onClick={() => handleBuyNow(p)}
                                style={{ flex:1, padding:"9px 6px",
                                        backgroundColor:"transparent",
                                        color:"#1a1a2e",
                                        border:"2px solid #1a1a2e",
                                        borderRadius:"8px", cursor:"pointer",
                                        fontSize:"12px", fontWeight:"700" }}>
                                Buy Now
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => onFindSimilar && onFindSimilar(p)}
                                style={{ flex:1, padding:"9px 6px",
                                        backgroundColor:"#e94560",
                                        color:"white", border:"none",
                                        borderRadius:"8px", cursor:"pointer",
                                        fontSize:"12px", fontWeight:"700" }}>
                                Find Similar
                            </button>
                            <button
                                onClick={() => {
                                    setSearchText(`${p.brand} ${p.model}`)
                                    setSuggestions([])
                                    setShowDrop(false)
                                }}
                                style={{ flex:1, padding:"9px 6px",
                                        backgroundColor:"transparent",
                                        color:"#1a1a2e",
                                        border:"2px solid #1a1a2e",
                                        borderRadius:"8px", cursor:"pointer",
                                        fontSize:"12px", fontWeight:"600" }}>
                                Search
                            </button>
                        </>
                    )}
                </div>
            </div>
        )
    }

    // ── Render results ────────────────────────────────────────────────────────
    const renderResults = () => {
        if (!responseData) return null
        const type = responseData.search_type

        if (type === "brand") {
            return (
                <div>
                    <h3 style={s.sectionTitle}>
                        Top {responseData.brand} Products
                    </h3>
                    <p style={s.algo}>Sorted by total quantity sold</p>
                    <div style={s.grid}>
                        {responseData.results.map((p, i) => (
                            <ProductCard
                                key={i} p={p}
                                badge={{ text:`#${i+1}`, color:"#1a1a2e" }}
                                showSold
                                onFindSimilar={(prod) => {
                                    setSearchText(`${prod.brand} ${prod.model}`)
                                    handleRecommend()
                                }}
                            />
                        ))}
                    </div>
                    {cartBar()}
                </div>
            )
        }

        if (type === "model" && responseData.similar_products) {
            return (
                <div>
                    <div style={s.matchedBox}>
                        <span style={s.matchedLabel}>Similar to:</span>
                        <span style={s.matchedName}>
                            {responseData.matched_product?.brand}{" "}
                            {responseData.matched_product?.model}
                        </span>
                        {responseData.matched_product?.price && (
                            <span style={s.matchedPrice}>
                                Rs {responseData.matched_product
                                    .price?.toLocaleString()}
                            </span>
                        )}
                        {responseData.matched_product?.ram && (
                            <span style={s.matchedRam}>
                                RAM: {responseData.matched_product.ram}
                            </span>
                        )}
                    </div>
                    <h3 style={s.sectionTitle}>Similar Products</h3>
                    <p style={s.algo}>
                        Algorithm: {responseData.algorithm}
                    </p>
                    <div style={s.grid}>
                        {responseData.similar_products.map((p, i) => (
                            <ProductCard
                                key={i} p={p}
                                badge={{
                                    text: `${(p.similarity*100).toFixed(1)}% match`,
                                    color:"#e94560"
                                }}
                            />
                        ))}
                    </div>
                    {cartBar()}
                </div>
            )
        }

        if (type === "not_found") {
            return (
                <div>
                    <div style={s.notFoundBox}>
                        <span style={{ fontSize:"20px" }}>🔍</span>
                        <div>
                            <div style={{ fontWeight:"700", color:"#92400e",
                                         marginBottom:"2px" }}>
                                Product not found
                            </div>
                            <div style={{ color:"#92400e", fontSize:"13px" }}>
                                {responseData.message}
                            </div>
                        </div>
                    </div>
                    <h3 style={s.sectionTitle}>🔥 Top 5 Most Sold Products</h3>
                    <p style={s.algo}>
                        Based on total quantity sold across all categories
                    </p>
                    <div style={s.grid}>
                        {responseData.popular.map((p, i) => (
                            <ProductCard
                                key={i} p={p}
                                badge={{
                                    text:`#${i+1} Popular`,
                                    color:"#e94560"
                                }}
                                showSold
                                onFindSimilar={(prod) => {
                                    setSearchText(`${prod.brand} ${prod.model}`)
                                }}
                            />
                        ))}
                    </div>
                </div>
            )
        }

        return null
    }

    const cartBar = () => cart.count > 0 ? (
        <div style={{ marginTop:"20px", backgroundColor:"#1a1a2e",
                     borderRadius:"12px", padding:"16px 20px",
                     display:"flex", justifyContent:"space-between",
                     alignItems:"center", flexWrap:"wrap", gap:"12px" }}>
            <div style={{ color:"white", fontSize:"14px" }}>
                🛒 <strong>{cart.count}</strong> item
                {cart.count!==1?"s":""} in cart ·{" "}
                <strong>Rs {cart.total?.toLocaleString()}</strong>
            </div>
            <div style={{ display:"flex", gap:"10px" }}>
                <button onClick={() => onNavigate && onNavigate("cart")}
                    style={{ backgroundColor:"transparent", color:"white",
                            border:"1px solid rgba(255,255,255,0.3)",
                            padding:"8px 16px", borderRadius:"8px",
                            cursor:"pointer", fontSize:"13px" }}>
                    View Cart
                </button>
                <button onClick={() => onNavigate && onNavigate("checkout")}
                    style={{ backgroundColor:"#e94560", color:"white",
                            border:"none", padding:"8px 16px",
                            borderRadius:"8px", cursor:"pointer",
                            fontSize:"13px", fontWeight:"700" }}>
                    Checkout →
                </button>
            </div>
        </div>
    ) : null

    return (
        <div style={s.container}>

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
                             zIndex:999, boxShadow:"0 4px 20px rgba(0,0,0,0.15)" }}>
                    {toastMsg}
                </div>
            )}

            {/* Header */}
            <div style={{ display:"flex", alignItems:"center",
                         gap:"14px", marginBottom:"8px" }}>
                <div style={{ width:"50px", height:"50px",
                             backgroundColor:"#e94560", borderRadius:"14px",
                             display:"flex", alignItems:"center",
                             justifyContent:"center", fontSize:"26px" }}>
                    🔍
                </div>
                <div>
                    <h2 style={s.title}>Product Recommender</h2>
                    <p style={{ ...s.subtitle, marginBottom:0 }}>
                        Search by brand or model · AI-powered recommendations
                    </p>
                </div>
            </div>

            {/* Info banner */}
            <div style={{ backgroundColor:"#eff6ff", border:"1px solid #bfdbfe",
                         borderRadius:"12px", padding:"14px 18px",
                         display:"flex", gap:"12px", marginBottom:"24px",
                         marginTop:"16px" }}>
                <span style={{ fontSize:"20px" }}>💡</span>
                <div style={{ color:"#1e40af", fontSize:"13px",
                             lineHeight:"1.6" }}>
                    <strong>How to use:</strong> Type a brand name like{" "}
                    <strong>"Apple"</strong> to see top Apple products,
                    or type a specific model like{" "}
                    <strong>"Samsung Galaxy S24"</strong> to find similar
                    products using Content-Based Filtering.
                    You can add any product directly to your cart!
                </div>
            </div>

            {/* Search input */}
            <div style={s.inputWrapper}>
                <div style={s.inputRow}>
                    <div style={{ flex:1, position:"relative" }}>
                        <input
                            type="text"
                            value={searchText}
                            onChange={e => handleInput(e.target.value)}
                            onFocus={() =>
                                searchText && setShowDrop(true)}
                            onBlur={() =>
                                setTimeout(() => setShowDrop(false), 200)}
                            placeholder='e.g. "Apple", "Samsung Galaxy S24", "Dell Inspiron"'
                            style={s.input}
                            onKeyDown={e => {
                                if (e.key === "Enter") handleRecommend()
                                if (e.key === "Escape") setShowDrop(false)
                            }}
                        />
                        {loadingList && (
                            <span style={{ position:"absolute", right:"12px",
                                          top:"50%", transform:"translateY(-50%)",
                                          color:"#e94560", fontSize:"18px" }}>
                                ⟳
                            </span>
                        )}
                    </div>
                    <button
                        onClick={handleRecommend}
                        disabled={loading || loadingList}
                        style={{ ...s.button,
                                opacity: loading || loadingList ? 0.6 : 1 }}>
                        {loading ? "Searching..." : "Search"}
                    </button>
                </div>

                {loadingList && (
                    <p style={{ color:"#888", fontSize:"12px",
                               marginTop:"4px" }}>
                        Loading product database...
                    </p>
                )}

                {/* Dropdown */}
                {showDrop && !loadingList && suggestions.length > 0 && (
                    <div style={s.dropdown}>
                        {suggestions.map((p, i) => (
                            <div key={i} style={s.dropItem}
                                onMouseDown={() => selectSuggestion(p)}>
                                <div style={s.dropLeft}>
                                    <span style={s.dropName}>
                                        {p.brand} {p.model || ""}
                                    </span>
                                    <span style={s.dropCode}>
                                        {p.productCode}
                                    </span>
                                </div>
                                <div style={s.dropRight}>
                                    <span style={s.dropPrice}>
                                        Rs {p.price?.toLocaleString()}
                                    </span>
                                    {p.ram && (
                                        <span style={s.dropRam}>{p.ram}</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showDrop && !loadingList &&
                 searchText.length > 1 &&
                 suggestions.length === 0 && (
                    <div style={s.noResults}>
                        No products matching "{searchText}" —
                        press Search to see popular products
                    </div>
                )}
            </div>

            {/* Hint pills */}
            <div style={s.hintRow}>
                <span style={s.hint}>💡 Tips:</span>
                <span style={s.hintText}>
                    Type a brand → top brand products
                </span>
                <span style={s.hintText}>
                    Type brand + model → find similar
                </span>
                <span style={s.hintText}>
                    Unknown product → most popular
                </span>
            </div>

            {error && (
                <p style={{ color:"#e94560", marginBottom:"16px",
                           fontSize:"14px" }}>
                    {error}
                </p>
            )}

            {renderResults()}
        </div>
    )
}

export default ProductRecommender