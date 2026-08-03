const express = require("express")
const router  = express.Router()
const { protect } = require("../middleware/authMiddleware")
const { placeOrder, getMyOrders, getAllOrders,
        getReport, updateOrderStatus } = require("../controllers/orderController")

router.post("/",           protect, placeOrder)
router.get("/my",          protect, getMyOrders)
router.get("/all",         protect, getAllOrders)
router.get("/report",      protect, getReport)
router.put("/:id/status",  protect, updateOrderStatus)

module.exports = router