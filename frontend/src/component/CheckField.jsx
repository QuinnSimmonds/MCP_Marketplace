import InfoTip from "./InfoTip.jsx";
import styles from "./CheckField.module.css";

export default function CheckField({
  label,
  required,
  tip,
  error,
  children,
}) {
  return (
    <div className={styles.wrapper}>

      {/* Label — OUTSIDE */}
      <div className={styles.label}>
        {label}{required ? " *" : ""}
        {tip?.body && (
          <InfoTip
            label={tip.label || `${label} help`}
            title={tip.title || label}
            body={tip.body}
            href={tip.href}
            linkText={tip.linkText}
          />
        )}
      </div>

      {/* Box — ONLY the control */}
      <div className={`${styles.box} ${error ? styles.boxError : styles.boxDefault}`}>
        {children}
      </div>

      {/* Error — bottom like other fields */}
      {error && (
        <div className={styles.error}>
          {error}
        </div>
      )}
    </div>
  );
}
