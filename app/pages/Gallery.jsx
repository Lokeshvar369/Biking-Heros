import { Box, Image } from "@chakra-ui/react";
import SectionHeading from "../components/SectionHeading";
const photos = [
  "IMG_20251209_075944267.jpg",
  "IMG_20260126_102255509.jpg",
  "IMG_20260403_080005.jpg",
  "IMG_20260403_111253.jpg",
  "IMG_20260517_101034.jpg",
  "IMG_20260607_063955_1.jpg",
  "IMG_20260614_065319.jpg",
  "IMG_20260614_103144.jpg",
  "IMG_20260621_093537.jpg",
  "IMG_20260711_104303.jpg",
  "IMG_20260718_092502.jpg",
  "IMG_20260718_134616.jpg",
  "IMG_20260718_134619.jpg",
  "IMG_20260813_014820.jpg",
  "IMG_20260829_105154.jpg",
  "IMG_20260829_112417.jpg",
  "IMG_20260829_131914.jpg",
];
export const Gallery = () => {
  return (
    <Box
      as="section"
      className="gallery"
      px={{ base: "6vw", md: "8vw" }}
      py={{ base: "75px", md: "105px" }}
    >
      <SectionHeading
        kicker="Captured on the move"
        title={"ROAD\nFRAME."}
        intro="A visual journal of the people, places and moments that make every ride unforgettable."
      />
      <Box
        display="grid"
        gridTemplateColumns="repeat(4,minmax(0,1fr))"
        gridAutoRows={{ base: "145px", sm: "180px", md: "230px" }}
        gap="12px"
        sx={{
          "@media(max-width:520px)": {
            gridTemplateColumns: "repeat(2,minmax(0,1fr))",
          },
        }}
      >
        {photos.map((photo, i) => (
          <Image
            key={photo}
            src={"/assets/" + photo}
            alt={`BIKING HEROS ride photograph ${i + 1}`}
            loading="lazy"
            w="100%"
            h="100%"
            objectFit="cover"
            filter="grayscale(25%)"
            transition="filter .3s"
            _hover={{ filter: "grayscale(0)" }}
            gridColumn={i === 0 ? "span 2" : undefined}
            gridRow={i === 0 ? { base: "auto", md: "span 2" } : undefined}
          />
        ))}
      </Box>
    </Box>
  );
}

export default Gallery;
