import { useParams } from "react-router-dom";
import { MOCK_MCP_LISTINGS } from "../constants/mockData";

export default function McpDisplay() {
    const { id } = useParams();
    const listing = MOCK_MCP_LISTINGS.find((item) => item.id === id);

    if (!listing) return <div>Listing not found.</div>;

    return (
        <div className={styles.page}>
            <div className={styles.container}>

                <div className={styles.header}>
                    <div>
                        <h1 className={styles.name}>{listing.name}</h1>
                        <p className={styles.description}>{listing.description}</p>
                    </div>
                    <div className={styles.pills}>
                        <Pill>{listing.status.toLowerCase() === "approved" ? "✓ Approved" : listing.status}</Pill>
                        <Pill>{listing.maturity}</Pill>
                    </div>
                </div>

                <div className={styles.section}>
                    <div className={styles.field}>
                        <span className={styles.label}>Category</span>
                        <Pill>{listing.category}</Pill>
                    </div>
                    <div className={styles.field}>
                        <span className={styles.label}>Business Purpose</span>
                        <Pill>{listing.businessPurpose}</Pill>
                    </div>
                    <div className={styles.field}>
                        <span className={styles.label}>Agencies</span>
                        <div className={styles.pillRow}>
                            {listing.agencies.map((agency) => (
                                <Pill key={agency}>{agency}</Pill>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}