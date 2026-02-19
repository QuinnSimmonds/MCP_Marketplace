import { Link } from "react-router-dom";
import { useRole } from "../context/RoleContext";
import { ROLES, ROLE_LABELS, ROLE_COLORS } from "../constants/roles";

function roleButtonStyle(role, buttonRole) {
  const isActive = role === buttonRole;
  return {
    padding: "6px 14px",
    borderRadius: 999,
    border: isActive ? `2px solid ${ROLE_COLORS[buttonRole]}` : "1px solid transparent",
    background: isActive ? ROLE_COLORS[buttonRole] : "transparent",
    color: isActive ? "#fff" : "#555",
    fontWeight: isActive ? 700 : 500,
    fontSize: 13,
    cursor: "pointer",
    transition: "all 0.15s ease",
  };
}

export default function Navbar() {
  const { role, setRole } = useRole();

  return (
    <div style={{ borderBottom: "1px solid #ddd", padding: 12 }}>
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          padding: "14px 18px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <Link to="/" style={{ textDecoration: "none", color: "inherit", fontWeight: 700 }}>
          MCP Marketplace
        </Link>

        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              gap: 0,
              borderRadius: 999,
              border: "1px solid #ddd",
              overflow: "hidden",
            }}
          >
            <button
              onClick={() => setRole(ROLES.AGENCY_USER)}
              style={roleButtonStyle(role, ROLES.AGENCY_USER)}
            >
              {ROLE_LABELS[ROLES.AGENCY_USER]}
            </button>
            <button
              onClick={() => setRole(ROLES.SECURITY_REVIEWER)}
              style={roleButtonStyle(role, ROLES.SECURITY_REVIEWER)}
            >
              {ROLE_LABELS[ROLES.SECURITY_REVIEWER]}
            </button>
          </div>

          <Link to="/submit" style={{ textDecoration: "none" }}>Upload MCP</Link>
        </div>
      </div>
    </div>
  );
}
