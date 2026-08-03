import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"

function Navbar({ activePage, setActivePage, onToggleSidebar, user }) {
    const { cart } = useCart()

    const links = [
        { id: "home",        label: "Home",                adminOnly: false },
        { id: "marketplace", label: "Marketplace",         adminOnly: false },
        { id: "demand",      label: "Demand Predictor",    adminOnly: false },
        { id: "recommend",   label: "Product Recommender", adminOnly: false },
        { id: "user",        label: "User Recommender",    adminOnly: false },
        { id: "model",       label: "Model Info",          adminOnly: false },
        { id: "orders",      label: "My Orders",           adminOnly: false },
        { id: "admin",       label: "🔧 Admin Panel",      adminOnly: true  },
    ]

    return (
        <nav style={styles.nav}>
            <button onClick={onToggleSidebar} style={styles.toggleBtn}>
                ☰
            </button>
            <div style={styles.brand} onClick={() => setActivePage("home")}>
                DPPRS
            </div>
            <div style={styles.links}>
                {links
                    .filter(l => !l.adminOnly || user?.role === "admin")
                    .map(link => (
                        <button key={link.id}
                            onClick={() => setActivePage(link.id)}
                            style={{
                                ...styles.link,
                                ...(activePage === link.id
                                    ? styles.active : {}),
                                ...(link.id === "admin"
                                    ? styles.adminLink : {})
                            }}>
                            {link.label}
                        </button>
                    ))
                }
                {/* Cart button */}
                <button
                    onClick={() => setActivePage("cart")}
                    style={{
                        ...styles.link,
                        ...(activePage === "cart" ? styles.active : {}),
                        position: "relative"
                    }}>
                    🛒 Cart
                    {cart.count > 0 && (
                        <span style={{
                            position:        "absolute",
                            top:             "-6px",
                            right:           "-6px",
                            backgroundColor: "#e94560",
                            color:           "white",
                            borderRadius:    "50%",
                            width:           "18px",
                            height:          "18px",
                            fontSize:        "11px",
                            display:         "flex",
                            alignItems:      "center",
                            justifyContent:  "center",
                            fontWeight:      "700"
                        }}>
                            {cart.count}
                        </span>
                    )}
                </button>
            </div>
        </nav>
    )
}

const styles = {
    nav: {
        display: "flex", alignItems: "center", gap: "8px",
        backgroundColor: "#1a1a2e", padding: "14px 24px",
        color: "white", boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
        position: "sticky", top: 0, zIndex: 100,
        flexWrap: "wrap"
    },
    toggleBtn: {
        background: "transparent", border: "1px solid #444",
        color: "white", fontSize: "20px", width: "40px",
        height: "40px", borderRadius: "6px", cursor: "pointer",
        flexShrink: 0
    },
    brand: {
        fontSize: "18px", fontWeight: "bold",
        color: "#e94560", cursor: "pointer", marginRight: "8px"
    },
    links: { display: "flex", gap: "6px", flexWrap: "wrap" },
    link: {
        background: "transparent", border: "1px solid #444",
        color: "#ccc", padding: "7px 12px", borderRadius: "6px",
        cursor: "pointer", fontSize: "13px", position: "relative"
    },
    active:    { backgroundColor: "#e94560", borderColor: "#e94560", color: "white" },
    adminLink: { borderColor: "#FFD43B", color: "#FFD43B" }
}

export default Navbar