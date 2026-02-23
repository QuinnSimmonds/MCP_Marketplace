import React from "react";

export default function Button({
  children,
  type = "button",
  variant = "primary",
  disabled = false,
  onClick,
  style = {},
}) {

  const colors = {
    primary: {
      bg: "#111",
      text: "#fff",
      border: "#111",
    },
    secondary: {
      bg: "#fff",
      text: "#111",
      border: "#cfcfcf",
    },
    danger: {
      bg: "#dc2626",
      text: "#fff",
      border: "#dc2626",
    },
  };

  const c = colors[variant];

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      style={{
        padding: "10px 18px",
        borderRadius: 12,
        border: `1px solid ${c.border}`,
        background: disabled ? "#e5e5e5" : c.bg,
        color: disabled ? "#777" : c.text,
        fontWeight: 700,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all .15s ease",
        ...style,
      }}
    >
      {children}
    </button>
  );
}