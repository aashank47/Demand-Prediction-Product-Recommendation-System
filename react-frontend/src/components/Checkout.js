import { useState }    from "react"
import { useCart }     from "../context/CartContext"
import { useAuth }     from "../context/AuthContext"
import axios           from "axios"

const NODE_API = "http://localhost:4000"
const C = {
    primary:"#e94560", navy:"#1a1a2e",
    light:"#f8f9fa", border:"#e5e7eb", muted:"#6b7280"
}

function Checkout({ onNavigate }) {
    const { cart, clearCart }        = useCart()
    const { user, token }            = useAuth()
    const [step,      setStep]       = useState(1)
    const [loading,   setLoading]    = useState(false)
    const [error,     setError]      = useState(null)
    const [orderId,   setOrderId]    = useState(null)
    const [address,   setAddress]    = useState({
        fullName: user?.name || "",
        phone:    "",
        city:     "",
        address:  ""
    })
    const [payment, setPayment] = useState("esewa")

    const setAddr = (k, v) => setAddress(a => ({ ...a, [k]: v }))

    const handlePlaceOrder = async () => {
        if (!address.fullName || !address.phone ||
            !address.city || !address.address) {
            setError("Please fill in all shipping details")
            return
        }
        setLoading(true)
        setError(null)
        try {
            const res = await axios.post(
                `${NODE_API}/orders`,
                {
                    paymentMethod:   payment,
                    shippingAddress: address,
                    transactionId:   payment !== "cod"
                        ? `TXN-${Date.now()}`
                        : ""
                },
                { headers: { Authorization: `Bearer ${token}` } }
            )
            setOrderId(res.data.orderId)
            setStep(3)
        } catch (err) {
            setError(err.response?.data?.error || "Order failed")
        } finally {
            setLoading(false)
        }
    }

    if (cart.items.length === 0 && step !== 3) {
        return (
            <div style={{ maxWidth:"600px", margin:"0 auto",
                         padding:"60px 16px", textAlign:"center" }}>
                <div style={{ fontSize:"50px", marginBottom:"12px" }}>🛒</div>
                <h2 style={{ color:C.navy }}>Your cart is empty</h2>
                <button onClick={() => onNavigate("marketplace")}
                    style={{ backgroundColor:C.primary, color:"white",
                            padding:"12px 24px", borderRadius:"10px",
                            border:"none", cursor:"pointer",
                            fontWeight:"700", marginTop:"12px" }}>
                    Browse Marketplace
                </button>
            </div>
        )
    }

    // Step 3 — Success
    if (step === 3) {
        return (
            <div style={{ maxWidth:"600px", margin:"0 auto",
                         padding:"60px 16px", textAlign:"center" }}>
                <div style={{ fontSize:"70px", marginBottom:"16px" }}>🎉</div>
                <h2 style={{ fontSize:"28px", fontWeight:"800",
                            color:C.navy, marginBottom:"8px" }}>
                    Order Confirmed!
                </h2>
                <p style={{ color:C.muted, marginBottom:"8px",
                           fontSize:"15px" }}>
                    Thank you for your order. Your products will be
                    delivered within 3-5 business days.
                </p>
                <div style={{ backgroundColor:"#f0fdf4",
                             border:"1px solid #86efac",
                             borderRadius:"12px", padding:"16px",
                             marginBottom:"24px", color:"#166534",
                             fontSize:"14px" }}>
                    <div style={{ fontWeight:"700", marginBottom:"4px" }}>
                        Order ID: {String(orderId)}
                    </div>
                    <div>
                        Payment via <strong>
                            {payment === "esewa" ? "eSewa" :
                             payment === "khalti" ? "Khalti" :
                             "Cash on Delivery"}
                        </strong>
                        {payment !== "cod" ? " — Paid ✓" : " — Pay on delivery"}
                    </div>
                </div>
                <div style={{ display:"flex", gap:"12px",
                             justifyContent:"center" }}>
                    <button onClick={() => onNavigate("orders")}
                        style={{ backgroundColor:C.navy, color:"white",
                                padding:"12px 24px", borderRadius:"10px",
                                border:"none", cursor:"pointer",
                                fontWeight:"700" }}>
                        View My Orders
                    </button>
                    <button onClick={() => onNavigate("marketplace")}
                        style={{ backgroundColor:"transparent",
                                color:C.primary,
                                border:`2px solid ${C.primary}`,
                                padding:"12px 24px", borderRadius:"10px",
                                cursor:"pointer", fontWeight:"700" }}>
                        Continue Shopping
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div style={{ maxWidth:"800px", margin:"0 auto",
                     padding:"32px 16px" }}>
            <h1 style={{ fontSize:"28px", fontWeight:"800",
                        color:C.navy, marginBottom:"24px" }}>
                Checkout
            </h1>

            {/* Steps indicator */}
            <div style={{ display:"flex", alignItems:"center",
                         marginBottom:"28px" }}>
                {["Shipping", "Payment", "Confirm"].map((s, i) => (
                    <div key={i} style={{ display:"flex",
                                         alignItems:"center", flex:1 }}>
                        <div style={{ display:"flex", alignItems:"center",
                                     gap:"8px" }}>
                            <div style={{
                                width:           "32px",
                                height:          "32px",
                                borderRadius:    "50%",
                                backgroundColor: step > i+1
                                    ? "#10b981"
                                    : step === i+1 ? C.primary : C.border,
                                color:           step >= i+1 ? "white" : C.muted,
                                display:         "flex",
                                alignItems:      "center",
                                justifyContent:  "center",
                                fontWeight:      "700",
                                fontSize:        "14px"
                            }}>
                                {step > i+1 ? "✓" : i+1}
                            </div>
                            <span style={{
                                fontSize:   "13px",
                                fontWeight: step === i+1 ? "700" : "400",
                                color:      step === i+1 ? C.navy : C.muted
                            }}>
                                {s}
                            </span>
                        </div>
                        {i < 2 && (
                            <div style={{ flex:1, height:"2px",
                                         backgroundColor: step > i+1
                                             ? "#10b981" : C.border,
                                         margin:"0 12px" }} />
                        )}
                    </div>
                ))}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 340px",
                         gap:"24px" }}>
                {/* Left: form */}
                <div>
                    {/* Step 1: Shipping */}
                    {step === 1 && (
                        <div style={{ backgroundColor:"white",
                                     border:`1px solid ${C.border}`,
                                     borderRadius:"14px", padding:"24px" }}>
                            <h3 style={{ fontSize:"17px", fontWeight:"700",
                                        color:C.navy, marginBottom:"20px" }}>
                                📍 Shipping Address
                            </h3>
                            <div style={{ display:"flex",
                                         flexDirection:"column", gap:"14px" }}>
                                {[
                                    { k:"fullName", label:"Full Name",
                                      placeholder:"Your full name" },
                                    { k:"phone",    label:"Phone Number",
                                      placeholder:"98XXXXXXXX" },
                                    { k:"city",     label:"City",
                                      placeholder:"Kathmandu, Pokhara..." },
                                    { k:"address",  label:"Street Address",
                                      placeholder:"House no, Street, Area" }
                                ].map(f => (
                                    <div key={f.k}>
                                        <label style={labelStyle}>
                                            {f.label}
                                        </label>
                                        <input
                                            value={address[f.k]}
                                            onChange={e =>
                                                setAddr(f.k, e.target.value)}
                                            placeholder={f.placeholder}
                                            style={inputStyle}
                                        />
                                    </div>
                                ))}
                            </div>
                            {error && (
                                <div style={{ color:"#991b1b", fontSize:"13px",
                                             marginTop:"12px" }}>
                                    {error}
                                </div>
                            )}
                            <button onClick={() => {
                                if (!address.fullName || !address.phone ||
                                    !address.city || !address.address) {
                                    setError("Please fill in all fields")
                                    return
                                }
                                setError(null)
                                setStep(2)
                            }} style={{ width:"100%", marginTop:"20px",
                                       padding:"14px", backgroundColor:C.primary,
                                       color:"white", border:"none",
                                       borderRadius:"10px", cursor:"pointer",
                                       fontSize:"15px", fontWeight:"700" }}>
                                Continue to Payment →
                            </button>
                        </div>
                    )}

                    {/* Step 2: Payment */}
                    {step === 2 && (
                        <div style={{ backgroundColor:"white",
                                     border:`1px solid ${C.border}`,
                                     borderRadius:"14px", padding:"24px" }}>
                            <h3 style={{ fontSize:"17px", fontWeight:"700",
                                        color:C.navy, marginBottom:"20px" }}>
                                💳 Payment Method
                            </h3>
                            <div style={{ display:"flex",
                                         flexDirection:"column", gap:"12px" }}>
                                {[
                                    { val:"esewa",
                                      label:"eSewa",
                                      desc:"Pay using your eSewa wallet",
                                      color:"#60bb46",
                                      icon:"💚" },
                                    { val:"khalti",
                                      label:"Khalti",
                                      desc:"Pay using your Khalti wallet",
                                      color:"#5C2D91",
                                      icon:"💜" },
                                    { val:"cod",
                                      label:"Cash on Delivery",
                                      desc:"Pay when your order arrives",
                                      color:"#f59e0b",
                                      icon:"💵" }
                                ].map(pm => (
                                    <div key={pm.val}
                                        onClick={() => setPayment(pm.val)}
                                        style={{
                                            border: `2px solid ${
                                                payment === pm.val
                                                    ? pm.color : C.border}`,
                                            borderRadius: "12px",
                                            padding:      "16px",
                                            cursor:       "pointer",
                                            display:      "flex",
                                            alignItems:   "center",
                                            gap:          "14px",
                                            backgroundColor: payment === pm.val
                                                ? pm.color + "10" : "white"
                                        }}>
                                        <span style={{ fontSize:"28px" }}>
                                            {pm.icon}
                                        </span>
                                        <div style={{ flex:1 }}>
                                            <div style={{
                                                fontWeight: "700",
                                                color:      payment === pm.val
                                                    ? pm.color : C.navy,
                                                fontSize:   "15px"
                                            }}>
                                                {pm.label}
                                            </div>
                                            <div style={{ fontSize:"13px",
                                                         color:C.muted }}>
                                                {pm.desc}
                                            </div>
                                        </div>
                                        <div style={{
                                            width:           "20px",
                                            height:          "20px",
                                            borderRadius:    "50%",
                                            border:          `2px solid ${
                                                payment === pm.val
                                                    ? pm.color : C.border}`,
                                            backgroundColor: payment === pm.val
                                                ? pm.color : "white",
                                            display:         "flex",
                                            alignItems:      "center",
                                            justifyContent:  "center"
                                        }}>
                                            {payment === pm.val && (
                                                <div style={{
                                                    width:           "8px",
                                                    height:          "8px",
                                                    borderRadius:    "50%",
                                                    backgroundColor: "white"
                                                }} />
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Payment note */}
                            {payment !== "cod" && (
                                <div style={{ backgroundColor:"#eff6ff",
                                             border:"1px solid #bfdbfe",
                                             borderRadius:"10px",
                                             padding:"14px", marginTop:"16px",
                                             color:"#1e40af", fontSize:"13px" }}>
                                    💡 This is a demo system.
                                    In production, you would be redirected
                                    to the {payment === "esewa"
                                        ? "eSewa" : "Khalti"} payment
                                    gateway to complete the transaction securely.
                                    Your order will be marked as paid automatically.
                                </div>
                            )}

                            {error && (
                                <div style={{ color:"#991b1b", fontSize:"13px",
                                             marginTop:"12px" }}>
                                    {error}
                                </div>
                            )}
                            <div style={{ display:"flex", gap:"10px",
                                         marginTop:"20px" }}>
                                <button onClick={() => setStep(1)}
                                    style={{ flex:1, padding:"14px",
                                            backgroundColor:"transparent",
                                            color:C.muted,
                                            border:`1px solid ${C.border}`,
                                            borderRadius:"10px",
                                            cursor:"pointer",
                                            fontSize:"14px" }}>
                                    ← Back
                                </button>
                                <button
                                    onClick={handlePlaceOrder}
                                    disabled={loading}
                                    style={{ flex:2, padding:"14px",
                                            backgroundColor: loading
                                                ? "#ccc" : C.primary,
                                            color:"white", border:"none",
                                            borderRadius:"10px",
                                            cursor: loading
                                                ? "not-allowed" : "pointer",
                                            fontSize:"15px",
                                            fontWeight:"700" }}>
                                    {loading
                                        ? "Placing Order..."
                                        : payment === "cod"
                                        ? "Place Order"
                                        : `Pay with ${
                                            payment === "esewa"
                                                ? "eSewa" : "Khalti"}`}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: order summary */}
                <div style={{ backgroundColor:"white",
                             border:`1px solid ${C.border}`,
                             borderRadius:"14px", padding:"20px",
                             alignSelf:"flex-start" }}>
                    <h3 style={{ fontSize:"16px", fontWeight:"700",
                                color:C.navy, marginBottom:"16px" }}>
                        Order Summary
                    </h3>
                    <div style={{ display:"flex",
                                 flexDirection:"column", gap:"10px",
                                 marginBottom:"16px" }}>
                        {cart.items.map((item, i) => (
                            <div key={i} style={{ display:"flex",
                                                 justifyContent:"space-between",
                                                 alignItems:"flex-start",
                                                 gap:"8px" }}>
                                <div style={{ flex:1 }}>
                                    <div style={{ fontSize:"13px",
                                                 fontWeight:"600",
                                                 color:C.navy }}>
                                        {item.brand} {item.model || item.product}
                                    </div>
                                    <div style={{ fontSize:"11px",
                                                 color:C.muted }}>
                                        Qty: {item.quantity}
                                    </div>
                                </div>
                                <div style={{ fontSize:"13px",
                                             fontWeight:"700",
                                             color:C.navy,
                                             whiteSpace:"nowrap" }}>
                                    Rs {(item.price * item.quantity)
                                        .toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div style={{ height:"1px",
                                 backgroundColor:C.border,
                                 margin:"14px 0" }} />
                    <div style={{ display:"flex",
                                 justifyContent:"space-between",
                                 marginBottom:"6px" }}>
                        <span style={{ color:C.muted, fontSize:"13px" }}>
                            Subtotal
                        </span>
                        <span style={{ fontSize:"13px" }}>
                            Rs {cart.total?.toLocaleString()}
                        </span>
                    </div>
                    <div style={{ display:"flex",
                                 justifyContent:"space-between",
                                 marginBottom:"14px" }}>
                        <span style={{ color:C.muted, fontSize:"13px" }}>
                            Shipping
                        </span>
                        <span style={{ color:"#10b981", fontSize:"13px",
                                      fontWeight:"700" }}>
                            Free
                        </span>
                    </div>
                    <div style={{ display:"flex",
                                 justifyContent:"space-between" }}>
                        <span style={{ fontWeight:"800", fontSize:"16px",
                                      color:C.navy }}>
                            Total
                        </span>
                        <span style={{ fontWeight:"800", fontSize:"18px",
                                      color:C.primary }}>
                            Rs {cart.total?.toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

const labelStyle = {
    display:"block", fontSize:"12px", fontWeight:"700",
    color:"#6b7280", textTransform:"uppercase",
    letterSpacing:"1px", marginBottom:"6px"
}
const inputStyle = {
    width:"100%", padding:"11px 14px", borderRadius:"10px",
    border:"2px solid #e5e7eb", fontSize:"14px",
    outline:"none", boxSizing:"border-box"
}

export default Checkout