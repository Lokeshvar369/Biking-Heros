import { Box, Flex, Link, Text } from "@chakra-ui/react";
import useCurrentYear from "../hooks/useCurrentYear";

export const Footer = () => {
  const year = useCurrentYear();
  return (
    <Flex
      as="footer"
      h={{ base: "66px", md: "76px" }}
      px={{ base: "5vw", md: "6vw" }}
      align="center"
      justify="space-between"
      borderBottom="1px solid"
      borderColor="whiteAlpha.100"
      bg="#090909ed"
    >
      <Text>© {year} BIKING HEROS. ALL RIGHTS RESERVED.</Text>
      <Text> Ride Safe. Stay Safe.</Text>
    </Flex>
  );
}

export default Footer;
