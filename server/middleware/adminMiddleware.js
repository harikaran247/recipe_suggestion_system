/**
 * Admin Middleware - Protects admin routes
 * 
 * Logic:
 * - Verify JWT token
 * - Check if logged-in user's email matches admin email
 * - If not admin → deny access (401 Unauthorized)
 */

// Admin email - define one specific admin
const ADMIN_EMAIL = 'admin@gmail.com';

/**
 * Middleware to protect admin routes
 * Verifies JWT and checks if user is admin
 */
const adminMiddleware = (req, res, next) => {
    // Check if user is authenticated (set by authMiddleware)
    if (!req.user) {
        return res.status(401).json({ message: 'Not authenticated' });
    }

    // Check if user email matches admin email
    // Note: User email is available from the JWT payload or database lookup
    // In our case, we can access it via req.user (populated by authMiddleware)
    const userEmail = req.user.email;

    if (userEmail.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        return res.status(403).json({ message: 'Access Denied: Admin only' });
    }

    // User is admin, proceed to next middleware
    next();
};

/**
 * Helper function to check if an email is admin
 * @param {string} email - Email to check
 * @returns {boolean} - True if admin
 */
const isAdminEmail = (email) => {
    return email.toLowerCase() === ADMIN_EMAIL.toLowerCase();
};

module.exports = { adminMiddleware, isAdminEmail, ADMIN_EMAIL };