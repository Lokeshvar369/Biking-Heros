const Button = {
  baseStyle: {
    fontWeight: "bold",
    borderRadius: "full",
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    transition: "all 0.25s ease",
    _focusVisible: {
      boxShadow: "0 0 0 3px rgba(227, 38, 46, 0.4)",
    },
  },

  variants: {
    primary: {
      bg: "brand.red",
      color: "white",
      _hover: {
        bg: "#c91f27",
        transform: "translateY(-2px)",
        boxShadow: "redGlow",
      },
      _active: {
        transform: "translateY(0)",
      },
    },

    secondary: {
      bg: "brand.yellow",
      color: "brand.black",
      _hover: {
        bg: "#e5b900",
        transform: "translateY(-2px)",
      },
    },

    outline: {
      bg: "transparent",
      color: "white",
      border: "1px solid",
      borderColor: "brand.line",
      _hover: {
        bg: "brand.surface",
        borderColor: "brand.red",
      },
    },

    ghost: {
      bg: "transparent",
      color: "brand.red",
      _hover: {
        bg: "rgba(227,38,46,0.1)",
      },
    },
  },

  sizes: {
    sm: {
      h: "36px",
      px: 4,
      fontSize: "xs",
    },

    md: {
      h: "46px",
      px: 6,
      fontSize: "sm",
    },

    lg: {
      h: "54px",
      px: 8,
      fontSize: "sm",
    },
  },

  defaultProps: {
    variant: "primary",
    size: "md",
  },
};

export default Button;
