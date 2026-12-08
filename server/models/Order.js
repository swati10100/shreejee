import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    customer: {
        name: String,
        phone: String,
        alternatePhone: String,
        city: String,
        state: String,
        area: String,
        landmark: String,
        address: String,
        pincode: String
    },
    items: [{
        name: String,
        price: Number,
        category: String,
        image: String,
        description: String,
        productId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'product'
        },
        quantity: Number
    }],
    paymentMethod: String,
    status: {
        type: String,
        default: "Pending"
    },
    totalAmount: Number,
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
}
);

const orderModel = mongoose.models.order || mongoose.model('order', orderSchema);

export default orderModel;