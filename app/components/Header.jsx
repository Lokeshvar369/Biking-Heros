import { Flex, Link, Text } from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";

const links = [
  ["Our Story", "/about"],
  ["Experiences", "/experiences"],
  ["Journeys", "/rides"],
  ["Gallery", "/gallery"],
];

export const Header = () => {
  return (
    <Flex
      as="header"
      position="absolute"
      top="0"
      left="0"
      right="0"
      zIndex="5"
      h={{ base: "66px", md: "76px" }}
      px={{ base: "5vw", md: "6vw" }}
      align="center"
      justify="space-between"
      borderBottom="1px solid"
      borderColor="whiteAlpha.100"
      bg="#090909ed"
    >
      <Link as={RouterLink} to="/" _hover={{ textDecoration: "none" }}>
        <Text
          as="span"
          fontWeight="950"
          letterSpacing={".07em"}
          fontSize={"32px"}
        >
          BIKING{" "}
          <Text as="span" color="brand.red">
            HEROS
          </Text>
        </Text>
      </Link>

      <Flex as="nav" display={{ base: "none", md: "flex" }} gap="30px">
        {links.map(([label, path]) => (
          <Link
            key={path}
            as={RouterLink}
            to={path}
            fontSize="12px"
            letterSpacing=".13em"
            textTransform="uppercase"
            color="#ddd"
            _hover={{ color: "brand.white" }}
          >
            {label}
          </Link>
        ))}
      </Flex>

      <Link
        as={RouterLink}
        to="/community"
        border="1px solid"
        borderRadius="24px"
        borderColor="brand.red"
        px="18px"
        py="12px"
        fontSize="11px"
        letterSpacing=".14em"
        textTransform="uppercase"
        _hover={{ bg: "brand.red" }}
      >
        Join the Tribe ↗
      </Link>
    </Flex>
  );
};

export default Header;
