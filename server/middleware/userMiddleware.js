import jwt from "jsonwebtoken";
import User from "../models/User.js";

const userMiddleware = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            })
        }
        // extracting the payload if token is valid...
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role == 'user') {
            req.userId = decoded.id;
            next();
        } else {
            res.status(401).json({
                success: false,
                message: "Access denied."
            })
            return;
        }


    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
}

export default userMiddleware;