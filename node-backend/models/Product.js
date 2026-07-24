const mongoose = require("mongoose")

const ProductSchema = new mongoose.Schema({
    productCode:  { type: String, required: true, unique: true },
    product:      { type: String, required: true },
    brand:        { type: String, required: true },
    model:        { type: String, default: "" },
    price:        { type: Number, required: true },
    ram:          { type: String },
    rom:          { type: String },
    ssd:          { type: String, default: "" },
    region:       { type: String },
    quantitySold: { type: Number, default: 0 },
    month:        { type: Number }
}, { timestamps: true })

module.exports = mongoose.model("Product", ProductSchema)