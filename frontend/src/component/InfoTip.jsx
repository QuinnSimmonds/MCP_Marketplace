import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export default function InfoTip({ label, title, body, href, linkText }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, placement: "bottom" });

  const anchorRef = useRef(null);
  const tipRef = useRef(null);
  const closeTimer = useRef(null);

  const clearCloseTimer = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const openNow = () => {
    clearCloseTimer();
    setOpen(true);
  };

  const closeSoon = () => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  };

  const computePosition = () => {
    const anchor = anchorRef.current;
    const tip = tipRef.current;
    if (!anchor || !tip) return;

    const a = anchor.getBoundingClientRect();
    const t = tip.getBoundingClientRect();

    const margin = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    const spaceBelow = vh - a.bottom;
    const spaceAbove = a.top;
    const placeBottom = spaceBelow >= t.height + margin || spaceBelow >= spaceAbove;

    let top = placeBottom ? a.bottom + margin : a.top - t.height - margin;

    // Right-align to icon, clamp to viewport
    let left = a.right - t.width;
    left = Math.max(margin, Math.min(left, vw - t.width - margin));

    // Clamp vertically too
    top = Math.max(margin, Math.min(top, vh - t.height - margin));

    setPos({ top, left, placement: placeBottom ? "bottom" : "top" });
  };

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, title, body, href, linkText]);

  // Reposition on scroll/resize
  useEffect(() => {
    if (!open) return;

    const onScroll = () => computePosition();
    const onResize = () => computePosition();

    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;

    const onDocClick = (e) => {
      const a = anchorRef.current;
      const t = tipRef.current;
      if (!a || !t) return;

      if (a.contains(e.target) || t.contains(e.target)) return;

      setOpen(false);
    };

    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, [open]);

  // Escape closes
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <span
      ref={anchorRef}
      style={{ position: "relative", display: "inline-flex", marginLeft: 6 }}
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
    >
      <button
        type="button"
        aria-label={label}
        onMouseDown={(e) => {
          // IMPORTANT: prevent parent <label> from toggling checkbox
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        style={{
          width: 18,
          height: 18,
          borderRadius: 999,
          border: "1px solid #cfcfcf",
          background: "#fff",
          color: "#444",
          fontSize: 12,
          fontWeight: 700,
          lineHeight: "16px",
          cursor: "pointer",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 0,
        }}
      >
        i
      </button>

      {open &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            // STOP click-through to the label/text underneath
            onMouseDownCapture={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onMouseEnter={openNow}
            onMouseLeave={closeSoon}
            style={{
              position: "fixed",
              top: pos.top,
              left: pos.left,
              width: 280,
              padding: 12,
              borderRadius: 12,
              border: "1px solid #e6e6e6",
              background: "white",
              boxShadow: "0 10px 24px rgba(0, 0, 0, 0.12)",

              // Win every stacking battle + ensure clickable
              zIndex: 2147483647,
              pointerEvents: "auto",

              textAlign: "left",
            }}
          >
            {title && <div style={{ fontWeight: 700, marginBottom: 6 }}>{title}</div>}
            {body && <div style={{ fontSize: 13, lineHeight: 1.35, color: "#333" }}>{body}</div>}

            {href && (
              <div style={{ marginTop: 8 }}>
                <button
                  type="button"
                  onMouseDown={(e) => {
                    // prevent label toggle / click-through
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(href, "_blank", "noopener,noreferrer");
                  }}
                  style={{
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#111",
                    textDecoration: "underline",
                    cursor: "pointer",
                  }}
                >
                  {linkText || "Learn more"}
                </button>
              </div>
            )}
          </div>,
          document.body
        )}
    </span>
  );
}