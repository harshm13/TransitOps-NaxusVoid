// backend/middleware/role.js

/**
 * Role-Based Access Control (RBAC) Middleware
 *
 * Usage:
 * router.post("/", auth, authorize("Fleet Manager"), controller);
 * router.get("/", auth, authorize("Fleet Manager", "Dispatcher"), controller);
 */

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    try {
      // Authentication check
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized. Please login first.",
        });
      }

      // Role check
      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          message: `Access denied. '${req.user.role}' is not authorized to access this resource.`,
        });
      }

      next();
    } catch (error) {
      console.error("Role Middleware Error:", error);

      res.status(500).json({
        success: false,
        message: "Server Error",
      });
    }
  };
};

module.exports = authorize;