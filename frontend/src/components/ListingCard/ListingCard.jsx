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
    "Department of State (STATE)": "STATE",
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


export default function ListingCard({ item }) {

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                <div className={styles.content}>
                    <div className={styles.name}>{item.name}</div>
                    <div className={styles.description}>{item.description}</div>
                </div>
                <div className={styles.pills}>
                    <Pill>{item.status.toLowerCase()==="approved" ? "✓ approved" : item.status.toLowerCase()==="pending_review" ? "pending" : item.status}</Pill>
                    <Pill>{item.maturity}</Pill>
                </div>
            </div>
            <div className={styles.tags}>
                <Pill>{item.category}</Pill>
                <Pill
                    className={styles.agenciesPill}
                >
                    Agencies: {item.agencies
                    .map(a => agencyMap[a] || a)
                    .join(", ")
                    }
                </Pill>
            </div>
        </div>
    );
}
