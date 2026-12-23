import { Box, Button, Heading, Text, VStack, HStack } from "@chakra-ui/react";
const btn = {
  bg: "brand.red",
  color: "white",
  border: "1px solid",
  borderColor: "brand.red",
  borderRadius: 0,
  px: "23px",
  py: "25px",
  fontSize: "11px",
  letterSpacing: ".12em",
  textTransform: "uppercase",
  fontWeight: "800",
  _hover: {
    bg: "brand.red",
    borderColor: "brand.red",
    color: "brand.white",
  },
};
export const Home = () => {
  return (
    <Box
      className="homepage"
      as="section"
      minH={{ base: "690px", md: "760px" }}
      h="100vh"
      maxH="950px"
      position="relative"
      display="flex"
      alignItems="flex-end"
      px={{ base: "6vw", md: "8vw" }}
      pb={{ base: "85px", md: "105px" }}
      bgImage="linear-gradient(90deg,rgba(0,0,0,.83),rgba(0,0,0,.2) 68%),linear-gradient(0deg,#090909 0%,transparent 55%),url('/assets/IMG_20251209_075944267.jpg')"
      bgPosition={{ base: "58% center", md: "center 48%" }}
      bgSize="cover"
    >
      <VStack
        align="start"
        spacing={0}
        position="relative"
        zIndex={1}
        maxW="850px"
      >
        <Text
          color="brand.yellow"
          fontSize="11px"
          letterSpacing=".3em"
          textTransform="uppercase"
          fontWeight="800"
        >
          The road is our playground · Est. by riders
        </Text>
        <Heading
          fontSize={{ base: "65px", sm: "10vw", md: "10vw", xl: "138px" }}
          lineHeight=".84"
          letterSpacing="-.075em"
          my="24px"
          fontWeight="950"
        >
          RIDE SAFE.
          <Text as="span" display="block" color="brand.red">
            STAY SAFE.
          </Text>
        </Heading>
        <Text maxW="520px" color="#d1d1d1" lineHeight="1.7" fontSize="16px">
          Not just a riding club. A brotherhood built on open roads, shared
          stories and the freedom to go further.
        </Text>
        <HStack mt="32px" spacing="14px" flexWrap="wrap">
          <Button
            as="a"
            href="#about"
            {...btn}
            bg="transparent"
            borderColor="whiteAlpha.500"
            borderRadius="24px"
          >
            Explore Our Rides
          </Button>
          <Button
            as="a"
            href="#about"
            {...btn}
            bg="transparent"
            borderColor="whiteAlpha.500"
            borderRadius="24px"
          >
            Discover the tribe
          </Button>
        </HStack>
      </VStack>
      <Text
        display={{ base: "none", lg: "block" }}
        position="absolute"
        right="7vw"
        bottom="115px"
        zIndex={1}
        writingMode="vertical-rl"
        color="whiteAlpha.600"
        fontSize="10px"
        letterSpacing=".25em"
      >
        Ride together · Go further · Stay wild
      </Text>
    </Box>
  );
}

export default Home;
