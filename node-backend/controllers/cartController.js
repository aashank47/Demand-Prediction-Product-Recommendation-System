const Cart = require("../models/Cart")

// GET /cart — get user's cart
const getCart = async (req, res) => {
    try {
        let cart = await Cart.findOne({ userId: req.user.id })
        if (!cart) {
            cart = await Cart.create({ userId: req.user.id, items: [] })
        }
        const total = cart.items.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        )
        res.json({ items: cart.items, total: round(total), count: cart.items.length })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// POST /cart/add — add item to cart
const addToCart = async (req, res) => {
    try {
        const { productCode, product, brand, model,
                price, ram, rom, ssd, quantity = 1 } = req.body

        if (!productCode || !price) {
            return res.status(400).json({ error: "productCode and price required" })
        }

        let cart = await Cart.findOne({ userId: req.user.id })
        if (!cart) {
            cart = await Cart.create({ userId: req.user.id, items: [] })
        }

        const existing = cart.items.find(i => i.productCode === productCode)
        if (existing) {
            existing.quantity += quantity
        } else {
            cart.items.push({
                productCode, product, brand, model,
                price: Number(price), quantity,
                ram: ram || "", rom: rom || "", ssd: ssd || ""
            })
        }

        await cart.save()
        const total = cart.items.reduce(
            (sum, item) => sum + item.price * item.quantity, 0
        )
        res.json({ message: "Added to cart",
                   items: cart.items,
                   total: round(total),
                   count: cart.items.length })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// PUT /cart/update — update quantity
const updateCart = async (req, res) => {
    try {
        const { productCode, quantity } = req.body
        const cart = await Cart.findOne({ userId: req.user.id })
        if (!cart) return res.status(404).json({ error: "Cart not found" })

        const item = cart.items.find(i => i.productCode === productCode)
        if (!item) return res.status(404).json({ error: "Item not in cart" })

        if (quantity <= 0) {
            cart.items = cart.items.filter(i => i.productCode !== productCode)
        } else {
            item.quantity = quantity
        }

        await cart.save()
        const total = cart.items.reduce(
            (sum, i) => sum + i.price * i.quantity, 0
        )
        res.json({ message: "Cart updated",
                   items: cart.items,
                   total: round(total),
                   count: cart.items.length })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// DELETE /cart/remove/:productCode
const removeFromCart = async (req, res) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.id })
        if (!cart) return res.status(404).json({ error: "Cart not found" })

        cart.items = cart.items.filter(
            i => i.productCode !== req.params.productCode
        )
        await cart.save()
        const total = cart.items.reduce(
            (sum, i) => sum + i.price * i.quantity, 0
        )
        res.json({ message: "Item removed",
                   items: cart.items,
                   total: round(total),
                   count: cart.items.length })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// DELETE /cart/clear
const clearCart = async (req, res) => {
    try {
        await Cart.findOneAndUpdate(
            { userId: req.user.id },
            { items: [] }
        )
        res.json({ message: "Cart cleared", items: [], total: 0, count: 0 })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

const round = n => Math.round(n * 100) / 100

module.exports = { getCart, addToCart, updateCart,
                   removeFromCart, clearCart }