import { createContext, useContext, useState } from "react";
import { ROLES, DEFAULT_ROLE } from "../constants/roles";

const RoleContext = createContext(undefined);

export function RoleProvider({ children }) {
  const [role, setRole] = useState(DEFAULT_ROLE);

  function toggleRole() {
    setRole((prev) =>
      prev === ROLES.AGENCY_USER
        ? ROLES.SECURITY_REVIEWER
        : ROLES.AGENCY_USER
    );
  }

  return (
    <RoleContext.Provider value={{ role, setRole, toggleRole }}>
      {children}
    </RoleContext.Provider>
  );
}

/**
 * useRole() - Access the current role anywhere in the app.
 *
 * Returns:
 *   role       - Current role string (ROLES.AGENCY_USER or ROLES.SECURITY_REVIEWER)
 *   setRole    - Set role directly: setRole(ROLES.SECURITY_REVIEWER)
 *   toggleRole - Toggle between the two roles
 *
 * BACKEND DEVELOPER: Use `role` when making API calls.
 * Example:
 *   const { role } = useRole();
 *   fetch(`/api/mcps?role=${role}`)
 */
export function useRole() {
  const ctx = useContext(RoleContext);
  if (ctx === undefined) {
    throw new Error("useRole must be used within a RoleProvider");
  }
  return ctx;
}
