import { extendTheme } from "@chakra-ui/react";

// Foundations
import colors from "./foundations/colors"
import sizes from "./foundations/sizes";

// Styles
import global from "./styles/global";

const theme = extendTheme({
  colors,
  sizes,

  styles: {
    global: {
      ...global
    },
  }
});

export default theme;
