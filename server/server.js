import express from "express";    
import cors from "cors";
import 'dotenv/config';
import cookieParser from "cookie-parser";

import productRouter from "./routes/productRoute.js";
import authRouter from "./routes/authRoute.js";
import orderRouter from "./routes/orderRoute.js";
import adminRouter from "./routes/adminRoute.js";



import connectDB from './config/mongodb.js';
import adminMiddleware from "./middleware/adminMiddleware.js";
import { adminLogin } from "./controllers/authController.js";

const app = express();
const port = process.env.PORT || 3000;
await connectDB(); // this is calling mongidb logic.


const allowedOrigins = [
    "http://localhost:5173",
    "https://shreejee-demo.onrender.com"
];
app.use(cors({
    origin:allowedOrigins,
    credentials:true
}));
app.use(express.json());
app.use(cookieParser());

app.get('/',async(req,res)=>{
    res.send('Server is running.!!');
})

// common mount..c
app.use('/products',productRouter);

// auth..
app.use('/auth',authRouter);

// order..a
app.use('/order',orderRouter);

// admin..
app.post('/admin/login',adminLogin);
app.use('/admin',adminMiddleware,adminRouter);


app.listen(port, () => {
    console.log(`Server is running on ${port}`);
});
