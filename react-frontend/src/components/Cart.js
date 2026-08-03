import { useCart } from "../context/CartContext"

const C = {
    primary:"#e94560", navy:"#1a1a2e",
    light:"#f8f9fa", border:"#e5e7eb", muted:"#6b7280"
}

function Cart({ onNavigate }) {
    const { cart, updateQuantity, removeItem, clearCart } = useCart()

    if (cart.items.length === 0) {
        return (
            <div style={{ maxWidth:"700px", margin:"0 auto",
                         padding:"32px 16px", textAlign:"center" }}>
                <div style={{ fontSize:"60px", marginBottom:"16px" }}>🛒</div>
                <h2 style={{ fontSize:"24px", fontWeight:"800",
                            color:C.navy, marginBottom:"8px" }}>
                    Your cart is empty
                </h2>
                <p style={{ color:C.muted, marginBottom:"24px" }}>
                    Browse our marketplace and add products to get started.
                </p>
                <button
                    onClick={() => onNavigate("marketplace")}
                    style={{ backgroundColor:C.primary, color:"white",
                            padding:"14px 28px", borderRadius:"12px",
                            border:"none", cursor:"pointer",
                            fontSize:"15px", fontWeight:"700" }}>
                    Browse Marketplace →
                </button>
            </div>
        )
    }

    return (
        <div style={{ maxWidth:"800px", margin:"0 auto",
                     padding:"32px 16px" }}>
            <div style={{ display:"flex", justifyContent:"space-between",
                         alignItems:"center", marginBottom:"24px" }}>
                <h1 style={{ fontSize:"28px", fontWeight:"800",
                            color:C.navy, margin:0 }}>
                    🛒 Shopping Cart
                    <span style={{ fontSize:"16px", fontWeight:"500",
                                  color:C.muted, marginLeft:"10px" }}>
                        ({cart.count} item{cart.count!==1?"s":""})
                    </span>
                </h1>
                <button
                    onClick={clearCart}
                    style={{ backgroundColor:"transparent",
                            color:"#ef4444",
                            border:"1px solid #fca5a5",
                            padding:"8px 16px", borderRadius:"8px",
                            cursor:"pointer", fontSize:"13px" }}>
                    Clear All
                </button>
            </div>

            {/* Items */}
            <div style={{ display:"flex", flexDirection:"column",
                         gap:"12px", marginBottom:"24px" }}>
                {cart.items.map((item, i) => (
                    <div key={i} style={{
                        backgroundColor: "white",
                        border:          `1px solid ${C.border}`,
                        borderRadius:    "14px",
                        padding:         "18px 20px",
                        display:         "flex",
                        gap:             "16px",
                        alignItems:      "center"
                    }}>
                        {/* Icon */}
                        <div style={{
                            width:           "60px",
                            height:          "60px",
                            backgroundColor: C.light,
                            borderRadius:    "10px",
                            display:         "flex",
                            alignItems:      "center",
                            justifyContent:  "center",
                            fontSize:        "28px",
                            flexShrink:      0
                        }}>
                            {item.product === "Laptop" ? "💻" : "📱"}
                        </div>

                        {/* Details */}
                        <div style={{ flex:1 }}>
                            <div style={{ fontWeight:"700",
                                         color:C.navy, fontSize:"15px" }}>
                                {item.brand} {item.model || item.product}
                            </div>
                            <div style={{ color:C.muted, fontSize:"12px",
                                         marginTop:"2px" }}>
                                {item.product}
                                {item.ram ? ` · RAM: ${item.ram}` : ""}
                                {item.rom ? ` · ROM: ${item.rom}` : ""}
                                {item.ssd ? ` · SSD: ${item.ssd}` : ""}
                            </div>
                            <div style={{ color:C.primary, fontWeight:"700",
                                         fontSize:"15px", marginTop:"4px" }}>
                                Rs {item.price?.toLocaleString()}
                            </div>
                        </div>

                        {/* Quantity */}
                        <div style={{ display:"flex", alignItems:"center",
                                     gap:"10px" }}>
                            <button
                                onClick={() => updateQuantity(
                                    item.productCode, item.quantity - 1
                                )}
                                style={{ width:"32px", height:"32px",
                                        backgroundColor:C.light,
                                        border:`1px solid ${C.border}`,
                                        borderRadius:"8px", cursor:"pointer",
                                        fontSize:"16px", fontWeight:"700" }}>
                                −
                            </button>
                            <span style={{ fontWeight:"700", fontSize:"16px",
                                          minWidth:"24px", textAlign:"center" }}>
                                {item.quantity}
                            </span>
                            <button
                                onClick={() => updateQuantity(
                                    item.productCode, item.quantity + 1
                                )}
                                style={{ width:"32px", height:"32px",
                                        backgroundColor:C.light,
                                        border:`1px solid ${C.border}`,
                                        borderRadius:"8px", cursor:"pointer",
                                        fontSize:"16px", fontWeight:"700" }}>
                                +
                            </button>
                        </div>

                        {/* Subtotal */}
                        <div style={{ textAlign:"right", minWidth:"100px" }}>
                            <div style={{ fontWeight:"800", fontSize:"16px",
                                         color:C.navy }}>
                                Rs {(item.price * item.quantity).toLocaleString()}
                            </div>
                            <button
                                onClick={() => removeItem(item.productCode)}
                                style={{ fontSize:"12px", color:"#ef4444",
                                        background:"none", border:"none",
                                        cursor:"pointer", marginTop:"4px" }}>
                                Remove
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Summary */}
            <div style={{ backgroundColor:C.light,
                         border:`1px solid ${C.border}`,
                         borderRadius:"14px", padding:"24px" }}>
                <div style={{ display:"flex", justifyContent:"space-between",
                             marginBottom:"12px" }}>
                    <span style={{ color:C.muted }}>
                        Subtotal ({cart.count} items)
                    </span>
                    <span style={{ fontWeight:"600" }}>
                        Rs {cart.total?.toLocaleString()}
                    </span>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between",
                             marginBottom:"12px" }}>
                    <span style={{ color:C.muted }}>Shipping</span>
                    <span style={{ color:"#10b981", fontWeight:"600" }}>
                        Free
                    </span>
                </div>
                <div style={{ height:"1px", backgroundColor:C.border,
                             margin:"14px 0" }} />
                <div style={{ display:"flex", justifyContent:"space-between",
                             marginBottom:"20px" }}>
                    <span style={{ fontWeight:"800", fontSize:"18px",
                                  color:C.navy }}>Total</span>
                    <span style={{ fontWeight:"800", fontSize:"22px",
                                  color:C.primary }}>
                        Rs {cart.total?.toLocaleString()}
                    </span>
                </div>
                <button
                    onClick={() => onNavigate("checkout")}
                    style={{ width:"100%", padding:"16px",
                            backgroundColor:C.primary, color:"white",
                            border:"none", borderRadius:"12px",
                            cursor:"pointer", fontSize:"16px",
                            fontWeight:"700",
                            boxShadow:"0 4px 14px rgba(233,69,96,0.35)" }}>
                    Proceed to Checkout →
                </button>
                <button
                    onClick={() => onNavigate("marketplace")}
                    style={{ width:"100%", padding:"12px",
                            backgroundColor:"transparent",
                            color:C.muted, border:"none",
                            cursor:"pointer", fontSize:"14px",
                            marginTop:"10px" }}>
                    ← Continue Shopping
                </button>
            </div>
        </div>
    )
}

export default Cart