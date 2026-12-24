import { Box, Button, Heading, Text, VStack, HStack } from "@chakra-ui/react";
const primarybtn = {
  bg: "brand.red",
  color: "white",
  border: "1px solid",
  borderColor: "brand.red",
  borderRadius: "24px",
  px: "23px",
  py: "25px",
  fontSize: "18px",
  letterSpacing: ".12em",
  _hover: {
    bg: "brand.transparent",
    borderColor: "brand.white",
    color: "brand.white",
  },
};

const secondarybtn = {
  bg: "brand.transparent",
  color: "white",
  border: "1px solid",
  borderColor: "brand.white",
  borderRadius: "24px",
  px: "23px",
  py: "25px",
  fontSize: "18px",
  letterSpacing: ".12em",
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
      minH={{ base: "", md: "760px" }}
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
          color="brand.red"
          fontSize="18px"
          letterSpacing="2px"
          fontWeight="semibold"
          pl="5px"
        >
          The road is our playground · Est. by riders
        </Text>

        <Text
          as="h1"
          fontSize={{ base: "65px", sm: "10vw", md: "10vw", xl: "138px" }}
          lineHeight=".84"
          my="24px"
          fontWeight="950"
        >
          RIDE SAFE.
          <Text color="brand.red">STAY SAFE.</Text>
        </Text>

        <Text maxW="520px" color="#d1d1d1" lineHeight="1.7" fontSize="16px">
          Not just a riding club. A brotherhood built on open roads, shared
          stories and the freedom to go further.
        </Text>
        <HStack mt="32px" spacing="14px" flexWrap="wrap">
          <Button href="#about" {...primarybtn}>
            Explore Our Rides
          </Button>
          <Button href="#about" {...secondarybtn}>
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
        style={{ writingMode: "vertical-rl" }}
        color="whiteAlpha.600"
        fontSize="12px"
        letterSpacing=".25em"
      >
        Ride together · Go further · Stay wild
      </Text>
    </Box>
  );
};

export default Home;
