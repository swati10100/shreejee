// ye file decide karta hai ki kaunsi URL par kaunsa controller function chalege...> 

import express from 'express';
import { registerUser,loginUser,refreshAccessToken ,logoutUser} from '../controllers/authController.js';


const authRouter = express.Router();
authRouter.post('/register',registerUser);
authRouter.post('/login',loginUser);
authRouter.post('/refresh',refreshAccessToken);
authRouter.post('/logout',logoutUser);

export default authRouter;