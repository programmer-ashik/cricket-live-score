import roleService from "../services/role.service.js";

export const permit = (...roles) => {
  return (req, res, next) => {
    const userRole = req.user.role;

    const allowed = roleService.hasRole(userRole, roles);

    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    next();
  };
};
export const permitPermission = (permission) => {
  return (req, res, next) => {
    const userRole = req.user.role;

    if (!roleService.hasPermission(userRole, permission)) {
      return res.status(403).json({
        success: false,
        message: "Permission denied",
      });
    }

    next();
  };
};
