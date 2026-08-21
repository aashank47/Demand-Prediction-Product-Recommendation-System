import { createContext, useContext,
         useState, useEffect }    from "react"
import { useAuth }                from "./AuthContext"
import axios                      from "axios"

const CartContext = createContext()
const NODE_API    = "http://localhost:4000"

export function CartProvider({ children }) {
    const { token, user }       = useAuth()
    const [cart,    setCart]    = useState({ items: [], total: 0, count: 0 })
    const [loading, setLoading] = useState(false)

    const getHeaders = () => ({
    headers: { Authorization: `Bearer ${token}` }
    })
    useEffect(() => {
        if (user && token) fetchCart()
        else setCart({ items: [], total: 0, count: 0 })
    }, [user, token])

    const fetchCart = async () => {
        try {
            const res = await axios.get(`${NODE_API}/cart`, getHeaders())
            setCart(res.data)
        } catch {}
    }

    const addToCart = async (product) => {
        setLoading(true)
        try {
            const res = await axios.post(
                `${NODE_API}/cart/add`, product, getHeaders()
            )
            setCart(res.data)
            return { success: true }
        } catch (err) {
            return { success: false,
                     error: err.response?.data?.error || "Failed" }
        } finally {
            setLoading(false)
        }
    }

    const updateQuantity = async (productCode, quantity) => {
        try {
            const res = await axios.put(
                `${NODE_API}/cart/update`,
                { productCode, quantity },
                getHeaders()
            )
            setCart(res.data)
        } catch {}
    }

    const removeItem = async (productCode) => {
        try {
            const res = await axios.delete(
                `${NODE_API}/cart/remove/${productCode}`,
                getHeaders()
            )
            setCart(res.data)
        } catch {}
    }

    const clearCart = async () => {
        try {
            const res = await axios.delete(
                `${NODE_API}/cart/clear`, getHeaders()
            )
            setCart(res.data)
        } catch {}
    }

    return (
        <CartContext.Provider value={{
            cart, loading, fetchCart,
            addToCart, updateQuantity,
            removeItem, clearCart
        }}>
            {children}
        </CartContext.Provider>
    )
}

export const useCart = () => useContext(CartContext)