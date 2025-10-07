import React, { useRef, useState, useEffect } from "react";
import { Box, useTheme, useMediaQuery } from "@mui/material";

export default function FlipHeader({
  flipped = false,
  height,
  front,
  back,
  duration = 250,
  autoHeight = false,
  flipAxis = "x",
  flipAngle = 180,
  reverse = false,
}) {
  const frontRef = useRef(null);
  const backRef = useRef(null);
  const [dynH, setDynH] = useState(height || 0);

  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down("md"));
  const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));
  const isMediumLaptop = useMediaQuery(theme.breakpoints.between("md", "lg"));

  useEffect(() => {
    if (!autoHeight && height) {
      setDynH(height);
      return;
    }
    const activeEl = flipped ? backRef.current : frontRef.current;
    if (!activeEl) return;
    const newH = Math.max(activeEl.scrollHeight, 0);
    setDynH(newH);
  }, [flipped, front, back, height, autoHeight]);

  useEffect(() => {
    if (!autoHeight && height) return;
    const ro = new ResizeObserver(() => {
      const activeEl = flipped ? backRef.current : frontRef.current;
      if (activeEl) setDynH(activeEl.scrollHeight);
    });
    if (frontRef.current) ro.observe(frontRef.current);
    if (backRef.current) ro.observe(backRef.current);
    return () => ro.disconnect();
  }, [flipped, autoHeight, height]);

  const h = autoHeight || !height ? dynH : height;
  const inflationFactor =
    typeof h === "number"
      ? isSmall
        ? 2.2
        : isTablet
        ? 1.8
        : isMediumLaptop
        ? 1.4
        : 1.1
      : 1;
  const inflatedH = typeof h === "number" ? Math.ceil(h * inflationFactor) : h;

  const axis = flipAxis === "y" ? "Y" : "X";
  const angle = typeof flipAngle === "number" ? flipAngle : 180;
  const signedAngle = reverse ? -angle : angle;

  return (
    <div
      style={{
        position: "relative",
        perspective: "1200px",
        height: inflatedH,
        transition: `height ${duration}ms ease`,
      }}
    >
      <div
        style={{
          width: "100%",
          inset: 0,
          transformStyle: "preserve-3d",
          transition: `transform ${duration}ms ease`,
          transform: `rotate${axis}(${flipped ? signedAngle : 0}deg)`,
        }}
      >
        <div
          ref={frontRef}
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
          }}
        >
          {front}
        </div>
        <div
          ref={backRef}
          style={{
            position: "absolute",
            inset: 0,
            backfaceVisibility: "hidden",
            transform: `rotate${axis}(${signedAngle}deg)`,
          }}
        >
          {back}
        </div>
      </div>
    </div>
  );
}
