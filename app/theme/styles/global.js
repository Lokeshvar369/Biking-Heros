const global = {
  "html, body": {
    margin: 0,
    padding: 0,
    width: "100%",
    minHeight: "100%",
    scrollBehavior: "smooth",
    background: "brand.black",
  },

  body: {
    fontFamily: "body",
    background: "background.primary",
    color: "text.primary",
    overflowX: "hidden",
    WebkitFontSmoothing: "antialiased",
    MozOsxFontSmoothing: "grayscale",
  },

  "*, *::before, *::after": {
    boxSizing: "border-box",
  },

  "::selection": {
    background: "brand.red",
    color: "white",
  },

  "img, video": {
    maxWidth: "100%",
  },

  "button, input, textarea, select": {
    font: "inherit",
  },

  "a": {
    color: "inherit",
    textDecoration: "none",
  },

  "::-webkit-scrollbar": {
    width: "8px",
  },

  "::-webkit-scrollbar-track": {
    background: "brand.black",
  },

  "::-webkit-scrollbar-thumb": {
    background: "brand.line",
    borderRadius: "full",
  },

  "::-webkit-scrollbar-thumb:hover": {
    background: "brand.red",
  },
};

export default global;
