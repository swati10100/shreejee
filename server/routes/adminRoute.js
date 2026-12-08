import { adminRegister } from '../controllers/authController.js';
import express from 'express';
import { getAllOrders, getDashboardStats } from "../controllers/adminController.js";


const adminRouter = express.Router();

adminRouter.post('/register',adminRegister);
adminRouter.get('/stats',getDashboardStats);
adminRouter.get('/orders',getAllOrders);

export default adminRouter; 