import { useRole } from "../../context/RoleContext";
import { ROLES } from "../../constants/roles";
import ListingCard from "../../components/ListingCard/ListingCard";
import Chatbot from "../../components/Chatbot/Chatbot.jsx";
import { MOCK_MCP_LISTINGS } from "../../constants/mockData";
import styles from "./home.module.css";

function Hero({ role }) {
    return (
        <div className={styles.heroTitle}>
            <div>Federal MCP Server Marketplace</div>
            <div className={styles.heroSubtitle}>
                {role === ROLES.AGENCY_USER
                    ? "Browse and submit MCP servers for federal reuse."
                    : "Review submitted MCP servers for security compliance."}
            </div>
        </div>
    );
}

function Catalog({ listings }) {
    return (
        <div className={styles.catalogSection}>
            <div className={styles.catalogHeader}>
                <h2 className={styles.catalogTitle}>MCP Server Catalog</h2>
                <span className={styles.catalogCount}>
                    Showing {listings.length} (mock)
                </span>
            </div>
            <div className={styles.grid}>
                {listings.map((item) => (
                    <ListingCard key={item.id} item={item} />
                ))}
            </div>
        </div>
    );
}

export default function Home() {
    const { role } = useRole();
    return (
        <div className={styles.page}>
            <div className={styles.container}>
                <div className={styles.card}>
                    <Hero role={role} />
                    <Catalog listings={MOCK_MCP_LISTINGS}/>
                </div>
            </div>
            <Chatbot />
        </div>
    );
}
