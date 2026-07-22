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
        </div>
    )
}

export default AdminPanel