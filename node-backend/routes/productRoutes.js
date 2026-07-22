const express   = require("express")
const router    = express.Router()
const Product   = require("../models/Product")          // ← add this
const { protect } = require("../middleware/authMiddleware")
const {
    getAllProducts,
    getProductByCode,
    getLaptops,
    getPhones,
    getByBrand
} = require("../controllers/productController")

router.get("/",                    getAllProducts)
router.get("/filter/laptops",      getLaptops)
router.get("/filter/phones",       getPhones)
router.get("/filter/brand/:brand", getByBrand)
router.post("/add", protect, async (req, res) => {
    try {
        const product = await Product.create(req.body)
        res.status(201).json(product)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})
router.get("/:productCode",        getProductByCode)
router.put("/:productCode", protect, async (req, res) => {
    try {
        const updated = await Product.findOneAndUpdate(
            { productCode: req.params.productCode },
            req.body,
            { new: true }
        )
        if (!updated) return res.status(404).json({ error: "Product not found" })
        res.json(updated)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})
router.delete("/:productCode", protect, async (req, res) => {
    try {
        await Product.findOneAndDelete({ productCode: req.params.productCode })
        res.json({ message: "Product deleted" })
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
})

module.exports = router