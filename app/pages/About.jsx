import { Box, Grid, Heading, Text } from "@chakra-ui/react";
const stats = [
  ["ONE", "Brotherhood"],
  ["∞", "Open roads"],
  ["100%", "Passion"],
];
export const About = () => {
  return (
    <Box
      as="section"
      className="about"
      templateColumns={{ base: "1fr", md: "1fr 1fr" }}
      minH="520px"
      bg="brand.panel"
    >
      <Box
        minH={{ base: "300px", md: "420px" }}
        bgImage="url('/assets/IMG_20260614_103144.jpg')"
        bgPosition="center"
        bgSize="cover"
        role="img"
        aria-label="Adventure road at dusk"
      />
      <Box
        px={{ base: "7vw", md: "8%" }}
        py={{ base: "50px", md: "70px" }}
        display="flex"
        flexDirection="column"
        justifyContent="center"
      >
        <Text
          color="brand.red"
          fontSize="10px"
          letterSpacing=".25em"
          fontWeight="800"
        >
          Who we are
        </Text>
        <Heading
          fontSize={{ base: "40px", md: "5vw", lg: "66px" }}
          my="14px"
          lineHeight=".95"
        >
          UNITED BY
          <br />
          THE ROAD.
        </Heading>
        <Text color="brand.muted" lineHeight="1.8" fontSize="14px" maxW="470px">
          BIKING HEROS is a motorcycle touring and adventure-riding community
          built around long-distance journeys, off-road trails, mountain passes
          and coastal roads. We ride to explore, connect and make every
          kilometre count.
        </Text>
        <Text
          color="brand.muted"
          lineHeight="1.8"
          fontSize="14px"
          mt="12px"
          maxW="470px"
        >
          From weekend trail rides to the Ladakh Circuit and South India Coastal
          Ride, we show up for the journey — and for each other.
        </Text>
        <Grid
          templateColumns="repeat(3,1fr)"
          gap="20px"
          mt="30px"
          pt="25px"
          borderTop="1px solid"
          borderColor="brand.line"
        >
          {stats.map(([v, l]) => (
            <Box key={l}>
              <Heading fontSize="28px" color="brand.yellow">
                {v}
              </Heading>
              <Text fontSize="10px" letterSpacing=".15em" color="brand.muted">
                {l}
              </Text>
            </Box>
          ))}
        </Grid>
      </Box>
    </Box>
  );
};

export default About;
