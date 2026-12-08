import jwt from "jsonwebtoken";
import User from '../models/User.js';
// Admin Middleware...

const adminMiddleware = async (req, res, next) => {
    try {
        const adminToken = req.headers.authorization?.split(" ")[1];

        if (!adminToken) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided."
            })
        }
        // extracting the payload if token is valid...
        const decoded = jwt.verify(adminToken, process.env.ADMIN_JWT_SECRET);

        const admin = await User.findById(decoded.id);

        if (!admin || admin.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: "Admin access denied."
            });
        } 
        req.admin = admin; // so that we can use it in the next middleware....
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
}

export default adminMiddleware;