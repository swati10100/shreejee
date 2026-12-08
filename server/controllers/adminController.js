import Product from '../models/Product.js';
import User from '../models/User.js';
import Order from '../models/Order.js';

export const getDashboardStats = async(req , res ) =>{
    try {
        const totalProducts = await Product.countDocuments();
        const totalUsers = await User.countDocuments();
        const totalOrders = await Order.countDocuments();

        return res.status(200).json({
            success:true,
            totalOrders,
            totalProducts,
            totalUsers
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success:false,
            message:'Internal Server Error.'
        });
    }
};


export const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().sort({createdAt : -1});

        return res.status(200).json({
            success:true,
            orders
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success:false,
            message:'Internal Server Error.'
        });
    }
};

