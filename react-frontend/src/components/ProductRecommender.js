import { useState, useEffect } from "react"
import axios                   from "axios"

const NODE_API = "http://localhost:4000"

function ProductRecommender() {
    const [searchText,  setSearchText]  = useState("")
    const [suggestions, setSuggestions] = useState([])
    const [allProducts, setAllProducts] = useState([])
    const [results,     setResults]     = useState(null)
    const [loading,     setLoading]     = useState(false)
    const [loadingList, setLoadingList] = useState(false)
    const [error,       setError]       = useState(null)
    const [showDrop,    setShowDrop]    = useState(false)
    const [responseData, setResponseData] = useState(null)

    // Load all products on mount for autocomplete
    useEffect(() => {
        const fetchProducts = async () => {
            setLoadingList(true)
            try {
                const res = await axios.get(`${NODE_API}/products`)
                setAllProducts(res.data.products || [])
            } catch {
                console.log("Could not load products")
            } finally {
                setLoadingList(false)
            }
        }
        fetchProducts()
    }, [])

    const handleInput = (value) => {
        setSearchText(value)
        setResults(null)
        setError(null)
        setResponseData(null)

        if (value.length < 1) {
            setSuggestions([])
            setShowDrop(false)
            return
        }

        const lower    = value.toLowerCase()
        const filtered = allProducts.filter(p => {
            const fullName = `${p.brand} ${p.model || ""}`.toLowerCase()
            const brand    = (p.brand || "").toLowerCase()
            const model    = (p.model || "").toLowerCase()
            const code     = (p.productCode || "").toLowerCase()
            return (
                fullName.includes(lower) ||
                brand.includes(lower)    ||
                model.includes(lower)    ||
                code.includes(lower)
            )
        })

        // Deduplicate by brand+model
        const seen   = new Set()
        const unique = []
        for (const p of filtered) {
            const key = `${p.brand}_${p.model}`
            if (!seen.has(key)) {
                seen.add(key)
                unique.push(p)
            }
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
        setResults(null)
        setResponseData(null)
        setShowDrop(false)

        try {
            const response = await axios.post(
                `${NODE_API}/ml/recommend/by-name`,
                { product_name: searchText.trim() }
            )
            setResponseData(response.data)
        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Search failed. Please try again."
            )
        } finally {
            setLoading(false)
        }
    }

    const renderResults = () => {
        if (!responseData) return null

        const type = responseData.search_type

        // ── Brand search results 
        if (type === "brand") {
            return (
                <div>
                    <h3 style={s.sectionTitle}>
                        Top {responseData.brand} Products
                    </h3>
                    <p style={s.algo}>
                        Sorted by total quantity sold
                    </p>
                    <div style={s.grid}>
                        {responseData.results.map((p, i) => (
                            <div key={i} style={s.card}>
                                <div style={s.cardTop}>
                                    <span style={s.cardBrand}>
                                        {p.brand}
                                    </span>
                                    <span style={{
                                        ...s.badge,
                                        backgroundColor: "#1a1a2e"
                                    }}>
                                        #{i + 1}
                                    </span>
                                </div>
                                <p style={s.cardModel}>{p.model}</p>
                                <p style={s.cardType}>{p.product}</p>
                                <div style={s.specs}>
                                    {p.ram && <span>RAM: {p.ram}</span>}
                                    {p.rom && <span>ROM: {p.rom}</span>}
                                </div>
                                <p style={s.soldText}>
                                    {p.total_sold} units sold
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )
        }

        // ── Model/similar results 
        if (type === "model" && responseData.similar_products) {
            return (
                <div>
                    {/* Matched product banner */}
                    <div style={s.matchedBox}>
                        <span style={s.matchedLabel}>
                            Similar to:
                        </span>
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
                            <div key={i} style={s.card}>
                                <div style={s.cardTop}>
                                    <span style={s.cardBrand}>
                                        {p.brand}
                                    </span>
                                    <span style={s.badge}>
                                        {(p.similarity * 100).toFixed(1)}%
                                    </span>
                                </div>
                                <p style={s.cardModel}>{p.model}</p>
                                <p style={s.cardType}>{p.product}</p>
                                <p style={s.cardPrice}>
                                    Rs {p.price?.toLocaleString()}
                                </p>
                                <div style={s.specs}>
                                    {p.ram && <span>RAM: {p.ram}</span>}
                                    {p.rom && <span>ROM: {p.rom}</span>}
                                    {p.ssd && <span>SSD: {p.ssd}</span>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )
        }

        // ── Not found — popular fallback ─────────────────────────────────────
        if (type === "not_found") {
            return (
                <div>
                    <div style={s.notFoundBox}>
                        <span style={{ fontSize: "20px" }}>🔍</span>
                        <div>
                            <div style={{ fontWeight: "bold",
                                         color: "#92400e",
                                         marginBottom: "2px" }}>
                                Product not found
                            </div>
                            <div style={{ color: "#92400e",
                                         fontSize: "13px" }}>
                                {responseData.message}
                            </div>
                        </div>
                    </div>

                    <h3 style={s.sectionTitle}>
                        🔥 Top 5 Most Sold Products
                    </h3>
                    <p style={s.algo}>
                        Based on total quantity sold across all categories
                    </p>
                    <div style={s.grid}>
                        {responseData.popular.map((p, i) => (
                            <div key={i} style={s.card}>
                                <div style={s.cardTop}>
                                    <span style={s.cardBrand}>
                                        {p.brand}
                                    </span>
                                    <span style={{
                                        ...s.badge,
                                        backgroundColor: "#e94560"
                                    }}>
                                        #{i + 1} Popular
                                    </span>
                                </div>
                                <p style={s.cardModel}>{p.model}</p>
                                <p style={s.cardType}>{p.product}</p>
                                <div style={s.specs}>
                                    {p.ram && <span>RAM: {p.ram}</span>}
                                </div>
                                <p style={s.soldText}>
                                    {p.total_sold} units sold
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )
        }

        return null
    }

    return (
        <div style={s.container}>
            <h2 style={s.title}>Product Recommender</h2>
            <p style={s.subtitle}>
                Search by brand name (e.g. "Lenovo") to see top products,
                or search by model (e.g. "Lenovo IdeaPad") to find
                similar products using Content-Based Filtering.
            </p>

            {/* Search input */}
            <div style={{ position: "relative", marginBottom: "16px" }}>
                <div style={{ display: "flex", gap: "8px" }}>
                    <div style={{ flex: 1, position: "relative" }}>
                        <input
                            type="text"
                            value={searchText}
                            onChange={e => handleInput(e.target.value)}
                            onFocus={() =>
                                searchText && setShowDrop(true)}
                            onBlur={() =>
                                setTimeout(() => setShowDrop(false), 200)}
                            placeholder='e.g. "Lenovo" or "MacBook Air" or "Galaxy S24"'
                            style={s.input}
                            onKeyDown={e =>
                                e.key === "Enter" && handleRecommend()}
                        />
                        {loadingList && (
                            <span style={s.spinner}>⟳</span>
                        )}
                    </div>
                    <button
                        onClick={handleRecommend}
                        disabled={loading || loadingList}
                        style={s.button}
                    >
                        {loading ? "Searching..." : "Search"}
                    </button>
                </div>

                {/* Loading hint */}
                {loadingList && (
                    <p style={{ color: "#888", fontSize: "12px",
                               marginTop: "4px" }}>
                        Loading product database...
                    </p>
                )}

                {/* Autocomplete dropdown */}
                {showDrop && !loadingList &&
                 suggestions.length > 0 && (
                    <div style={s.dropdown}>
                        {suggestions.map((p, i) => (
                            <div
                                key={i}
                                style={s.dropItem}
                                onMouseDown={() => selectSuggestion(p)}
                            >
                                <div style={s.dropLeft}>
                                    <span style={s.dropName}>
                                        {p.brand}{" "}
                                        {p.model || ""}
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
                                        <span style={s.dropRam}>
                                            {p.ram}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* No match in dropdown */}
                {showDrop && !loadingList &&
                 searchText.length > 1 &&
                 suggestions.length === 0 && (
                    <div style={s.noResults}>
                        No products matching "{searchText}" —
                        press Search to see popular products
                    </div>
                )}
            </div>

            {/* Search type hint */}
            <div style={s.hintRow}>
                <span style={s.hint}> Tips:</span>
                <span style={s.hintText}>
                    Type just a brand to see top brand products
                </span>
                <span style={s.hintText}>
                    Type brand + model to find similar products
                </span>
                <span style={s.hintText}>
                    Unknown product to see most popular
                </span>
            </div>

            {error && (
                <p style={{ color: "#e94560", marginBottom: "16px",
                           fontSize: "14px" }}>
                    {error}
                </p>
            )}

            {/* Results */}
            {renderResults()}
        </div>
    )
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
    container:   { maxWidth: "900px", margin: "0 auto",
                  padding: "32px 16px" },
    title:       { fontSize: "28px", fontWeight: "bold",
                  color: "#1a1a2e", marginBottom: "8px" },
    subtitle:    { color: "#666", marginBottom: "24px",
                  lineHeight: "1.6" },
    input:       { width: "100%", padding: "12px 40px 12px 16px",
                  fontSize: "15px", borderRadius: "8px",
                  border: "1px solid #ddd", outline: "none",
                  boxSizing: "border-box" },
    spinner:     { position: "absolute", right: "12px", top: "50%",
                  transform: "translateY(-50%)",
                  color: "#e94560", fontSize: "18px" },
    button:      { padding: "12px 24px",
                  backgroundColor: "#e94560", color: "white",
                  border: "none", borderRadius: "8px",
                  cursor: "pointer", fontSize: "15px",
                  fontWeight: "bold", whiteSpace: "nowrap" },
    dropdown:    { position: "absolute", top: "100%", left: 0,
                  right: "140px", backgroundColor: "white",
                  border: "1px solid #ddd", borderRadius: "8px",
                  zIndex: 10, boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                  marginTop: "4px", maxHeight: "300px",
                  overflowY: "auto" },
    dropItem:    { padding: "12px 16px", cursor: "pointer",
                  borderBottom: "1px solid #f5f5f5",
                  display: "flex", justifyContent: "space-between",
                  alignItems: "center" },
    dropLeft:    { display: "flex", flexDirection: "column", gap: "2px" },
    dropName:    { fontWeight: "bold", color: "#1a1a2e", fontSize: "14px" },
    dropCode:    { fontFamily: "monospace", fontSize: "11px",
                  color: "#aaa" },
    dropRight:   { display: "flex", flexDirection: "column",
                  alignItems: "flex-end", gap: "2px" },
    dropPrice:   { color: "#e94560", fontSize: "13px",
                  fontWeight: "bold" },
    dropRam:     { backgroundColor: "#f0f0f0", padding: "1px 6px",
                  borderRadius: "4px", fontSize: "11px", color: "#555" },
    noResults:   { position: "absolute", top: "100%", left: 0,
                  right: "140px", backgroundColor: "white",
                  border: "1px solid #ddd", borderRadius: "8px",
                  padding: "12px 16px", color: "#aaa",
                  fontSize: "13px", zIndex: 10, marginTop: "4px",
                  boxShadow: "0 4px 16px rgba(0,0,0,0.1)" },
    hintRow:     { display: "flex", gap: "16px", flexWrap: "wrap",
                  marginBottom: "20px", alignItems: "center" },
    hint:        { color: "#e94560", fontWeight: "bold",
                  fontSize: "13px" },
    hintText:    { color: "#888", fontSize: "12px",
                  backgroundColor: "#f8f9fa", padding: "4px 10px",
                  borderRadius: "20px" },
    matchedBox:  { display: "flex", alignItems: "center", gap: "10px",
                  backgroundColor: "#f8f9fa", padding: "12px 16px",
                  borderRadius: "8px", marginBottom: "20px",
                  flexWrap: "wrap",
                  borderLeft: "4px solid #e94560" },
    matchedLabel:{ color: "#888", fontSize: "13px" },
    matchedName: { fontWeight: "bold", color: "#1a1a2e",
                  fontSize: "15px" },
    matchedPrice:{ color: "#e94560", fontSize: "13px" },
    matchedRam:  { backgroundColor: "#e94560", color: "white",
                  fontSize: "11px", padding: "2px 8px",
                  borderRadius: "10px" },
    notFoundBox: { display: "flex", gap: "12px", alignItems: "flex-start",
                  backgroundColor: "#fffbeb",
                  border: "1px solid #fcd34d", borderRadius: "10px",
                  padding: "14px 16px", marginBottom: "20px" },
    sectionTitle:{ fontSize: "20px", fontWeight: "bold",
                  color: "#1a1a2e", marginBottom: "4px" },
    algo:        { color: "#888", fontSize: "13px",
                  marginBottom: "16px" },
    grid:        { display: "grid",
                  gridTemplateColumns:
                      "repeat(auto-fill, minmax(220px, 1fr))",
                  gap: "16px" },
    card:        { backgroundColor: "#f8f9fa", borderRadius: "12px",
                  padding: "20px", border: "1px solid #eee" },
    cardTop:     { display: "flex", justifyContent: "space-between",
                  alignItems: "center", marginBottom: "8px" },
    cardBrand:   { fontWeight: "bold", color: "#1a1a2e",
                  fontSize: "15px" },
    badge:       { backgroundColor: "#e94560", color: "white",
                  fontSize: "11px", padding: "2px 8px",
                  borderRadius: "12px" },
    cardModel:   { color: "#1a1a2e", fontSize: "14px",
                  fontWeight: "bold", marginBottom: "2px" },
    cardType:    { color: "#888", fontSize: "12px",
                  marginBottom: "8px" },
    cardPrice:   { fontSize: "18px", fontWeight: "bold",
                  color: "#e94560", marginBottom: "8px" },
    specs:       { display: "flex", gap: "6px", flexWrap: "wrap",
                  fontSize: "11px", color: "#888",
                  marginBottom: "4px" },
    soldText:    { color: "#e94560", fontSize: "13px",
                  fontWeight: "bold", marginTop: "8px" }
}

export default ProductRecommender