
import User from "../models/User.js";
import bcrypt from 'bcryptjs';
import jwt from "jsonwebtoken";
import sessionModel from "../models/Session.js";
import { createHash } from 'node:crypto';

export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;


        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."

            });
        }
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role: "user"
        });
        await newUser.save();
        res.status(201).json({
            success: true,
            message: "User registered Successfully."
        })

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

export const loginUser = async (req, res) => {

    try {
        const email = req.body.email?.trim().toLowerCase();
        const user = await User.findOne({ email });
        console.log("user found.", Boolean(user));
        if (user == null) {
            res.status(401).json({
                success: false,
                message: "Email or password is wrong."
            })
            return;
        }
        if (user.password == null) {
            res.status(401).json({
                success: false,
                message: "Email or password is wrong."
            })
            return;
        }

        const ismatch = await bcrypt.compare(req.body.password, user.password);
        console.log("Password matched.", ismatch);

        if (ismatch) {

            // token generation...
            // console.log("JWT_SECRET loaded:",Boolean(process.env.JWT_SECRET));
            const token = jwt.sign(
                { id: user._id, role: user.role },
                process.env.JWT_SECRET,
                { expiresIn: "15m" }
            )

            // refresh Token ..
            const refreshToken = jwt.sign(
                { id: user._id },
                process.env.JWT_REFRESH_SECRET,
                { expiresIn: "7d" }
            )

            const refreshTokenHash = createHash("sha256").update(refreshToken).digest("hex");

            await sessionModel.create({
                userId: user._id,
                refreshTokenHash,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            });

            res.cookie("refreshToken", refreshToken, {
                httpOnly: true,
                secure: false,
                sameSite: "lax",
                maxAge: 7 * 24 * 60 * 60 * 1000
            });

            return res.status(201).json({
                success: true,
                message: "You are logged in.",
                token: token,
                name: user.name,
                email: user.email,
                role: user.role
            })

        } else {
            return res.status(401).json({
                success: false,
                message: "Email or password is wrong."
            })
        }


    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        })
    }
}

export const refreshAccessToken = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;
        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token not found."
            });
        }
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

        const refreshTokenHash = createHash("sha256").update(refreshToken).digest("hex");

        const session = await sessionModel.findOne({
            userId: decoded.id,
            refreshTokenHash,
            expiresAt: { $gt: new Date() }
        })

        if (!session) {
            return res.status(401).json({
                success: false,
                message: 'Invalid or expired refresh session.'
            })
        }
        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User not found."
            });
        }

        // new Access token generate hoga...
        const newAccessToken = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '15m' }
        );
        return res.status(200).json({
            success: true,
            message: "Access token refreshed successfully",
            token: newAccessToken,
            role: user.role
        });

    } catch (error) {
        if (
            error.name === "TokenExpiredError" || error.name === "JsonWebTokenError" || error.name === "NotBeforeError"
        ) {
            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: false,
                sameSite: "lax",
            });
            return res.status(401).json({
                success: false,
                message: "Refresh token is invalid or expired.Please login again."
            });
        }
        return res.status(500).json({
            success: false,
            message: "Internal server error."
        });
    }
}

export const logoutUser = async (req, res) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (refreshToken) {
            const refreshTokenHash = createHash("sha256").update(refreshToken).digest("hex");

            await sessionModel.findOneAndDelete({
                refreshTokenHash
            });
        }

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
        });

        return res.status(200).json({
            success: true,
            message: "You are logged out successfully."
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Logout failed."
        });
    }
};



// admin Register...

export const adminRegister = async (req, res) => {
    try {
        const { name, email, password, permissions } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }
        const normalizedEmail = email.trim().toLowerCase();

        const existingAdmin = await User.findOne({
            email: normalizedEmail
        });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newAdmin = new User({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            role: "admin",
            permissions: permissions || []
        });

        await newAdmin.save();

        return res.status(201).json({
            success: true,
            message: "Admin registered successfully.",
            admin: {
                id: newAdmin._id,
                name: newAdmin.name,
                email: newAdmin.email,
                role: newAdmin.role,
                permissions: newAdmin.permissions
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// admin Login...
export const adminLogin = async (req, res) => {
    try {
        const email = req.body.email?.trim().toLowerCase();
        const { password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }
        
        const admin = await User.findOne({
            email,
            role: "admin"
        });
        if (!admin || !admin.password) {
            return res.status(401).json({
                success: false,
                message: "Email or password is incorrect."
            });
        }

        const isMatch = await bcrypt.compare(password, admin.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Email or password is incorrect."
            });
        }

        const adminToken = jwt.sign(
            {
                id: admin._id,
                role: admin.role,
                permissions: admin.permissions
            },
            process.env.ADMIN_JWT_SECRET,
            { expiresIn: "15m" }
        );
        return res.status(200).json({
            success: true,
            message: "Admin logged in successfully.",
            adminToken,
            admin: {
                id: admin._id,
                name: admin.name,
                email: admin.email,
                role: admin.role,
                permissions: admin.permissions
            }
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
