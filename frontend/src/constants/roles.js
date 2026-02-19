/**
 * ROLES - The canonical role identifiers for the MCP Marketplace.
 *
 * BACKEND DEVELOPER CONTRACT:
 * ----------------------------
 * The current role is available via:
 *   import { useRole } from '../context/RoleContext';
 *   const { role } = useRole();
 *
 * `role` will always be one of: ROLES.AGENCY_USER or ROLES.SECURITY_REVIEWER
 *
 * Example usage in a fetch call:
 *   fetch(`/api/mcps?role=${role}`)
 *
 * Or for conditional logic:
 *   if (role === ROLES.SECURITY_REVIEWER) { // show admin controls }
 */

export const ROLES = {
  AGENCY_USER: "agency_user",
  SECURITY_REVIEWER: "security_reviewer",
};

export const DEFAULT_ROLE = ROLES.AGENCY_USER;

export const ROLE_LABELS = {
  [ROLES.AGENCY_USER]: "Agency User",
  [ROLES.SECURITY_REVIEWER]: "Security Reviewer",
};

export const ROLE_COLORS = {
  [ROLES.AGENCY_USER]: "#2563eb",
  [ROLES.SECURITY_REVIEWER]: "#dc2626",
};
