import { Link } from "react-router-dom";
import { useRole } from "../context/RoleContext";
import { ROLES } from "../constants/roles";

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

function Pill({ children }) {
    return (
        <span
            style={{
                display: "inline-block",
                padding: "2px 8px",
                borderRadius: 999,
                border: "1px solid #ddd",
                fontSize: 12,
                lineHeight: "18px",
            }}
        >
          {children}
        </span>
    );
}

function ListingCard({ item }) {
    return (
        <div
            style={{
                border: "1px solid #e6e6e6",
                borderRadius: 12,
                padding: 14,
                background: "white",
            }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, fontSize: 16 }}>{item.name}
</div>
                    <div style={{ marginTop: 6, color: "#444", fontSize: 13 }}>
                        {item.description}
                    </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-end" }}>
                    <Pill>{item.status}</Pill>
                    <Pill>{item.maturity}</Pill>
                </div>
            </div>

            <div style={{ marginTop: 10, display: "flex", gap:8, flexWrap: "wrap" }}>
                <Pill>{item.category}</Pill>
                <Pill>Agencies: {item.agencies.join(", ")}</Pill>
            </div>
        </div>
    );
}

export default function Home() {
    const { role } = useRole();
    return (
        <div style={{ minHeight: "100vh", background: "#fafafa" }}>

            {/* {/* NAVIGATION BAR PLACEHOLDER*/} 
            {/* <div */}
            {/*     style={{ */}
            {/*         borderBottom: "1px solid #ddd", padding: 12 */}
            {/*     }} */}
            {/* > */}
            {/*     <div */}
            {/*         style={{ */}
            {/*             maxWidth: 1100, */}
            {/*             margin: " 0 auto", */}
            {/*             padding: "14px 18px", */}
            {/*             display: "flex", */}
            {/*             alignItems: "center", */}
            {/*             justifyContent: "space-between", */}
            {/*             gap: 16, */}
            {/*         }} */}
            {/*     > */}
            {/*         <div>MCP Marketplace</div> */}
            {/*         <div style={{ display: "flex", gap: 16, alignItems: "center"}}> */}
            {/*             <Link to="/submit" style={{textDecoration: "none" }}>Upload MCP</Link> */}
            {/*         </div> */}
            {/*     </div> */}
            {/* </div> */}

            {/* HER0 PLACEHOLDER */}
            <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 18px"}}>
                <div
                    style={{
                        border: "1px #cfcfcf",
                        borderRadius: 14,
                        padding: 18,
                        background: "white"
                    }}
                >
                    <div style={{ fontWeight: 900, fontSize: 20 }}>Federal MCP Server Marketplace </div>
                    <div style={{ marginTop: 8, color: "#444" }}>
                        {role === ROLES.AGENCY_USER
                            ? "Browse and submit MCP servers for federal reuse."
                            : "Review submitted MCP servers for security compliance."}                    
                    </div>
                    <div style={{ marginTop: 14, display: "flex", gap:10, flexWrap: "wrap"}}>
                        <Link to="/submit">
                            <button
                                style={{
                                    padding: "10px 14px",
                                    borderRadius: 12,
                                    border: "1px solid #111",
                                    background: "#111",
                                    color: "white",
                                    fontWeight: 700,
                                    cursor: "pointer",
                                }}
                            >
                                Upload MCP Server
                            </button>
                        </Link>
                    </div>

                    {/* Catalog placeholder */}
                    <div style={{marginTop:18}}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                            <h2 style={{ margin:0}}>MCP Server Catalog</h2>
                            <div style={{ color:"#555", fontSize: 13 }}>
                                Showing {MOCK_MCP_LISTINGS.length} (mock)
                            </div>
                        </div>

                        <div style={{
                            marginTop: 12,
                            display: "grid",
                            gap: 12,
                            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                            alignItems: "stretch",
                        }}>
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
