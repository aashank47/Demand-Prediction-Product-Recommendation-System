import { useState, useEffect } from "react"
import { useCart }             from "../context/CartContext"
import axios                   from "axios"

const NODE_API = "http://localhost:4000"
const C = {
    primary: "#e94560", navy: "#1a1a2e",
    light: "#f8f9fa", border: "#e5e7eb", muted: "#6b7280"
}

function Marketplace({ onNavigate }) {
    const { addToCart, cart }          = useCart()
    const [products,    setProducts]   = useState([])
    const [filtered,    setFiltered]   = useState([])
    const [loading,     setLoading]    = useState(true)
    const [search,      setSearch]     = useState("")
    const [typeFilter,  setTypeFilter] = useState("all")
    const [sortBy,      setSortBy]     = useState("default")
    const [toastMsg,    setToastMsg]   = useState(null)
    const [priceRange,  setPriceRange] = useState("all")

    useEffect(() => {
        axios.get(`${NODE_API}/products`)
            .then(res => {
                setProducts(res.data.products)
                setFiltered(res.data.products)
            })
            .catch(() => {})
            .finally(() => setLoading(false))
    }, [])

    useEffect(() => {
        let list = [...products]

        if (typeFilter !== "all") {
            list = list.filter(p =>
                typeFilter === "laptop"
                    ? p.product === "Laptop"
                    : p.product === "Mobile Phone"
            )
        }

        if (priceRange !== "all") {
            const ranges = {
                budget:   [0,      20000],
                mid:      [20000,  60000],
                premium:  [60000,  120000],
                flagship: [120000, Infinity]
            }
            const [mn, mx] = ranges[priceRange]
            list = list.filter(p => p.price >= mn && p.price < mx)
        }

        if (search.trim()) {
            const s = search.toLowerCase()
            list = list.filter(p =>
                `${p.brand} ${p.model}`.toLowerCase().includes(s) ||
                p.product.toLowerCase().includes(s)
            )
        }

        if (sortBy === "price_asc")  list.sort((a,b) => a.price - b.price)
        if (sortBy === "price_desc") list.sort((a,b) => b.price - a.price)
        if (sortBy === "brand")
            list.sort((a,b) => a.brand.localeCompare(b.brand))

        setFiltered(list)
    }, [products, typeFilter, priceRange, search, sortBy])

    const handleAddToCart = async (product) => {
        const result = await addToCart({
            productCode: product.productCode,
            product:     product.product,
            brand:       product.brand,
            model:       product.model || "",
            price:       product.price,
            ram:         product.ram   || "",
            rom:         product.rom   || "",
            ssd:         product.ssd   || "",
            quantity:    1
        })
        showToast(result.success
            ? `✅ ${product.brand} ${product.model || product.product} added to cart!`
            : `❌ ${result.error}`)
    }

    const showToast = (msg) => {
        setToastMsg(msg)
        setTimeout(() => setToastMsg(null), 3000)
    }

    const inCart = (code) =>
        cart.items.some(i => i.productCode === code)

    const getPriceCat = (p) => {
        if (p < 20000)  return { label:"Budget",   color:"#10b981" }
        if (p < 60000)  return { label:"Mid-Range", color:"#3b82f6" }
        if (p < 120000) return { label:"Premium",   color:"#f59e0b" }
        return                  { label:"Flagship",  color:"#e94560" }
    }

    return (
        <div style={{ maxWidth:"1100px", margin:"0 auto",
                     padding:"32px 16px" }}>

            {/* Toast */}
            {toastMsg && (
                <div style={{
                    position:        "fixed",
                    top:             "80px",
                    right:           "24px",
                    backgroundColor: toastMsg.startsWith("✅")
                        ? "#f0fdf4" : "#fef2f2",
                    border: `1px solid ${toastMsg.startsWith("✅")
                        ? "#86efac" : "#fca5a5"}`,
                    color: toastMsg.startsWith("✅")
                        ? "#166534" : "#991b1b",
                    padding:      "14px 20px",
                    borderRadius: "12px",
                    fontWeight:   "600",
                    fontSize:     "14px",
                    zIndex:       999,
                    boxShadow:    "0 4px 20px rgba(0,0,0,0.15)"
                }}>
                    {toastMsg}
                </div>
            )}

            {/* Header */}
            <div style={{ marginBottom:"28px" }}>
                <div style={{ display:"flex", alignItems:"center",
                             gap:"14px", marginBottom:"8px" }}>
                    <div style={{ width:"50px", height:"50px",
                                 backgroundColor:C.primary,
                                 borderRadius:"14px", display:"flex",
                                 alignItems:"center",
                                 justifyContent:"center",
                                 fontSize:"26px" }}>
                        🛍️
                    </div>
                    <div>
                        <h1 style={{ fontSize:"28px", fontWeight:"800",
                                    color:C.navy, margin:0 }}>
                            Marketplace
                        </h1>
                        <p style={{ color:C.muted, margin:0, fontSize:"14px" }}>
                            Browse {products.length.toLocaleString()} products ·
                            Laptops & Mobile Phones
                        </p>
                    </div>
                </div>

                {/* Cart summary bar */}
                {cart.count > 0 && (
                    <div style={{
                        backgroundColor: C.navy,
                        borderRadius:    "12px",
                        padding:         "14px 20px",
                        display:         "flex",
                        justifyContent:  "space-between",
                        alignItems:      "center",
                        marginTop:       "16px"
                    }}>
                        <div style={{ color:"white", fontSize:"14px" }}>
                            🛒 <strong>{cart.count}</strong> item{cart.count!==1?"s":""} in
                            cart · <strong>
                                Rs {cart.total?.toLocaleString()}
                            </strong>
                        </div>
                        <div style={{ display:"flex", gap:"10px" }}>
                            <button
                                onClick={() => onNavigate("cart")}
                                style={{ backgroundColor:"transparent",
                                        color:"white", border:"1px solid #ffffff44",
                                        padding:"8px 16px", borderRadius:"8px",
                                        cursor:"pointer", fontSize:"13px" }}>
                                View Cart
                            </button>
                            <button
                                onClick={() => onNavigate("checkout")}
                                style={{ backgroundColor:C.primary,
                                        color:"white", border:"none",
                                        padding:"8px 16px", borderRadius:"8px",
                                        cursor:"pointer", fontSize:"13px",
                                        fontWeight:"700" }}>
                                Checkout →
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Filters */}
            <div style={{ backgroundColor:"white",
                         border:`1px solid ${C.border}`,
                         borderRadius:"14px", padding:"20px",
                         marginBottom:"24px",
                         display:"flex", gap:"16px",
                         flexWrap:"wrap", alignItems:"center" }}>
                {/* Search */}
                <input
                    type="text"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="🔍  Search brand or model..."
                    style={{ flex:1, minWidth:"200px",
                            padding:"10px 16px", borderRadius:"10px",
                            border:`2px solid ${C.border}`,
                            fontSize:"14px", outline:"none" }}
                />

                {/* Type filter */}
                <div style={{ display:"flex", gap:"6px" }}>
                    {[
                        { val:"all",    label:"All" },
                        { val:"laptop", label:"💻 Laptops" },
                        { val:"phone",  label:"📱 Phones" }
                    ].map(f => (
                        <button key={f.val}
                            onClick={() => setTypeFilter(f.val)}
                            style={{ padding:"8px 14px",
                                    backgroundColor: typeFilter===f.val
                                        ? C.navy : "transparent",
                                    color: typeFilter===f.val
                                        ? "white" : C.muted,
                                    border:`1px solid ${typeFilter===f.val
                                        ? C.navy : C.border}`,
                                    borderRadius:"8px", cursor:"pointer",
                                    fontSize:"13px", fontWeight:"600" }}>
                            {f.label}
                        </button>
                    ))}
                </div>

                {/* Price range */}
                <select
                    value={priceRange}
                    onChange={e => setPriceRange(e.target.value)}
                    style={{ padding:"9px 14px", borderRadius:"8px",
                            border:`1px solid ${C.border}`,
                            fontSize:"13px", outline:"none",
                            backgroundColor:"white", cursor:"pointer" }}>
                    <option value="all">All Prices</option>
                    <option value="budget">Budget (under Rs 20k)</option>
                    <option value="mid">Mid-Range (Rs 20k–60k)</option>
                    <option value="premium">Premium (Rs 60k–120k)</option>
                    <option value="flagship">Flagship (Rs 120k+)</option>
                </select>

                {/* Sort */}
                <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value)}
                    style={{ padding:"9px 14px", borderRadius:"8px",
                            border:`1px solid ${C.border}`,
                            fontSize:"13px", outline:"none",
                            backgroundColor:"white", cursor:"pointer" }}>
                    <option value="default">Sort: Default</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="brand">Brand: A–Z</option>
                </select>

                <span style={{ fontSize:"13px", color:C.muted,
                              whiteSpace:"nowrap" }}>
                    {filtered.length.toLocaleString()} results
                </span>
            </div>

            {/* Products grid */}
            {loading ? (
                <div style={{ textAlign:"center", padding:"60px",
                             color:C.muted }}>
                    <div style={{ fontSize:"40px",
                                 marginBottom:"12px" }}>⏳</div>
                    <div style={{ fontSize:"16px" }}>
                        Loading products...
                    </div>
                </div>
            ) : filtered.length === 0 ? (
                <div style={{ textAlign:"center", padding:"60px",
                             color:C.muted }}>
                    <div style={{ fontSize:"40px",
                                 marginBottom:"12px" }}>🔍</div>
                    <div style={{ fontSize:"16px",
                                 fontWeight:"600", color:C.navy }}>
                        No products found
                    </div>
                    <div style={{ fontSize:"13px", marginTop:"6px" }}>
                        Try adjusting your filters or search term
                    </div>
                </div>
            ) : (
                <div style={{ display:"grid",
                             gridTemplateColumns:
                                 "repeat(auto-fill, minmax(240px, 1fr))",
                             gap:"16px" }}>
                    {filtered.slice(0, 60).map((p, i) => {
                        const cat   = getPriceCat(p.price)
                        const added = inCart(p.productCode)
                        return (
                            <div key={i} style={{
                                backgroundColor: "white",
                                border:          `1px solid ${C.border}`,
                                borderRadius:    "14px",
                                padding:         "20px",
                                display:         "flex",
                                flexDirection:   "column",
                                gap:             "10px",
                                boxShadow:       "0 1px 3px rgba(0,0,0,0.05)",
                                transition:      "box-shadow 0.2s"
                            }}>
                                {/* Product icon */}
                                <div style={{
                                    backgroundColor: C.light,
                                    borderRadius:    "10px",
                                    padding:         "20px",
                                    textAlign:       "center",
                                    fontSize:        "40px"
                                }}>
                                    {p.product === "Laptop" ? "💻" : "📱"}
                                </div>

                                {/* Category badge */}
                                <div style={{ display:"flex",
                                             justifyContent:"space-between",
                                             alignItems:"center" }}>
                                    <span style={{
                                        fontSize:        "11px",
                                        backgroundColor: cat.color + "20",
                                        color:           cat.color,
                                        padding:         "3px 10px",
                                        borderRadius:    "20px",
                                        fontWeight:      "700"
                                    }}>
                                        {cat.label}
                                    </span>
                                    <span style={{ fontSize:"11px",
                                                  color:C.muted }}>
                                        {p.product}
                                    </span>
                                </div>

                                {/* Name */}
                                <div>
                                    <div style={{ fontWeight:"800",
                                                 color:C.navy,
                                                 fontSize:"15px" }}>
                                        {p.brand}
                                    </div>
                                    <div style={{ color:C.muted,
                                                 fontSize:"13px",
                                                 marginTop:"2px" }}>
                                        {p.model || p.product}
                                    </div>
                                </div>

                                {/* Specs */}
                                <div style={{ display:"flex", gap:"6px",
                                             flexWrap:"wrap" }}>
                                    {p.ram && (
                                        <span style={specBadge}>
                                            RAM: {p.ram}
                                        </span>
                                    )}
                                    {p.rom && (
                                        <span style={specBadge}>
                                            ROM: {p.rom}
                                        </span>
                                    )}
                                    {p.ssd && (
                                        <span style={specBadge}>
                                            SSD: {p.ssd}
                                        </span>
                                    )}
                                </div>

                                {/* Price */}
                                <div style={{ fontSize:"20px",
                                             fontWeight:"800",
                                             color:C.primary }}>
                                    Rs {p.price?.toLocaleString()}
                                </div>

                                {/* Buttons */}
                                <div style={{ display:"flex",
                                             gap:"8px",
                                             marginTop:"auto" }}>
                                    <button
                                        onClick={() => handleAddToCart(p)}
                                        style={{
                                            flex:            1,
                                            padding:         "10px",
                                            backgroundColor: added
                                                ? "#10b981" : C.primary,
                                            color:           "white",
                                            border:          "none",
                                            borderRadius:    "8px",
                                            cursor:          "pointer",
                                            fontSize:        "13px",
                                            fontWeight:      "700"
                                        }}>
                                        {added ? "✓ In Cart" : "🛒 Add to Cart"}
                                    </button>
                                    <button
                                        onClick={async () => {
                                            await handleAddToCart(p)
                                            onNavigate("checkout")
                                        }}
                                        style={{
                                            flex:            1,
                                            padding:         "10px",
                                            backgroundColor: "transparent",
                                            color:           C.navy,
                                            border:          `2px solid ${C.navy}`,
                                            borderRadius:    "8px",
                                            cursor:          "pointer",
                                            fontSize:        "13px",
                                            fontWeight:      "700"
                                        }}>
                                        Buy Now
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}

            {filtered.length > 60 && (
                <div style={{ textAlign:"center", marginTop:"24px",
                             color:C.muted, fontSize:"13px" }}>
                    Showing 60 of {filtered.length} products.
                    Use filters to narrow results.
                </div>
            )}
        </div>
    )
}

const specBadge = {
    fontSize:"11px", backgroundColor:"#f1f5f9",
    color:"#475569", padding:"3px 8px",
    borderRadius:"6px"
}

export default Marketplace