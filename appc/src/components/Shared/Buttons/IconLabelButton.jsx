import React from "react";
import { ButtonBase, Box, Typography, Stack } from "@mui/material";

/**
 
 * Props:
 * - label: string | ReactNode
 * - Icon: MUI Icon component (e.g., AddRounded) OR provide `icon` ReactNode
 * - icon: ReactNode (optional). If provided, takes precedence over Icon
 * - variant: 'filled' | 'outlined' (default 'filled')
 * - color: MUI color key from theme palette (default 'primary')
 * - size: 'sm' | 'md' | 'lg' (default 'md')
 * - disabled: boolean
 * - onClick: () => void
 * - sx: sx overrides for root
 */
const SIZES = {
  sm: { side: 30, icon: 22, gap: 0, font: 10, lines: 2 },
  md: { side: 45, icon: 24, gap: 0, font: 10, lines: 2 },
  lg: { side: 55, icon: 36, gap: 0, font: 14, lines: 2 },
};

const IconLabelButton = ({
  label = "Label",
  Icon = null,
  icon,
  variant = "filled",
  color = "primary",
  size = "md",
  disabled = false,
  onClick,
  sx,
  ...rest
}) => {
  const sizeCfg = SIZES[size] ?? SIZES.md;

  return (
    <ButtonBase
      aria-label={typeof label === "string" ? label : undefined}
      disabled={disabled}
      onClick={onClick}
      focusRipple
      sx={(theme) => {
        const palette = theme.palette[color] || theme.palette.primary;
        const main =
          variant === "outlined" ? theme.palette.text.primary : palette.main;
        const hover = palette.dark || palette.main;
        const active = palette.dark || palette.main;
        return {
          borderRadius: 2,
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: sizeCfg.gap,
          width: sizeCfg.side,
          height: sizeCfg.side,
          userSelect: "none",
          color: disabled ? theme.palette.text.disabled : main,
          transition: "color 120ms ease, opacity 80ms ease",
          opacity: disabled ? 0.5 : 1,
          cursor: disabled ? "default" : "pointer",
          "&:hover": !disabled ? { color: hover } : undefined,
          "&:active": !disabled ? { color: active, opacity: 0.9 } : undefined,
          overflow: "visible",
          ...sx,
        };
      }}
      {...rest}
    >
      <Box
        className="ilb-icon"
        sx={{
          lineHeight: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          maxWidth: "100%",
        }}
      >
        {icon ? (
          React.cloneElement(icon, { style: { fontSize: sizeCfg.icon } })
        ) : Icon ? (
          <Icon sx={{ fontSize: sizeCfg.icon }} />
        ) : null}
      </Box>
      <Typography
        className="ilb-label"
        sx={{
          fontSize: sizeCfg.font,
          fontWeight: 600,
          color: "currentColor",
          lineHeight: 1.25,
          mt: 0.25,
          transition: "color 120ms ease",
          textAlign: "center",
          px: 0.5,
          width: "100%",
          whiteSpace: "normal",
          wordBreak: "break-word",
          display: "-webkit-box",
          WebkitLineClamp: (sizeCfg.lines || 2).toString(),
          WebkitBoxOrient: "vertical",
          overflow: "visible",
        }}
      >
        {label}
      </Typography>
    </ButtonBase>
  );
};

export default IconLabelButton;

/**
 * IconLabelButtonGroup
 * Simple horizontal grouping for IconLabelButtons with shared sizing and spacing.
 * Props:
 * - size: 'sm' | 'md' | 'lg' (applied to children if they don't override)
 * - spacing: MUI spacing unit (default 1.5)
 * - divider: boolean - if true, render a subtle vertical divider between buttons
 */

export const IconLabelButtonGroup = ({
  children,
  size = "md",
  spacing = 1.5,
  divider = false,
  sx,
  ...rest
}) => {
  const items = React.Children.toArray(children).filter(Boolean);
  const withSize = items.map((child, idx) => {
    if (React.isValidElement(child) && child.type === IconLabelButton) {
      const hasSize = child.props.size != null;
      child = hasSize ? child : React.cloneElement(child, { size });
    }
    return (
      <React.Fragment key={idx}>
        {child}
        {divider && idx < items.length - 1 ? (
          <Box
            aria-hidden
            sx={{
              width: 1,
              alignSelf: "stretch",
              bgcolor: "divider",
              mx: spacing,
              opacity: 0.6,
            }}
          />
        ) : !divider && idx < items.length - 1 ? (
          <Box sx={{ width: spacing * 8 }} />
        ) : null}
      </React.Fragment>
    );
  });

  return (
    <Stack direction="row" alignItems="center" sx={sx} {...rest}>
      {withSize}
    </Stack>
  );
};
