import { Link } from "react-router-dom";

// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_MCP_LISTINGS = [
    {
        id: "mcp-foia-retriever",
        name: "FOIA Document Retriever",
        category: "Data Access / Retrieval",
        businessPurpose: "Work Automation",
        maturity: "Pilot",
        agencies: ["DOJ", "DOS"],
        status: "Approved",
        description: "Retrieves FOIA-related documents from internal repositories with metadata normalization.",
    },
    {
        id: "mcp-policy-summarizer",
        name: "Policy Summarizer",
        category: "Document Processing",
        businessPurpose: "Streamline Workflow",
        maturity: "Prototype",
        agencies: ["GSA"],
        status: "Approved",
        description: "Summarizes policy docs and extracts key requirements for review workflows.",
    },
    {
        id: "mcp-audit-log-exporter",
        name: "Audit Log Exporter",
        category: "Security / Compliance",
        businessPurpose: "Auditing / Security Reporting",
        maturity: "Production",
        agencies: ["DHS", "DoD"],
        status: "Approved",
        description: "Exports audit logs into a standardized format for downstream compliance pipelines.",
    },
];

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = {
    // Page
    page: {
        minHeight: "100vh",
        background: "#040711",
    },

    // Navbar
    navbar: {
        borderBottom: ".5px solid #222936",
        padding: "20px",
        background: "#0A0A0A"
    },
    navbarInner: {
        margin: "0 auto",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        color: "#ddd",
        fontWeight: "bold",
    },
    navLink: {
        textDecoration: "none",
    },

    // Main content area
    contentWrapper: {
        maxWidth: "90%",
        margin: "0 auto",
        padding: "0px",
    },
    contentBox: {
        margin: "50px 0px",
        borderRadius: 14,
        padding: 18,
        border: "1px solid #222936",
        background: "0A0A0A",
    },
    contentTitle: {
        fontWeight: 900,
        fontSize: 20,
    },
    contentSubtitle: {
        marginTop: 8,
        color: "#444",
    },

    // Catalog
    catalogHeader: {
        marginTop: 18,
    },
    catalogTitleRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
    },
    catalogTitle: {
        margin: 0,
    },
    catalogCount: {
        color: "#555",
        fontSize: 13,
    },
    catalogGrid: {
        marginTop: 12,
        display: "grid",
        gap: 12,
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        alignItems: "stretch",
    },

    // Listing Card
    card: {
        border: "1px solid #222936",
        borderRadius: 12,
        padding: 14,
        background: "#131826",
    },
    cardTop: {
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
    },
    cardName: {
        fontWeight: 800,
        fontSize: 16,
    },
    cardDescription: {
        marginTop: 6,
        color: "#444",
        fontSize: 13,
    },
    cardPills: {
        display: "flex",
        flexDirection: "column",
        gap: 8,
        alignItems: "flex-end",
    },
    cardTags: {
        marginTop: 10,
        display: "flex",
        gap: 8,
        flexWrap: "wrap",
    },

    // Pill / Tag
    pill: {
        display: "inline-block",
        padding: "2px 8px",
        borderRadius: 999,
        border: "1px solid #ddd",
        fontSize: 12,
        lineHeight: "18px",
    },
};

// ─── Components ───────────────────────────────────────────────────────────────

function Pill({ children }) {
    return <span style={styles.pill}>{children}</span>;
}

function ListingCard({ item }) {
    return (
        <div style={styles.card}>
            <div style={styles.cardTop}>
                <div style={{ minWidth: 0 }}>
                    <div style={styles.cardName}>{item.name}</div>
                    <div style={styles.cardDescription}>{item.description}</div>
                </div>
                <div style={styles.cardPills}>
                    <Pill>{item.status}</Pill>
                    <Pill>{item.maturity}</Pill>
                </div>
            </div>
            <div style={styles.cardTags}>
                <Pill>{item.category}</Pill>
                <Pill>Agencies: {item.agencies.join(", ")}</Pill>
            </div>
        </div>
    );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
    return (
        <div style={styles.page}>

            {/* Navbar */}
            <div style={styles.navbar}>
                <div style={styles.navbarInner}>
                    <div>MCP Marketplace</div>
                    <div>
                        <Link to="/submit" style={styles.navLink}>Upload MCP</Link>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={styles.contentWrapper}>
                <div style={styles.contentBox}>
                    <div style={styles.contentTitle}>Federal MCP Server Marketplace</div>
                    <div style={styles.contentSubtitle}>
                        As of now, this is a skeleton version of the homepage.
                    </div>

                    {/* Catalog */}
                    <div style={styles.catalogHeader}>
                        <div style={styles.catalogTitleRow}>
                            <h2 style={styles.catalogTitle}>MCP Server Catalog</h2>
                            <div style={styles.catalogCount}>
                                Showing {MOCK_MCP_LISTINGS.length} (mock)
                            </div>
                        </div>
                        <div style={styles.catalogGrid}>
                            {MOCK_MCP_LISTINGS.map((item) => (
                                <ListingCard key={item.id} item={item} />
                            ))}
                        </div>
                    </div>

                </div>
            </div>

        </div>
    );
}