const mongoose = require("mongoose")

const CartItemSchema = new mongoose.Schema({
    productCode: { type: String, required: true },
    product:     { type: String, required: true },
    brand:       { type: String, required: true },
    model:       { type: String, default: "" },
    price:       { type: Number, required: true },
    quantity:    { type: Number, required: true, default: 1 },
    ram:         { type: String, default: "" },
    rom:         { type: String, default: "" },
    ssd:         { type: String, default: "" }
})

const CartSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId,
              ref: "User", required: true, unique: true },
    items:  [CartItemSchema]
}, { timestamps: true })

module.exports = mongoose.model("Cart", CartSchema)