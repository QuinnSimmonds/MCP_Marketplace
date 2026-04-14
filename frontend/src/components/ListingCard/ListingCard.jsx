import Pill from "../Pill/Pill.jsx";
import styles from "./ListingCard.module.css";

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
                    Agencies: {item.agencies.join(", ")}
                </Pill>
            </div>
        </div>
    );
}
