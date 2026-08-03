const Order = require("../models/Order")
const Cart  = require("../models/Cart")

// POST /orders — place order
const placeOrder = async (req, res) => {
    try {
        const { paymentMethod, shippingAddress, transactionId } = req.body

        if (!paymentMethod || !shippingAddress) {
            return res.status(400).json({
                error: "paymentMethod and shippingAddress required"
            })
        }

        const cart = await Cart.findOne({ userId: req.user.id })
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ error: "Cart is empty" })
        }

        const items = cart.items.map(item => ({
            productCode: item.productCode,
            product:     item.product,
            brand:       item.brand,
            model:       item.model,
            price:       item.price,
            quantity:    item.quantity,
            ram:         item.ram,
            rom:         item.rom,
            ssd:         item.ssd,
            subtotal:    item.price * item.quantity
        }))

        const totalAmount = items.reduce((s, i) => s + i.subtotal, 0)

        const order = await Order.create({
            userId:        req.user.id,
            customerName:  req.user.name,
            customerEmail: req.user.email,
            items,
            totalAmount,
            paymentMethod,
            paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
            orderStatus:   "confirmed",
            transactionId: transactionId || "",
            shippingAddress
        })

        // Clear cart after order
        await Cart.findOneAndUpdate(
            { userId: req.user.id }, { items: [] }
        )

        res.status(201).json({
            message:  "Order placed successfully",
            orderId:  order._id,
            order
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// GET /orders/my — user's own orders
const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
        res.json({ total: orders.length, orders })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// GET /orders/all — admin: all orders
const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .sort({ createdAt: -1 })
        res.json({ total: orders.length, orders })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// GET /orders/report — admin: payment + order report
const getReport = async (req, res) => {
    try {
        const orders = await Order.find()

        const totalRevenue  = orders
            .filter(o => o.paymentStatus === "paid")
            .reduce((s, o) => s + o.totalAmount, 0)

        const byMethod = { esewa: 0, khalti: 0, cod: 0 }
        const byStatus = { processing:0, confirmed:0,
                           shipped:0, delivered:0, cancelled:0 }
        const byPayment = { pending:0, paid:0, failed:0 }

        orders.forEach(o => {
            byMethod[o.paymentMethod]  = (byMethod[o.paymentMethod]  || 0) + 1
            byStatus[o.orderStatus]    = (byStatus[o.orderStatus]    || 0) + 1
            byPayment[o.paymentStatus] = (byPayment[o.paymentStatus] || 0) + 1
        })

        res.json({
            totalOrders:   orders.length,
            totalRevenue:  Math.round(totalRevenue),
            byMethod,
            byStatus,
            byPayment,
            recentOrders:  orders.slice(0, 10)
        })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

// PUT /orders/:id/status — admin: update order status
const updateOrderStatus = async (req, res) => {
    try {
        const { orderStatus, paymentStatus } = req.body
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { ...(orderStatus  && { orderStatus }),
              ...(paymentStatus && { paymentStatus }) },
            { new: true }
        )
        if (!order) return res.status(404).json({ error: "Order not found" })
        res.json({ message: "Order updated", order })
    } catch (err) {
        res.status(500).json({ error: err.message })
    }
}

module.exports = { placeOrder, getMyOrders, getAllOrders,
                   getReport, updateOrderStatus }