import { Box, Heading, Image, Text } from "@chakra-ui/react";
import SectionHeading from "../components/SectionHeading";
const items = [
  [
    "01 / Touring",
    "Long Rides",
    "Big distances. Bigger memories.",
    "IMG_20260621_093537.jpg",
    "Adventure motorcycle on an open road",
  ],
  [
    "02 / Adventure",
    "Off-road Trails",
    "Take the road less travelled.",
    "IMG_20260607_063955_1.jpg",
    "Motorcycle adventure ride",
  ],
  [
    "03 / Community",
    "Rides & Events",
    "Meet, ride and celebrate together.",
    "IMG_20260718_092502.jpg",
    "Motorcycle ready for a journey",
  ],
];
export const Experiences = () => {
  return (
    <Box
      as="section"
      className="experiences"
      px={{ base: "6vw", md: "8vw" }}
      py={{ base: "75px", md: "105px" }}
    >
      <SectionHeading
        kicker="More than miles"
        title={"THE RIDING\nEXPERIENCE."}
        intro="Every ride has a story. Every destination brings a new perspective. Find your kind of adventure with BIKING HEROS."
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
        {items.map(([meta, title, desc, img, alt]) => (
          <Box
            key={title}
            minH={{ base: "290px", md: "330px" }}
            position="relative"
            overflow="hidden"
            bg="#222"
          >
            <Image
              src={"/assets/" + img}
              alt={alt}
              w="100%"
              h={{ base: "290px", md: "330px" }}
              objectFit="cover"
              filter="brightness(.68)"
            />
            <Box
              position="absolute"
              inset="30% 0 0"
              bgGradient="linear(to-b,transparent,black)"
            />
            <Box position="absolute" bottom="25px" left="25px" right="20px">
              <Text color="brand.yellow" letterSpacing=".2em" fontSize="9px">
                {meta}
              </Text>
              <Heading fontSize="28px" my="8px">
                {title}
              </Heading>
              <Text fontSize="12px" color="#ddd">
                {desc}
              </Text>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default Experiences;
