import { inputStyleUnderlined, themeQuartz } from "ag-grid-community";

export const gridTheme = themeQuartz.withPart(inputStyleUnderlined).withParams({
  headerFontSize: 12,
  fontSize: 12,
  foregroundColor: "#242425ff",
  backgroundColor: "#f8f9ffff",
  borderRadius: 0,
  wrapperBorderRadius: 0,
  wrapperBorder: "none",
  headerBackgroundColor: "#DDEAEF",
  headerHeight: 30,
  headerRowBorder: "none",
  rowHeight: 30,

  tooltipBackgroundColor: "#bde3f9ff",
  tooltipTextColor: "#131212ff",

  inputHeight: 30,
  inputBackgroundColor: "#212c4d",
  inputTextColor: "#fff",
  inputFocusBorder: {
    color: "#6c72ff",
    style: "solid",
    width: 1,
  },
});
