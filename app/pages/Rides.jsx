import { Box, Heading, Image, Link, Text } from "@chakra-ui/react";
import SectionHeading from "../components/SectionHeading";
const rides = [
  [
    "High-altitude expedition",
    "Ladakh Circuit",
    "Mountain passes, dramatic landscapes and the unforgettable spirit of Himalayan touring.",
    "IMG_20260126_102255509.jpg",
    "Motorcycle touring on a mountain road",
    "Explore the journey ↗",
  ],
  [
    "Coastal expedition",
    "South India Coastal Ride",
    "Follow the coastline, discover new places and collect stories from the road.",
    "IMG_20260517_101034.jpg",
    "Motorcycle adventure ride",
    "Explore the journey ↗",
  ],
  [
    "Trail riding · Group events",
    "Off-road & Club Events",
    "Weekend escapes, trail challenges, rider meets and community celebrations.",
    "IMG_20260614_065319.jpg",
    "Motorcycle off-road adventure",
    "Ride with us ↗",
  ],
];

export const Rides = () => {
  return (
    <Box
      as="section"
      className="rides"
      px={{ base: "6vw", md: "8vw" }}
      py={{ base: "75px", md: "105px" }}
    >
      <SectionHeading
        kicker="Pick your next horizon"
        title={"THE RIDE\nDIARIES."}
        intro="From the high Himalayas to the southern coastline, these are the journeys and events that bring our riding community together."
      />
      <Box
        display="grid"
        gridTemplateColumns={{
          base: "1fr",
          sm: "repeat(2,1fr)",
          lg: "repeat(3,1fr)",
        }}
        gap="14px"
      >
        {rides.map(([meta, title, desc, img, alt, cta]) => (
          <Box
            key={title}
            bg="#121212"
            border="1px solid"
            borderColor="brand.line"
          >
            <Image
              src={"/assets/" + img}
              alt={alt}
              w="100%"
              h="220px"
              objectFit="cover"
            />
            <Box p="22px">
              <Text fontSize="9px" letterSpacing=".18em" color="brand.yellow">
                {meta}
              </Text>
              <Heading fontSize="23px" mt="12px" mb="8px">
                {title}
              </Heading>
              <Text
                fontSize="12px"
                color="brand.muted"
                lineHeight="1.7"
                minH="42px"
              >
                {desc}
              </Text>
              <Link
                href="#join"
                display="inline-block"
                mt="14px"
                fontSize="10px"
                letterSpacing=".15em"
                color="brand.red"
                fontWeight="800"
              >
                {cta}
              </Link>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default Rides;
