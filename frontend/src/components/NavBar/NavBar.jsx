import { Link } from "react-router-dom";
import { useRole } from "../../context/RoleContext.jsx";
import { ROLES, ROLE_LABELS, ROLE_COLORS } from "../../constants/roles.js";
import styles from "./NavBar.module.css";
import logo from "../../assets/FedMcpMarketplaceLogo.PNG";

function roleButtonStyle(role, buttonRole) {
  const isActive = role === buttonRole;
  return {
    border: isActive ? `2px solid ${ROLE_COLORS[buttonRole]}` : "1px solid transparent",
    background: isActive ? ROLE_COLORS[buttonRole] : "transparent",
    color: isActive ? "#fff" : "#555",
    fontWeight: isActive ? 700 : 500,
  };
}

export default function Navbar() {
  const { role, setRole } = useRole();

  return (
    <div className={styles.navbar}>
      <div className={styles.inner}>
        <div className={styles.leftGroup}>
          <Link to="/" className={styles.brand}>
            <img src={logo} alt="FED MCP" className={styles.logo} />
          </Link>
          <Link to="/catalog" className={styles.uploadLink}>Catalog</Link>
          <Link to="/submit" className={styles.uploadLink}>Upload MCP</Link>
        </div>

        <div className={styles.rightGroup}>
          <div className={styles.toggle}>
            <button
              onClick={() => setRole(ROLES.AGENCY_USER)}
              className={styles.roleButton}
              style={roleButtonStyle(role, ROLES.AGENCY_USER)}
            >
              {ROLE_LABELS[ROLES.AGENCY_USER]}
            </button>
            <button
              onClick={() => setRole(ROLES.SECURITY_REVIEWER)}
              className={styles.roleButton}
              style={roleButtonStyle(role, ROLES.SECURITY_REVIEWER)}
            >
              {ROLE_LABELS[ROLES.SECURITY_REVIEWER]}
            </button>
          </div>

          
        </div>
      </div>
    </div>
  );
}
