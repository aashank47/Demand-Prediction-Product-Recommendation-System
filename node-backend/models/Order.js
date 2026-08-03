const mongoose = require("mongoose")

const OrderItemSchema = new mongoose.Schema({
    productCode:  { type: String, required: true },
    product:      { type: String, required: true },
    brand:        { type: String, required: true },
    model:        { type: String, default: "" },
    price:        { type: Number, required: true },
    quantity:     { type: Number, required: true, default: 1 },
    ram:          { type: String, default: "" },
    rom:          { type: String, default: "" },
    ssd:          { type: String, default: "" },
    subtotal:     { type: Number, required: true }
})

const OrderSchema = new mongoose.Schema({
    userId:          { type: mongoose.Schema.Types.ObjectId,
                       ref: "User", required: true },
    customerName:    { type: String, required: true },
    customerEmail:   { type: String, required: true },
    items:           [OrderItemSchema],
    totalAmount:     { type: Number, required: true },
    paymentMethod:   { type: String,
                       enum: ["esewa", "khalti", "cod"],
                       required: true },
    paymentStatus:   { type: String,
                       enum: ["pending", "paid", "failed"],
                       default: "pending" },
    orderStatus:     { type: String,
                       enum: ["processing", "confirmed",
                              "shipped", "delivered", "cancelled"],
                       default: "processing" },
    transactionId:   { type: String, default: "" },
    shippingAddress: {
        fullName: String,
        phone:    String,
        city:     String,
        address:  String
    }
}, { timestamps: true })

module.exports = mongoose.model("Order", OrderSchema)