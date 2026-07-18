import { userDao } from "../dao/user.dao.js";
import { verifyToken } from "../utils/jwt.util.js";

/**
 * 🔐 Basic Authentication Middleware
 * Validates Bearer Token and attaches user data to `req.user`
 */
export const authenticationHandler = (req, res, next) => {
    try {
        // Accept the token from the cookie (works when same-site) OR from the
        // Authorization: Bearer header (works cross-site / in every browser).
        // In production the app and API are on different sites, so the cookie is
        // blocked and the header is what actually carries the token.
        const cookieToken = req.cookies.token;
        const authHeader = req.headers['authorization'];
        let finalToken = cookieToken || null;

        if (!finalToken && authHeader) {
            const [bearer, headerToken] = authHeader.split(" ");
            if (bearer?.toLowerCase() === "bearer" && headerToken) {
                finalToken = headerToken;
            }
        }

        if (!finalToken) {
            res.clearCookie('token');
            res.clearCookie('user');
            return res.status(401).json({ success: false, message: "No token provided." });
        }

        // 🔹 Verify Token
        const decoded = verifyToken(finalToken);
        req.user = decoded; // Attach decoded user to request
        next();
    } catch (error) {
        res.clearCookie('token');
        res.clearCookie('user');

        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ success: false, message: "Token expired." });
        }
        return res.status(401).json({ success: false, message: "Failed to authenticate token.", error: "Failed to authenticate token." });
    }
};

/**
 * 🔐 Authorization Middleware
 * Restricts access based on user roles
 */
export const authorizationHandler = (...allowedRoles) => {
    return async (req, res, next) => {

        if (!req.user) {
            return res.status(400).json({ success: false, message: "user is not authorized." })
        }

        const userData = await userDao.getUserByEmail(req.user.email)

        if (!userData[0]) {
            return res.status(400).json({ success: false, message: "user not found." })
        }

        if (!allowedRoles.includes(req.user.user_type) && !allowedRoles.includes(userData[0].user_type)) {
            return res.status(403).json({ success: false, message: "Access denied. Insufficient permissions.", error: "Access denied. Insufficient permissions." });
        }
        next();
    };
};
