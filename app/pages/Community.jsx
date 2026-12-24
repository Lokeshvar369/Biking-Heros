import { Box, Button, Heading, Text } from "@chakra-ui/react";
export const Community = () => {
  return (
    <Box
      as="section"
      className="community  "
      px={{ base: "6vw", md: "8vw" }}
      py={{ base: "75px", md: "105px" }}
      textAlign="center"
      bgGradient="linear(to-r,#0b0b0b,#171111)"
      borderTop="1px solid"
      borderBottom="1px solid"
      borderColor="brand.line"
    >
      <Text color="brand.red" fontSize="18px" letterSpacing=".25em">
        Your people are out there
      </Text>
      <Heading
        fontSize={{ base: "42px", md: "7vw", lg: "88px" }}
        letterSpacing="2px"
        lineHeight="100%"
        my="18px"
      >
        THE ROAD IS BETTER
        <br />
        <Text as="span" color="brand.red">
          TOGETHER.
        </Text>
      </Heading>
      <Text
        color="brand.muted"
        maxW="560px"
        mx="auto"
        my="20px"
        mb="30px"
        lineHeight="1.8"
        fontSize="14px"
      >
        Whether you ride every weekend or are planning your first big trip,
        there's a place for you in the BIKING HEROS community.
      </Text>
      <Button
        as="a"
        href="https://www.instagram.com/"
        target="_blank"
        rel="noopener noreferrer"
        bg="brand.red"
        color="white"
        borderRadius="24px"
        px="23px"
        py="25px"
        fontSize="11px"
        letterSpacing=".12em"
        _hover={{ bg: "brand.yellow", color: "brand.black" }}
      >
        Join the community ↗
      </Button>
    </Box>
  );
}

export default Community;
