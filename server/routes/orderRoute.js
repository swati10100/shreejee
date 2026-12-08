
import express from 'express';
import {
    addOrder,
    getMyOrders
} from '../controllers/orderController.js';

import userMiddleware from '../middleware/userMiddleware.js';

const orderRouter = express.Router();

orderRouter.post('/orders', userMiddleware, addOrder);

orderRouter.get('/my-orders', userMiddleware, getMyOrders);

export default orderRouter;
