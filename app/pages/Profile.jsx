import React from "react";
import {
  Avatar,
  Badge,
  Box,
  Button,
  Divider,
  Flex,
  Grid,
  GridItem,
  Heading,
  HStack,
  Text,
  VStack,
  Spinner,
} from "@chakra-ui/react";
import { useAuth } from "../context/AuthContext";
import EditProfile from "./EditProfile";
import ChangePassword from "./ChangePassword";

const Profile = () => {
  const { user, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <Flex justify="center" align="center" minH="60vh">
        <Spinner size="xl" />
      </Flex>
    );
  }

  if (!user) {
    return (
      <Flex justify="center" align="center" minH="60vh">
        <Text>Please log in to view your profile.</Text>
      </Flex>
    );
  }

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const profileFields = [
    { label: "Full Name", value: user.fullName },
    { label: "Username", value: user.username },
    { label: "Email Address", value: user.email },
    {
      label: "Designation",
      value: user.role === "ADMIN" ? "Administrator" : "Member",
    },
    {
      label: "Member Since",
      value: formatDate(user.createdAt),
    },
  ];

  return (
    <Box maxW="1000px" mx="auto" px={5} py={10}>
      <VStack align="stretch" spacing={6}>
        <Box>
          <Heading size="xl">My Profile</Heading>
        </Box>

        <Box
          p={{ base: 5, md: 8 }}
          borderRadius="xl"
          borderWidth="1px"
          shadow="sm"
        >
          <Flex
            direction={{ base: "column", sm: "row" }}
            align={{ base: "center", sm: "center" }}
            gap={5}
          >
            <Avatar
              size="2xl"
              name={user?.fullName}
              src={user?.profileImage || undefined}
            />

            <Box textAlign={{ base: "center", sm: "left" }}>
              <Heading size="lg">{user.fullName}</Heading>
              <Text color="gray.500" mt={1}>
                @{user.username}
              </Text>

              <HStack mt={3} justify={{ base: "center", sm: "flex-start" }}>
                <Badge
                  colorScheme={user.role === "ADMIN" ? "purple" : "orange"}
                  px={3}
                  py={1}
                  borderRadius="full"
                >
                  {user.role === "ADMIN" ? "ADMIN" : "MEMBER"}
                </Badge>

                <Badge colorScheme="green" px={3} py={1}>
                  Active
                </Badge>
              </HStack>
            </Box>
          </Flex>
        </Box>

        <Box
          borderWidth="1px"
          borderRadius="xl"
          p={{ base: 5, md: 8 }}
          shadow="sm"
        >
          <Heading size="md" mb={6}>
            Personal Information
          </Heading>

          <Grid
            templateColumns={{
              base: "1fr",
              md: "repeat(2, 1fr)",
            }}
            gap={6}
          >
            {profileFields.map((field) => (
              <GridItem key={field.label}>
                <Text color="gray.500" fontSize="sm" mb={2}>
                  {field.label}
                </Text>
                <Text fontWeight="semibold">
                  {field.value || "Not available"}
                </Text>
              </GridItem>
            ))}
          </Grid>
        </Box>

        <Box
          borderWidth="1px"
          borderRadius="xl"
          p={{ base: 5, md: 8 }}
          shadow="sm"
        >
          <Heading size="md" mb={5}>
            Account Settings
          </Heading>

          <VStack align="stretch" spacing={4}>
            <EditProfile />
            <ChangePassword />
            <Button
              colorScheme="red"
              variant="outline"
              onClick={async () => {
                const success = await logout();

                if (success) {
                  window.location.href = "/login";
                }
              }}
            >
              Logout
            </Button>
          </VStack>
        </Box>
      </VStack>
    </Box>
  );
};

export default Profile;
