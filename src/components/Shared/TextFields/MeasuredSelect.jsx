import { useEffect, useRef } from "react";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Select from "@mui/material/Select";
import FormHelperText from "@mui/material/FormHelperText";

/**
 * Props:
 * - label (string)
 * - id (optional)
 * - children (MenuItem...)
 * - variant (default 'outlined')
 * - size (default 'small')
 * - fullWidth, value, onChange, helperText, etc.
 *
 * It renders a standard outlined Select and sets --label-width on the OutlinedInput root.
 */
export default function MeasuredSelect(props) {
  const {
    id: propId,
    label,
    size = "small",
    variant = "outlined",
    helperText,
    children,
    fullWidth = false,
    ...rest
  } = props;

  const id =
    propId || `measured-select-${Math.random().toString(36).slice(2, 9)}`;

  const containerRef = useRef(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const labelEl = root.querySelector(`label[for="${id}"]`);
    const inputRoot = root.querySelector(".MuiOutlinedInput-root");

    if (!inputRoot || !labelEl) {
      if (inputRoot) inputRoot.style.removeProperty("--label-width");
      return;
    }

    const setLabelWidth = () => {
      const width = Math.ceil(labelEl.scrollWidth);
      inputRoot.style.setProperty("--label-width", `${width}px`);
    };

    requestAnimationFrame(setLabelWidth);

    const ro = new ResizeObserver(() => {
      setLabelWidth();
    });
    ro.observe(labelEl);

    if (document && document.fonts) {
      document.fonts.ready
        .then(() => requestAnimationFrame(setLabelWidth))
        .catch(() => {});
    }

    return () => ro.disconnect();
  }, [label, id]);

  return (
    <div ref={containerRef} style={{ margin: 0, padding: 0 }}>
      <FormControl
        variant={variant}
        size={size}
        fullWidth={fullWidth}
        sx={{
          m: 0,
          p: 0,
          "& .MuiOutlinedInput-notchedOutline legend": {
            width: "var(--label-width, 0.01px)",
            maxWidth: "100%",
            transition: "width 120ms cubic-bezier(0.4,0,0.2,1) 0ms",
          },
        }}
      >
        <InputLabel id={`${id}-label`} htmlFor={id}>
          {label}
        </InputLabel>
        <Select labelId={`${id}-label`} id={id} label={label} {...rest}>
          {children}
        </Select>
        {helperText ? <FormHelperText>{helperText}</FormHelperText> : null}
      </FormControl>
    </div>
  );
}
