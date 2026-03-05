import styles from "./Pill.module.css";

export default function Pill({ children, className = "" }) {
    return (
        <span
            className={`${styles.pill} ${className} {className}`}
        >
            {children}
        </span>
    );
}
