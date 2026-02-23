export default function CheckField({
  label,
  required,
  tip,
  error,
  children,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>

      {/* Label — OUTSIDE */}
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 600 }}>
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
      <div
        style={{
          borderRadius: 14,
          border: error ? "1px solid crimson" : "1px solid #e6e6e6",
          background: error ? "#fff5f5" : "#fafafa",
          padding: 14,
        }}
      >
        {children}
      </div>

      {/* Error — bottom like other fields */}
      {error && (
        <div style={{ color: "crimson", fontSize: 13 }}>
          {error}
        </div>
      )}
    </div>
  );
}