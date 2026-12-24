import { Box, Grid, Heading, Text, Image, VStack } from "@chakra-ui/react";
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
      bg="brand.panel"
    >
      <Box display="flex" flexDirection="row" justifyContent="space-between">
        <Image
          src="/assets/IMG_20260614_103144.jpg"
          alt="About BIKING HEROS"
          role="img"
          width="25%"
          marginLeft="6%"
        />
        <VStack
          pr={"8%" }
          pt={"80px"}
        >
          <Text
            color="brand.red"
            fontSize="18px"
            letterSpacing="2px"
            fontWeight="semibold"
          >
            Who we are
          </Text>
          <Heading
            fontSize={"66px" }
            lineHeight=".95"
          >
            UNITED BY
            <br />
            THE ROAD.
          </Heading>
          <Text
            color="brand.muted"
            lineHeight="1.8"
            fontSize="14px"
            maxW="470px"
          >
            BIKING HEROS is a motorcycle touring and adventure-riding community
            built around long-distance journeys, off-road trails, mountain
            passes and coastal roads. We ride to explore, connect and make every
            kilometre count.
          </Text>
          <Text
            color="brand.muted"
            lineHeight="1.8"
            fontSize="14px"
            mt="12px"
            maxW="470px"
          >
            From weekend trail rides to the Ladakh Circuit and South India
            Coastal Ride, we show up for the journey — and for each other.
          </Text>
          <Grid
            width="100%"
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
        </VStack>
      </Box>
    </Box>
  );
};

export default About;
