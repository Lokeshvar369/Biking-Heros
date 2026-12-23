import { Box, Heading, Text } from "@chakra-ui/react";
export const SectionHeading = ({ kicker, title, intro }) => {
  return (
    <Box
      display="flex"
      alignItems="end"
      justifyContent="space-between"
      gap="25px"
      mb="42px"
      flexDirection={{ base: "column", md: "row" }}
    >
      <Box w="full">
        <Text
          color="brand.red"
          fontSize="10px"
          letterSpacing=".25em"
          textTransform="uppercase"
          fontWeight="800"
        >
          {kicker}
        </Text>
        <Heading
          whiteSpace="pre-line"
          fontSize={{ base: "36px", md: "5.5vw", lg: "70px" }}
          lineHeight=".95"
          letterSpacing="-.06em"
          mt="14px"
        >
          {title}
        </Heading>
      </Box>
      <Text color="brand.muted" maxW="390px" fontSize="14px" lineHeight="1.8">
        {intro}
      </Text>
    </Box>
  );
}

export default SectionHeading;
