import React, {
  useState,
  useRef,
  useEffect,
  useCallback,
  useLayoutEffect,
} from "react";
import { createPortal } from "react-dom";

export default function MultiVendorIdInput({
  width = 150,
  placeholder = "Enter Vendor ID",
  onChange,
  value = [],
  maxPanelHeight = 160,
  zIndex = 4500,
  minPanelWidth = 260,
}) {
  const triggerRef = useRef(null);
  const panelRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [items, setItems] = useState(value);
  const [coords, setCoords] = useState(null);

  const measure = useCallback(() => {
    if (!triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const panelH = 220;
    const wantBelow = r.bottom + panelH < viewportH - 8;
    const top = wantBelow ? r.bottom + 4 : r.top - panelH - 4;
    setCoords({
      top: Math.max(4, top),
      left: Math.min(
        r.left,
        window.innerWidth - Math.max(r.width, minPanelWidth) - 4
      ),
      width: r.width,
      below: wantBelow,
    });
  }, [minPanelWidth]);

  const openPanel = () => {
    setOpen(true);
  };
  const closePanel = useCallback(() => {
    setOpen(false);
    setDraft("");
  }, []);

  // Outside / escape handling
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (
        triggerRef.current &&
        !triggerRef.current.contains(e.target) &&
        panelRef.current &&
        !panelRef.current.contains(e.target)
      ) {
        closePanel();
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") closePanel();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, closePanel]);

  // Position panel on open / scroll / resize
  useLayoutEffect(() => {
    if (!open) return;
    measure();
    const onScroll = () => measure();
    const onResize = () => measure();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
    };
  }, [open, measure]);

  // Focus textarea after open
  useEffect(() => {
    if (open && panelRef.current) {
      const ta = panelRef.current.querySelector("textarea");
      if (ta) ta.focus();
    }
  }, [open]);

  // Commit tokens
  const commitTokens = useCallback(
    (text) => {
      const raw = text
        .split(/[\s,\n\r;]+/)
        .map((t) => t.trim())
        .filter(Boolean);
      if (!raw.length) return;
      const merged = Array.from(new Set([...items, ...raw]));
      setItems(merged);
      onChange && onChange(merged);
      setDraft("");
    },
    [items, onChange]
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitTokens(draft);
    } else if (e.key === "Backspace" && !draft && items.length) {
      const copy = items.slice(0, -1);
      setItems(copy);
      onChange && onChange(copy);
    }
  };

  const removeItem = (id) => {
    const copy = items.filter((v) => v !== id);
    setItems(copy);
    onChange && onChange(copy);
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? closePanel() : openPanel())}
        style={{
          width,
          height: 40,
          background: "#F4FBFF",
          border: "1px solid rgba(52,125,162,0.35)",
          borderRadius: 3,
          fontSize: 12,
          color: "#1f1f1f",
          textAlign: "left",
          padding: "6px 28px 6px 8px",
          cursor: "pointer",
          position: "relative",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {items.length === 0 && !open && (
          <span style={{ opacity: 0.6 }}>{placeholder}</span>
        )}
        {items.length > 0 && !open && (
          <span>
            {items.slice(0, 2).join(", ")}
            {items.length > 2 ? ` +${items.length - 2}` : ""}
          </span>
        )}
        {open && <span style={{ opacity: 0.55 }}>Typing IDs…</span>}
        <span
          style={{
            position: "absolute",
            right: 8,
            top: "50%",
            transform: `translateY(-50%) rotate(${open ? 180 : 0}deg)`,
            transition: "transform 140ms",
            pointerEvents: "none",
            color: "#6F8B9B",
            display: "flex",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={panelRef}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: Math.max(coords.width, minPanelWidth),
              background: "#fff",
              border: "1px solid rgba(52,125,162,0.35)",
              borderRadius: 4,
              boxShadow:
                "0 6px 18px -4px rgba(0,0,0,0.18), 0 3px 8px -2px rgba(0,0,0,0.12)",
              zIndex,
              padding: "8px 8px 10px",
              display: "flex",
              flexDirection: "column",
              gap: 6,
              maxHeight: 360,
              overflow: "hidden",
            }}
          >
            {/* Chip list */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 4,
                maxHeight: 72,
                overflowY: "auto",
              }}
            >
              {items.map((id) => (
                <span
                  key={id}
                  style={{
                    background: "#E3F2FA",
                    border: "1px solid rgba(52,125,162,0.35)",
                    borderRadius: 12,
                    padding: "2px 6px 2px 8px",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    lineHeight: 1.2,
                    fontSize: 11,
                  }}
                >
                  {id}
                  <button
                    onClick={() => removeItem(id)}
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      padding: 0,
                      lineHeight: 1,
                      fontSize: 14,
                      color: "#1f1f1f",
                    }}
                    aria-label={`Remove ${id}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              {items.length === 0 && (
                <span style={{ opacity: 0.55, fontStyle: "italic" }}>
                  No IDs added
                </span>
              )}
            </div>

            {/* Textarea input */}
            <textarea
              placeholder="Type or paste IDs (Enter / comma / space)"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={(e) => {
                if (
                  e.relatedTarget &&
                  panelRef.current &&
                  panelRef.current.contains(e.relatedTarget)
                ) {
                  return;
                }
              }}
              style={{
                width: "100%",
                height: 90,
                maxHeight: maxPanelHeight,
                padding: "6px 8px",
                fontSize: 12,
                resize: "none",
                outline: "none",
                border: "1px solid rgba(52,125,162,0.35)",
                borderRadius: 3,
                background: "#F4FBFF",
                boxSizing: "border-box",
              }}
            />

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 8,
                marginTop: 4,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  commitTokens(draft);
                  closePanel();
                }}
                style={{
                  background: "#2F79A2",
                  color: "#fff",
                  border: "none",
                  fontSize: 12,
                  padding: "6px 14px",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                Done
              </button>
              <button
                type="button"
                onClick={closePanel}
                style={{
                  background: "transparent",
                  color: "#2F79A2",
                  border: "1px solid #2F79A2",
                  fontSize: 12,
                  padding: "6px 14px",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
