import  { useEffect, useId, useRef } from "react";
import TextField from "@mui/material/TextField";


export default function MeasuredTextField(props) {
  const {
    id: propId,
    label,
    InputLabelProps = {},
    variant = "outlined",
    size = "small",
    ...rest
  } = props;

  const reactId = useId();
  const id =
    propId ||
    `measured-textfield-${reactId || Math.random().toString(36).slice(2, 9)}`;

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

    const measureAndSet = () => {
      const width = Math.ceil(labelEl.scrollWidth);
      inputRoot.style.setProperty("--label-width", `${width}px`);
    };

    requestAnimationFrame(measureAndSet);

    const ro = new ResizeObserver(() => {
      measureAndSet();
    });
    ro.observe(labelEl);

    if (document && document.fonts) {
      document.fonts.ready
        .then(() => requestAnimationFrame(measureAndSet))
        .catch(() => {});
    }

    return () => {
      ro.disconnect();
    };
  }, [label, id]);

  return (
    <div ref={containerRef}>
      <TextField
        id={id}
        label={label}
        variant={variant}
        size={size}
        InputLabelProps={{ ...InputLabelProps }}
        {...rest}
      />
    </div>
  );
}
