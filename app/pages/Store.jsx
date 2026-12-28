import { Box, Text } from "@chakra-ui/react";

export const Store = () => {
  return (
    <Box
      className="admin-dashboard"
      as="section"
      bg="brand.panel"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px="4"
    >
      <Box bg="brand.black" p="4" border="1px solid" borderColor="brand.white">
        <Box as="h1" fontSize="xl" fontWeight="bold">{"Welcome to our Biking Store."}</Box>
      </Box>
    </Box>
  );
};

export default Store;
