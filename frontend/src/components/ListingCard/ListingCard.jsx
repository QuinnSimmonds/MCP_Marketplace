import Pill from "../Pill/Pill.jsx";
import styles from "./ListingCard.module.css";

const agencyMap = {
    "Department of Agriculture (USDA)": "USDA",
    "Department of Commerce (DOC)": "DOC",
    "Department of Defense (DoD)": "DOD",
    "Department of Education (ED)": "ED",
    "Department of Energy (DOE)": "DOE",
    "Department of Health and Human Services (HHS)": "HHS",
    "Department of Homeland Security (DHS)": "DHS",
    "Department of Housing and Urban Development (HUD)": "HUD",
    "Department of the Interior (DOI)": "DOI",
    "Department of Justice (DOJ)": "DOJ",
    "Department of Labor (DOL)": "DOL",
    "Department of State (DOS)": "DOS",
    "Department of Transportation (DOT)": "DOT",
    "Department of the Treasury (Treasury)": "TREAS",
    "Department of Veterans Affairs (VA)": "VA",

    "Environmental Protection Agency (EPA)": "EPA",
    "General Services Administration (GSA)": "GSA",
    "National Aeronautics and Space Administration (NASA)": "NASA",
    "National Science Foundation (NSF)": "NSF",
    "Office of Personnel Management (OPM)": "OPM",
    "Small Business Administration (SBA)": "SBA",
    "Social Security Administration (SSA)": "SSA",
    "United States Agency for International Development (USAID)": "USAID",
    "Federal Communications Commission (FCC)": "FCC",
    "Nuclear Regulatory Commission (NRC)": "NRC"
};

function formatStatus(status) {
    return status.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());
}

function statusClass(status) {
    const s = status.toLowerCase();
    if (s === "approved") return styles.approvedPill;
    if (s === "rejected") return styles.rejectedPill;
    if (s === "pending_review") return styles.pendingPill;
    return "";
}

function maturityClass(maturity) {
    const m = maturity?.toLowerCase();
    if (m === "production") return styles.productionPill;
    if (m === "pilot") return styles.pilotPill;
    if (m === "prototype") return styles.prototypePill;
    return "";
}

export default function ListingCard({ item }) {
    const isApproved = item.status.toLowerCase() === "approved";

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <div className={styles.content}>
                    <div className={styles.name}>
                        {item.name}
                        {isApproved && <span className={styles.checkmark}>✓</span>}
                    </div>
                    <div className={styles.description}>{item.description}</div>
                </div>
                <div className={styles.pills}>
                    <Pill className={statusClass(item.status)}>
                        {isApproved ? "Approved" : formatStatus(item.status)}
                    </Pill>
                    <Pill className={maturityClass(item.maturity)}>{item.maturity}</Pill>
                </div>
            </div>
            {(item.tags ?? []).length > 0 && (
                <div className={styles.tagsRow}>
                    <span className={styles.rowLabel}>Tags:</span>
                    {item.tags.map((tag) => (
                        <Pill key={tag} className={styles.tagPill}>{tag}</Pill>
                    ))}
                </div>
            )}
            <div className={styles.agenciesRow}>
                <span className={styles.rowLabel}>Agencies:</span>
                {item.agencies.map((agency) => (
                    <Pill key={agency} className={styles.tagPill}>
                        {agencyMap[agency] || agency}
                    </Pill>
                ))}
            </div>
        </div>
    );
}
