import mongoose from "mongoose"

const orderItemSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },
        name: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        quantity: {
            type: Number,
            required: true
        },
        thumbnail: {
            type: String
        }
    },
    { _id: false }
)

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        items: [orderItemSchema],
        subtotal: {
            type: Number,
            required: true
        },
        paymentMethod: {
            type: String,
            enum: ["COD", "ONLINE"],
            required: true
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "failed", "success"],
            default: "pending"
        },
        shippingAddress: {
            name: { type: String, required: true },
            email: { type: String, required: true },
            address: { type: String, required: true },
            city: { type: String, required: true },
            zip: { type: String, required: true }
        },
        status: {
            type: String,
            enum: ["Pending", "Shipped", "Delivered", "Cancelled"],
            default: "Pending"
        }
    },
    { timestamps: true }
)

export default mongoose.model("Order", orderSchema)