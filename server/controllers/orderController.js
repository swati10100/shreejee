import orderModel from '../models/Order.js';
import productModel from '../models/Product.js';

const addOrder = async (req, res) => {
    try {
        const { customer, items, paymentMethod } = req.body;

        if (!customer || !items || items.length === 0 || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: 'Missing order details.'
            });
        }

        const productIds = items.map((item) => item.productId);

        const dbProducts = await productModel.find({
            _id: { $in: productIds }
        })
        if (dbProducts.length !== items.length || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Some products were not found.'
            })
        }

        const totalAmount = items.reduce((total, item) => {
            const product = dbProducts.find((p) => p._id.toString() === item.productId.toString());
            return total + product.price * item.quantity;
        }, 0)

        const newOrder = new orderModel({
            customer,
            items,
            paymentMethod,
            totalAmount,
            userId: req.userId
        });
        await newOrder.save();

        return res.status(201).json({
            success: true,
            message: "Order placed successfully.",
            order: newOrder
        })
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }

}


const getMyOrders = async (req, res) => {
    try {
        const orders = await orderModel
            .find({ userId: req.userId })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            orders
        });

    } catch (error) {
        console.error('Error fetching customer orders:', error);

        return res.status(500).json({
            success: false,
            message: 'Internal server error.'
        });
    }
};


export { addOrder , getMyOrders };