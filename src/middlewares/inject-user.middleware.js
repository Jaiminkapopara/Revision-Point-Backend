export const injectUser = (req, res, next) => {
    try {
        const token = req.cookies.token;
        const authHeader = req.headers['authorization'];
        let finalToken = null;

        if (token) {
            finalToken = token;
        } else if (authHeader) {
            const [bearer, headerToken] = authHeader.split(" ");
            if (bearer.toLowerCase() === "bearer" && headerToken) {
                finalToken = headerToken;
            }
        }

        // 🔹 If no token is found, continue silently
        if (!finalToken) {
            return next();
        }

        // 🔹 Try to verify token
        const decoded = verifyToken(finalToken);
        req.user = decoded; // Attach user
        return next();
    } catch (error) {
        // Optionally clear cookies if invalid/expired
        res.clearCookie('token');
        res.clearCookie('user');

        // Still continue without throwing error
        return next();
    }
};
