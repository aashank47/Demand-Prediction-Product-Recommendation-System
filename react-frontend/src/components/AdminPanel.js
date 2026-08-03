import { useState, useEffect } from "react"
import { useAuth }             from "../context/AuthContext"
import axios                   from "axios"

const NODE_API = "http://localhost:4000"

const inputStyle = {
    padding: "10px 14px", borderRadius: "8px",
    border: "1px solid #ddd", fontSize: "14px",
    outline: "none", width: "100%",
    backgroundColor: "white", boxSizing: "border-box"
}

const FormField = ({ label, field, type = "text", options, form, setForm }) => (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <label style={{ fontSize: "12px", fontWeight: "bold",
                       color: "#888", textTransform: "uppercase" }}>
            {label}
        </label>
        {options ? (
            <select
                style={inputStyle}
                value={form[field]}
                onChange={e => setForm({ ...form, [field]: e.target.value })}
            >
                {options.map(o => (
                    <option key={o} value={o}>{o}</option>
                ))}
            </select>
        ) : (
            <input
                style={inputStyle}
                type={type}
                value={form[field]}
                onChange={e => setForm({ ...form, [field]: e.target.value })}
            />
        )}
    </div>
)

function AdminReports({ token }) {
    const [report,  setReport]  = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        axios.get("http://localhost:4000/orders/report", {
            headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setReport(res.data))
        .catch(() => {})
        .finally(() => setLoading(false))
    }, [token])

    if (loading) return (
        <div style={{ padding:"40px", textAlign:"center", color:"#888" }}>
            Loading reports...
        </div>
    )

    if (!report) return (
        <div style={{ padding:"40px", textAlign:"center", color:"#e94560" }}>
            Could not load reports.
        </div>
    )

    return (
        <div>
            {/* Revenue + Orders summary */}
            <div style={{ display:"grid",
                         gridTemplateColumns:"repeat(4,1fr)",
                         gap:"14px", marginBottom:"24px" }}>
                {[
                    { icon:"📦", label:"Total Orders",
                      value: report.totalOrders },
                    { icon:"💰", label:"Total Revenue",
                      value:`Rs ${report.totalRevenue?.toLocaleString()}` },
                    { icon:"✅", label:"Paid Orders",
                      value: report.byPayment?.paid || 0 },
                    { icon:"🚚", label:"Delivered",
                      value: report.byStatus?.delivered || 0 }
                ].map((s,i) => (
                    <div key={i} style={{ backgroundColor:"#f8f9fa",
                                         border:"1px solid #eee",
                                         borderRadius:"12px",
                                         padding:"18px",
                                         textAlign:"center" }}>
                        <div style={{ fontSize:"24px",
                                     marginBottom:"6px" }}>
                            {s.icon}
                        </div>
                        <div style={{ fontSize:"22px", fontWeight:"800",
                                     color:"#e94560" }}>
                            {s.value}
                        </div>
                        <div style={{ fontSize:"11px", color:"#888",
                                     textTransform:"uppercase",
                                     letterSpacing:"0.5px" }}>
                            {s.label}
                        </div>
                    </div>
                ))}
            </div>

            {/* By payment method */}
            <div style={{ display:"grid",
                         gridTemplateColumns:"1fr 1fr",
                         gap:"16px", marginBottom:"24px" }}>
                <div style={{ backgroundColor:"white",
                             border:"1px solid #eee",
                             borderRadius:"12px", padding:"20px" }}>
                    <h4 style={{ color:"#1a1a2e", marginBottom:"14px" }}>
                        💳 Orders by Payment Method
                    </h4>
                    {Object.entries(report.byMethod || {}).map(([k,v]) => (
                        <div key={k} style={{ display:"flex",
                                             justifyContent:"space-between",
                                             padding:"8px 0",
                                             borderBottom:"1px solid #f5f5f5" }}>
                            <span style={{ textTransform:"capitalize",
                                          color:"#555" }}>
                                {k === "esewa"  ? "💚 eSewa"   :
                                 k === "khalti" ? "💜 Khalti"  :
                                 "💵 Cash on Delivery"}
                            </span>
                            <strong>{v} orders</strong>
                        </div>
                    ))}
                </div>
                <div style={{ backgroundColor:"white",
                             border:"1px solid #eee",
                             borderRadius:"12px", padding:"20px" }}>
                    <h4 style={{ color:"#1a1a2e", marginBottom:"14px" }}>
                        📦 Orders by Status
                    </h4>
                    {Object.entries(report.byStatus || {}).map(([k,v]) => (
                        <div key={k} style={{ display:"flex",
                                             justifyContent:"space-between",
                                             padding:"8px 0",
                                             borderBottom:"1px solid #f5f5f5" }}>
                            <span style={{ textTransform:"capitalize",
                                          color:"#555" }}>
                                {k}
                            </span>
                            <strong>{v} orders</strong>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent orders table */}
            <div style={{ backgroundColor:"white",
                         border:"1px solid #eee",
                         borderRadius:"12px", padding:"20px" }}>
                <h4 style={{ color:"#1a1a2e", marginBottom:"14px" }}>
                    🕐 Recent Orders
                </h4>
                <div style={{ overflowX:"auto" }}>
                    <table style={{ width:"100%",
                                   borderCollapse:"collapse",
                                   fontSize:"13px" }}>
                        <thead>
                            <tr>
                                {["Order ID","Customer","Amount",
                                  "Payment","Status","Date"].map(h => (
                                    <th key={h} style={{ backgroundColor:"#1a1a2e",
                                                        color:"white",
                                                        padding:"10px 12px",
                                                        textAlign:"left" }}>
                                        {h}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {(report.recentOrders || []).map((o, i) => (
                                <tr key={i} style={{
                                    backgroundColor: i%2===0 ? "white" : "#f8f9fa"
                                }}>
                                    <td style={{ padding:"10px 12px",
                                                fontFamily:"monospace",
                                                fontSize:"11px",
                                                color:"#888" }}>
                                        #{String(o._id).slice(-8).toUpperCase()}
                                    </td>
                                    <td style={{ padding:"10px 12px" }}>
                                        {o.customerName}
                                    </td>
                                    <td style={{ padding:"10px 12px",
                                                fontWeight:"700",
                                                color:"#e94560" }}>
                                        Rs {o.totalAmount?.toLocaleString()}
                                    </td>
                                    <td style={{ padding:"10px 12px",
                                                textTransform:"capitalize" }}>
                                        {o.paymentMethod}
                                    </td>
                                    <td style={{ padding:"10px 12px" }}>
                                        <span style={{
                                            backgroundColor:
                                                o.orderStatus==="delivered"
                                                    ? "#f0fdf4"
                                                    : o.orderStatus==="cancelled"
                                                    ? "#fef2f2" : "#eff6ff",
                                            color:
                                                o.orderStatus==="delivered"
                                                    ? "#166534"
                                                    : o.orderStatus==="cancelled"
                                                    ? "#991b1b" : "#1e40af",
                                            padding:      "3px 10px",
                                            borderRadius: "20px",
                                            fontSize:     "11px",
                                            fontWeight:   "700"
                                        }}>
                                            {o.orderStatus}
                                        </span>
                                    </td>
                                    <td style={{ padding:"10px 12px",
                                                color:"#888" }}>
                                        {new Date(o.createdAt)
                                            .toLocaleDateString("en-NP")}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

function AdminPanel() {
    const { token, user }               = useAuth()
    const [products,    setProducts]    = useState([])
    const [loading,     setLoading]     = useState(true)
    const [error,       setError]       = useState(null)
    const [view,        setView]        = useState("list")
    const [form,        setForm]        = useState({
        productCode:  "",
        product:      "Laptop",
        brand:        "",
        price:        "",
        ram:          "",
        rom:          "",
        region:       "North",
        quantitySold: ""
    })
    const [msg, setMsg] = useState(null)

    const authHeaders = {
        headers: { Authorization: `Bearer ${token}` }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { loadProducts() }, [])

    const loadProducts = async () => {
        setLoading(true)
        try {
            const res = await axios.get(`${NODE_API}/products`)
            setProducts(res.data.products)
        } catch {
            setError("Failed to load products")
        } finally {
            setLoading(false)
        }
    }

    if (user?.role !== "admin") {
        return (
            <div style={{ textAlign: "center", padding: "80px 20px",
                         color: "#e94560" }}>
                <h2>Access Denied</h2>
                <p>You need admin privileges to view this page.</p>
            </div>
        )
    }

    const handleDelete = async (productCode) => {
        if (!window.confirm(`Delete product ${productCode}?`)) return
        try {
            await axios.delete(
                `${NODE_API}/products/${productCode}`,
                authHeaders
            )
            setMsg("Product deleted successfully")
            loadProducts()
        } catch (err) {
            setMsg("Failed to delete: " +
                (err.response?.data?.error || err.message))
        }
    }

    const handleEdit = (product) => {
        setForm({
            productCode:  product.productCode,
            product:      product.product,
            brand:        product.brand,
            price:        product.price,
            ram:          product.ram,
            rom:          product.rom,
            region:       product.region,
            quantitySold: product.quantitySold
        })
        setView("edit")
    }

    const handleSubmit = async () => {
        try {
            if (view === "add") {
                await axios.post(
                    `${NODE_API}/products/add`,
                    form,
                    authHeaders
                )
                setMsg("Product added successfully")
            } else {
                await axios.put(
                    `${NODE_API}/products/${form.productCode}`,
                    form,
                    authHeaders
                )
                setMsg("Product updated successfully")
            }
            setView("list")
            loadProducts()
        } catch (err) {
            setMsg(err.response?.data?.error || "Operation failed")
        }
    }

    const resetForm = () => {
        setForm({
            productCode: "", product: "Laptop",
            brand: "", price: "", ram: "",
            rom: "", region: "North", quantitySold: ""
        })
        setView("add")
        setMsg(null)
    }

    return (
        <div style={{ maxWidth: "1100px", margin: "0 auto",
                     padding: "32px 16px" }}>

            {/* Header */}
            <div style={{ display: "flex", alignItems: "center",
                         gap: "12px", marginBottom: "8px" }}>
                <h2 style={{ fontSize: "28px", fontWeight: "bold",
                            color: "#1a1a2e", margin: 0 }}>
                    Admin Panel
                </h2>
                <span style={{ backgroundColor: "#e94560", color: "white",
                              fontSize: "11px", padding: "3px 10px",
                              borderRadius: "12px", fontWeight: "bold" }}>
                    ADMIN
                </span>
            </div>
            <p style={{ color: "#666", marginBottom: "24px" }}>
                Manage products — add, edit or delete entries.
            </p>

            {/* Message */}
            {msg && (
                <div style={{ backgroundColor: "#f0fdf4",
                             border: "1px solid #86efac",
                             borderRadius: "8px", padding: "12px 16px",
                             marginBottom: "16px", display: "flex",
                             justifyContent: "space-between",
                             color: "#166534" }}>
                    {msg}
                    <button
                        onClick={() => setMsg(null)}
                        style={{ background: "none", border: "none",
                                cursor: "pointer", color: "#166534",
                                fontSize: "16px" }}>
                        ✕
                    </button>
                </div>
            )}

            {/* Tabs */}
            <div style={{ display: "flex", gap: "8px",
                         marginBottom: "20px" }}>
                <button
                    onClick={() => setView("list")}
                    style={{ padding: "10px 20px", cursor: "pointer",
                            fontSize: "14px", borderRadius: "8px",
                            backgroundColor: view === "list"
                                ? "#e94560" : "transparent",
                            color: view === "list" ? "white" : "#666",
                            border: view === "list"
                                ? "1px solid #e94560" : "1px solid #ddd",
                            fontWeight: view === "list" ? "bold" : "normal" }}
                >
                    All Products ({products.length})
                </button>
                <button
                    onClick={resetForm}
                    style={{ padding: "10px 20px", cursor: "pointer",
                            fontSize: "14px", borderRadius: "8px",
                            backgroundColor: view === "add"
                                ? "#e94560" : "transparent",
                            color: view === "add" ? "white" : "#666",
                            border: view === "add"
                                ? "1px solid #e94560" : "1px solid #ddd",
                            fontWeight: view === "add" ? "bold" : "normal" }}
                >
                    + Add Product
                </button>
                {/* Add "Reports" to tabs */}
                <button onClick={() => setView("reports")}
                    style={{ padding:"10px 20px", cursor:"pointer",
                            fontSize:"14px", borderRadius:"8px",
                            backgroundColor: view==="reports" ? "#e94560" : "transparent",
                            color: view==="reports" ? "white" : "#666",
                            border: `1px solid ${view==="reports" ? "#e94560" : "#ddd"}`,
                            fontWeight: view==="reports" ? "bold" : "normal" }}>
                    📊 Reports
                </button>
            </div>

            {/* Product list */}
            {view === "list" && (
                <div>
                    {loading ? (
                        <p style={{ color: "#888", padding: "20px" }}>
                            Loading products...
                        </p>
                    ) : error ? (
                        <p style={{ color: "#e94560", padding: "20px" }}>
                            {error}
                        </p>
                    ) : (
                        <div style={{ overflowX: "auto",
                                     borderRadius: "12px",
                                     border: "1px solid #eee" }}>
                            <table style={{ width: "100%",
                                          borderCollapse: "collapse",
                                          fontSize: "13px" }}>
                                <thead>
                                    <tr>
                                        {["Code","Product","Brand",
                                          "Price","RAM","ROM",
                                          "Region","Qty","Actions"
                                        ].map(h => (
                                            <th key={h} style={{
                                                backgroundColor: "#1a1a2e",
                                                color: "white",
                                                padding: "12px 10px",
                                                textAlign: "left",
                                                fontWeight: "bold",
                                                whiteSpace: "nowrap"
                                            }}>
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {products.map((p, i) => (
                                        <tr key={i} style={{
                                            backgroundColor:
                                                i % 2 === 0
                                                    ? "#fff" : "#f8f9fa"
                                        }}>
                                            <td style={{
                                                padding: "10px",
                                                fontFamily: "monospace",
                                                fontSize: "12px",
                                                color: "#888",
                                                borderBottom: "1px solid #f0f0f0"
                                            }}>
                                                {p.productCode}
                                            </td>
                                            {[
                                                p.product,
                                                p.brand,
                                                `Rs ${p.price?.toLocaleString()}`,
                                                p.ram,
                                                p.rom,
                                                p.region,
                                                p.quantitySold
                                            ].map((val, j) => (
                                                <td key={j} style={{
                                                    padding: "10px",
                                                    color: "#444",
                                                    borderBottom: "1px solid #f0f0f0"
                                                }}>
                                                    {val}
                                                </td>
                                            ))}
                                            <td style={{
                                                padding: "10px",
                                                borderBottom: "1px solid #f0f0f0",
                                                whiteSpace: "nowrap"
                                            }}>
                                                <button
                                                    onClick={() => handleEdit(p)}
                                                    style={{
                                                        padding: "4px 10px",
                                                        backgroundColor: "#1a1a2e",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "4px",
                                                        cursor: "pointer",
                                                        fontSize: "12px",
                                                        marginRight: "6px"
                                                    }}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(p.productCode)}
                                                    style={{
                                                        padding: "4px 10px",
                                                        backgroundColor: "#e94560",
                                                        color: "white",
                                                        border: "none",
                                                        borderRadius: "4px",
                                                        cursor: "pointer",
                                                        fontSize: "12px"
                                                    }}
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {/* Add / Edit form */}
            {(view === "add" || view === "edit") && (
                <div style={{ backgroundColor: "#f8f9fa",
                             borderRadius: "16px", padding: "28px",
                             border: "1px solid #eee" }}>
                    <h3 style={{ fontSize: "18px", fontWeight: "bold",
                                color: "#1a1a2e", marginBottom: "20px" }}>
                        {view === "add" ? "Add New Product" : "Edit Product"}
                    </h3>
                    <div style={{ display: "grid",
                                 gridTemplateColumns: "1fr 1fr",
                                 gap: "16px", marginBottom: "24px" }}>
                        <FormField
                            label="Product Code"
                            field="productCode"
                            form={form} setForm={setForm}
                        />
                        <FormField
                            label="Product Type"
                            field="product"
                            options={["Laptop", "Mobile Phone"]}
                            form={form} setForm={setForm}
                        />
                        <FormField
                            label="Brand"
                            field="brand"
                            form={form} setForm={setForm}
                        />
                        <FormField
                            label="Price (Rs)"
                            field="price"
                            type="number"
                            form={form} setForm={setForm}
                        />
                        <FormField
                            label="RAM"
                            field="ram"
                            form={form} setForm={setForm}
                        />
                        <FormField
                            label="ROM"
                            field="rom"
                            form={form} setForm={setForm}
                        />
                        <FormField
                            label="Region"
                            field="region"
                            options={["North","South","East","West","Central"]}
                            form={form} setForm={setForm}
                        />
                        <FormField
                            label="Quantity Sold"
                            field="quantitySold"
                            type="number"
                            form={form} setForm={setForm}
                        />
                    </div>
                    <div style={{ display: "flex", gap: "12px",
                                 justifyContent: "flex-end" }}>
                        <button
                            onClick={() => setView("list")}
                            style={{ padding: "10px 24px",
                                    backgroundColor: "transparent",
                                    border: "1px solid #ddd",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    fontSize: "14px" }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            style={{ padding: "10px 24px",
                                    backgroundColor: "#e94560",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "8px",
                                    cursor: "pointer",
                                    fontSize: "14px",
                                    fontWeight: "bold" }}
                        >
                            {view === "add" ? "Add Product" : "Save Changes"}
                        </button>
                    </div>
                </div>
            )}
            {/* Reports view */}
            {view === "reports" && <AdminReports token={token} />}


        </div>
    )
}

export default AdminPanel