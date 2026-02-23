import React from "react";
import InfoTip from "./InfoTip.jsx";

export default function FormField({
  label,
  required,
  tip,
  right,      // node on the right side of header (counter, etc.)
  error,
  children,
  topMargin = 14,
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: topMargin, minWidth: 0 }}>
      {/* Header row: left label + right meta */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        {/* Left side */}
        <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, minWidth: 0 }}>
          <span style={{ whiteSpace: "nowrap" }}>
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
          <div style={{ fontSize: 13, fontWeight: 600, color: "#111", whiteSpace: "nowrap" }}>
            {right}
          </div>
        ) : null}
      </div>

      {/* Field */}
      <div style={{ minWidth: 0 }}>{children}</div>

      {/* Error ALWAYS at bottom */}
      {error ? <div style={{ marginTop: 2, color: "crimson", fontSize: 13 }}>{error}</div> : null}
    </div>
  );
}