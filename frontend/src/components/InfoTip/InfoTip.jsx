import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./InfoTip.module.css";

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
      className={styles.anchor}
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
    >
      <button
        type="button"
        aria-label={label}
        className={styles.trigger}
        onMouseDown={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        i
      </button>

      {open &&
        createPortal(
          <div
            ref={tipRef}
            role="tooltip"
            onMouseDownCapture={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onMouseEnter={openNow}
            onMouseLeave={closeSoon}
            className={styles.tooltip}
            style={{ position: "fixed", top: pos.top, left: pos.left }}
          >
            {title && <div className={styles.title}>{title}</div>}
            {body && <div className={styles.body}>{body}</div>}

            {href && (
              <div className={styles.linkRow}>
                <button
                  type="button"
                  className={styles.link}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    window.open(href, "_blank", "noopener,noreferrer");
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
