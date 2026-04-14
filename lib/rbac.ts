export type Role = "GUEST" | "SECURITY" | "MANAGER" | "ADMIN";

// Middleware wrapper logic would ideally go in middleware.ts or route handlers,
// here we provide the utility functions.

export function hasRole(session: any, role: Role | Role[]): boolean {
  if (!session || !session.user || !session.user.role) return false;
  
  if (Array.isArray(role)) {
    return role.includes(session.user.role);
  }
  return session.user.role === role;
}

export function canViewGuestIdentity(session: any): boolean {
  return hasRole(session, ["MANAGER", "ADMIN"]);
}

export function canViewEvidence(session: any): boolean {
  return hasRole(session, ["ADMIN"]);
}

export function canCancelIncident(session: any): boolean {
  return hasRole(session, ["MANAGER", "ADMIN"]);
}

export function canAckIncident(session: any): boolean {
  return hasRole(session, ["SECURITY", "MANAGER", "ADMIN"]);
}
