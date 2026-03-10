import InfoTip from "../InfoTip/InfoTip.jsx";
import styles from "./FormField.module.css";

export default function FormField({
  label,
  required,
  tip,
  right,
  error,
  children,
  topMargin = 14,
}) {
  return (
    <div className={styles.field} style={{ marginTop: topMargin }}>
      {/* Header row: left label + right meta */}
      <div className={styles.headerRow}>
        {/* Left side */}
        <div className={styles.labelGroup}>
          <span className={styles.labelText}>
            {label}
            {required ? " *" : ""}
          </span>

          {tip?.body ? (
            <InfoTip
              label={tip.label || `${label} help`}
              title={tip.title || label}
              body={tip.body}
              href={tip.href}
              linkText={tip.linkText}
            />
          ) : null}
        </div>

        {/* Right side */}
        {right ? (
          <div className={styles.rightMeta}>
            {right}
          </div>
        ) : null}
      </div>

      {/* Field */}
      <div className={styles.fieldBody}>{children}</div>

      {/* Error ALWAYS at bottom */}
      {error ? <div className={styles.error}>{error}</div> : null}
    </div>
  );
}
