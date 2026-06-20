class RoleService {
  constructor() {
    this.roles = {
      ADMIN: ["*"],
      SCORER: ["ADD_BALL", "UNDO_BALL", "VIEW_MATCH"],
      UMPIRE: ["VIEW_MATCH"],
    };
  }

  hasRole(userRole, requiredRoles = []) {
    return requiredRoles.includes(userRole);
  }

  hasPermission(userRole, permission) {
    const permissions = this.roles[userRole] || [];
    return permissions.includes("*") || permissions.includes(permission);
  }
}

export default new RoleService();
