import { useState, useEffect } from "react"
import { useAuth }             from "../context/AuthContext"
import axios                   from "axios"

const NODE_API = "http://localhost:4000"
const C = {
    primary:"#e94560", navy:"#1a1a2e",
    light:"#f8f9fa", border:"#e5e7eb", muted:"#6b7280"
}

function OrderHistory({ onNavigate }) {
    const { token }                  = useAuth()
    const [orders,   setOrders]      = useState([])
    const [loading,  setLoading]     = useState(true)
    const [expanded, setExpanded]    = useState(null)

    useEffect(() => {
        axios.get(`${NODE_API}/orders/my`, {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setOrders(res.data.orders))
        .catch(() => {})
        .finally(() => setLoading(false))
    }, [token])

    const statusColors = {
        processing: { bg:"#eff6ff", text:"#1e40af", label:"Processing"  },
        confirmed:  { bg:"#f0fdf4", text:"#166534", label:"Confirmed"   },
        shipped:    { bg:"#fffbeb", text:"#92400e", label:"Shipped"      },
        delivered:  { bg:"#f0fdf4", text:"#166534", label:"Delivered"   },
        cancelled:  { bg:"#fef2f2", text:"#991b1b", label:"Cancelled"   }
    }

    const payColors = {
        paid:    { bg:"#f0fdf4", text:"#166534" },
        pending: { bg:"#fffbeb", text:"#92400e" },
        failed:  { bg:"#fef2f2", text:"#991b1b" }
    }

    const pmLabel = {
        esewa:  "eSewa 💚",
        khalti: "Khalti 💜",
        cod:    "Cash on Delivery 💵"
    }

    if (loading) return (
        <div style={{ textAlign:"center", padding:"60px", color:C.muted }}>
            <div style={{ fontSize:"40px", marginBottom:"12px" }}>⏳</div>
            Loading your orders...
        </div>
    )

    if (orders.length === 0) return (
        <div style={{ maxWidth:"600px", margin:"0 auto",
                     padding:"60px 16px", textAlign:"center" }}>
            <div style={{ fontSize:"60px", marginBottom:"16px" }}>📦</div>
            <h2 style={{ color:C.navy, marginBottom:"8px" }}>
                No orders yet
            </h2>
            <p style={{ color:C.muted, marginBottom:"24px" }}>
                Start shopping to see your orders here.
            </p>
            <button onClick={() => onNavigate("marketplace")}
                style={{ backgroundColor:C.primary, color:"white",
                        padding:"14px 28px", borderRadius:"12px",
                        border:"none", cursor:"pointer",
                        fontWeight:"700", fontSize:"15px" }}>
                Browse Marketplace →
            </button>
        </div>
    )

    return (
        <div style={{ maxWidth:"800px", margin:"0 auto",
                     padding:"32px 16px" }}>
            <h1 style={{ fontSize:"28px", fontWeight:"800",
                        color:C.navy, marginBottom:"6px" }}>
                📦 My Orders
            </h1>
            <p style={{ color:C.muted, marginBottom:"24px" }}>
                {orders.length} order{orders.length!==1?"s":""} total
            </p>

            <div style={{ display:"flex", flexDirection:"column",
                         gap:"14px" }}>
                {orders.map((order, i) => {
                    const sc = statusColors[order.orderStatus] ||
                               statusColors.processing
                    const pc = payColors[order.paymentStatus] ||
                               payColors.pending
                    const isOpen = expanded === order._id

                    return (
                        <div key={i} style={{ backgroundColor:"white",
                                             border:`1px solid ${C.border}`,
                                             borderRadius:"14px",
                                             overflow:"hidden" }}>
                            {/* Header */}
                            <div
                                onClick={() => setExpanded(
                                    isOpen ? null : order._id
                                )}
                                style={{ padding:"18px 20px",
                                        cursor:"pointer",
                                        display:"flex",
                                        justifyContent:"space-between",
                                        alignItems:"center",
                                        flexWrap:"wrap", gap:"10px" }}>
                                <div>
                                    <div style={{ fontSize:"13px",
                                                 color:C.muted,
                                                 marginBottom:"2px" }}>
                                        Order ID
                                    </div>
                                    <div style={{ fontWeight:"700",
                                                 color:C.navy,
                                                 fontFamily:"monospace",
                                                 fontSize:"13px" }}>
                                        #{String(order._id).slice(-8).toUpperCase()}
                                    </div>
                                </div>
                                <div style={{ textAlign:"center" }}>
                                    <div style={{ fontSize:"13px",
                                                 color:C.muted,
                                                 marginBottom:"2px" }}>
                                        Date
                                    </div>
                                    <div style={{ fontWeight:"600",
                                                 fontSize:"13px" }}>
                                        {new Date(order.createdAt)
                                            .toLocaleDateString("en-NP")}
                                    </div>
                                </div>
                                <div>
                                    <span style={{ backgroundColor:sc.bg,
                                                  color:sc.text,
                                                  padding:"4px 12px",
                                                  borderRadius:"20px",
                                                  fontSize:"12px",
                                                  fontWeight:"700" }}>
                                        {sc.label}
                                    </span>
                                </div>
                                <div>
                                    <span style={{ backgroundColor:pc.bg,
                                                  color:pc.text,
                                                  padding:"4px 12px",
                                                  borderRadius:"20px",
                                                  fontSize:"12px",
                                                  fontWeight:"700" }}>
                                        {order.paymentStatus}
                                    </span>
                                </div>
                                <div style={{ fontWeight:"800",
                                             fontSize:"16px",
                                             color:C.primary }}>
                                    Rs {order.totalAmount?.toLocaleString()}
                                </div>
                                <div style={{ color:C.muted,
                                             fontSize:"16px" }}>
                                    {isOpen ? "▲" : "▼"}
                                </div>
                            </div>

                            {/* Expanded details */}
                            {isOpen && (
                                <div style={{ borderTop:`1px solid ${C.border}`,
                                             padding:"20px" }}>
                                    {/* Items */}
                                    <div style={{ marginBottom:"16px" }}>
                                        <div style={{ fontSize:"13px",
                                                     fontWeight:"700",
                                                     color:C.muted,
                                                     textTransform:"uppercase",
                                                     marginBottom:"10px" }}>
                                            Items Ordered
                                        </div>
                                        {order.items.map((item, j) => (
                                            <div key={j}
                                                style={{ display:"flex",
                                                        justifyContent:"space-between",
                                                        alignItems:"center",
                                                        padding:"10px 0",
                                                        borderBottom:`1px solid ${C.border}` }}>
                                                <div style={{ display:"flex",
                                                             alignItems:"center",
                                                             gap:"10px" }}>
                                                    <span style={{ fontSize:"22px" }}>
                                                        {item.product==="Laptop"
                                                            ? "💻" : "📱"}
                                                    </span>
                                                    <div>
                                                        <div style={{ fontWeight:"600",
                                                                     color:C.navy,
                                                                     fontSize:"14px" }}>
                                                            {item.brand} {item.model}
                                                        </div>
                                                        <div style={{ color:C.muted,
                                                                     fontSize:"12px" }}>
                                                            Qty: {item.quantity}
                                                            {item.ram
                                                                ? ` · ${item.ram} RAM`
                                                                : ""}
                                                        </div>
                                                    </div>
                                                </div>
                                                <div style={{ fontWeight:"700",
                                                             color:C.navy }}>
                                                    Rs {item.subtotal?.toLocaleString()}
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Details grid */}
                                    <div style={{ display:"grid",
                                                 gridTemplateColumns:"1fr 1fr",
                                                 gap:"14px" }}>
                                        <div style={{ backgroundColor:C.light,
                                                     borderRadius:"10px",
                                                     padding:"14px" }}>
                                            <div style={{ fontSize:"12px",
                                                         color:C.muted,
                                                         marginBottom:"6px",
                                                         fontWeight:"700" }}>
                                                Shipping Address
                                            </div>
                                            <div style={{ fontSize:"13px",
                                                         color:C.navy }}>
                                                {order.shippingAddress?.fullName}
                                                <br/>
                                                {order.shippingAddress?.phone}
                                                <br/>
                                                {order.shippingAddress?.address}
                                                <br/>
                                                {order.shippingAddress?.city}
                                            </div>
                                        </div>
                                        <div style={{ backgroundColor:C.light,
                                                     borderRadius:"10px",
                                                     padding:"14px" }}>
                                            <div style={{ fontSize:"12px",
                                                         color:C.muted,
                                                         marginBottom:"6px",
                                                         fontWeight:"700" }}>
                                                Payment Info
                                            </div>
                                            <div style={{ fontSize:"13px",
                                                         color:C.navy }}>
                                                {pmLabel[order.paymentMethod]}
                                                <br/>
                                                Status: {order.paymentStatus}
                                                {order.transactionId && (
                                                    <>
                                                        <br/>
                                                        Txn: {order.transactionId}
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

export default OrderHistory