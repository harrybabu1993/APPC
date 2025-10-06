import React, {
  useState,
  useRef,
  useLayoutEffect,
  useEffect,
  useCallback,
} from "react";
import { createPortal } from "react-dom";

export default function FilterDropdown({
  options = [],
  placeholder = "Select",
  value = null,
  onChange,
  width = 180,
  maxMenuHeight = 260,
  searchPlaceholder = "Search...",
  disabled = false,
  zIndex = 4000,
}) {
  const btnRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width });
  const [query, setQuery] = useState("");

  const selected = options.find((o) => o.value === value) || null;
  const filtered = query
    ? options.filter((o) =>
        o.label.toLowerCase().includes(query.toLowerCase().trim())
      )
    : options;

  const close = useCallback(() => setOpen(false), []);
  const toggle = () => {
    if (disabled) return;
    setOpen((o) => !o);
  };

  // Position (fixed) so it layers above everything and unaffected by parent overflow
  const measure = () => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setCoords({ top: r.bottom + 2, left: r.left, width: r.width });
  };

  useLayoutEffect(() => {
    if (open) measure();
  }, [open, width]);

  useEffect(() => {
    if (!open) return;
    const onScroll = () => measure();
    const onResize = () => measure();
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onResize);
    const onDocClick = (e) => {
      if (
        btnRef.current &&
        !btnRef.current.contains(e.target) &&
        !(menuRef.current && menuRef.current.contains(e.target))
      ) {
        close();
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") close();
    });
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("mousedown", onDocClick);
    };
  }, [open, close]);

  const menuRef = useRef(null);

  const selectValue = (v) => {
    if (onChange) onChange(v);
    close();
  };

  return (
    <>
      <button
        type="button"
        ref={btnRef}
        onClick={toggle}
        disabled={disabled}
        style={{
          width,
          height: 34,
          // match existing input look
          background: "#F4FBFF",
          border: "1px solid rgba(52,125,162,0.35)",
          borderRadius: 3,
          fontSize: 12,
          color: "#1f1f1f",
          padding: "6px 28px 6px 8px",
          textAlign: "left",
          position: "relative",
          cursor: disabled ? "not-allowed" : "pointer",
          lineHeight: "20px",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {selected ? (
          selected.label
        ) : (
          <span style={{ opacity: 0.6 }}>{placeholder}</span>
        )}
        <span
          style={{
            position: "absolute",
            right: 8,
            top: "50%",
            transform: "translateY(-50%)",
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
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
              background: "#fff",
              border: "1px solid rgba(52,125,162,0.35)",
              borderRadius: 4,
              boxShadow:
                "0 4px 10px -2px rgba(0,0,0,0.12), 0 2px 4px -1px rgba(0,0,0,0.08)",
              zIndex,
              fontSize: 12,
              display: "flex",
              flexDirection: "column",
              maxHeight: maxMenuHeight + 42, // search + list
            }}
          >
            <div
              style={{
                padding: "6px 8px",
                borderBottom: "1px solid rgba(52,125,162,0.25)",
                background: "#F4FBFF",
              }}
            >
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                style={{
                  width: "100%",
                  fontSize: 12,
                  padding: "4px 6px",
                  border: "1px solid rgba(52,125,162,0.35)",
                  borderRadius: 3,
                  background: "#fff",
                  outline: "none",
                }}
              />
            </div>
            <div
              style={{
                overflowY: "auto",
                maxHeight: maxMenuHeight,
              }}
            >
              {filtered.length === 0 && (
                <div
                  style={{
                    padding: "8px 10px",
                    color: "#666",
                    fontStyle: "italic",
                  }}
                >
                  No results
                </div>
              )}
              {filtered.map((opt) => {
                const isSel = opt.value === value;
                return (
                  <div
                    key={opt.value}
                    onClick={() => selectValue(opt.value)}
                    style={{
                      padding: "6px 10px",
                      cursor: "pointer",
                      background: isSel ? "#E3F2FA" : "transparent",
                      fontWeight: isSel ? 600 : 400,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      userSelect: "none",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <span
                      style={{
                        flex: 1,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                      }}
                    >
                      {opt.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
