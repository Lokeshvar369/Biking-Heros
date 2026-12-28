import { Box, Text } from "@chakra-ui/react";

const adminData = [
  { username: "Santosh Narayanam", designation: "Founder and Admin" },
  { username: "Vinod Kumar", designation: "Founder and Admin" },
  { username: "Bharadwaj Banti", designation: "Admin" },
  { username: "Lokeshvar", designation: "Admin" },
  { username: "Uday Kumar", designation: "Admin" },
  { username: "Karthik", designation: "Thinks as Admin but not" },
];

export const AdminDashboard = () => {
  return (
    <Box
      className="admin-dashboard"
      as="section"
      bg="brand.panel"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px="4"
    >
      <Box bg="brand.black" p="4" border="1px solid" borderColor="brand.white">
        {adminData.map(({ username, designation }) => (
          <Text
            key={username}
            color="brand.red"
            fontSize="lg"
            fontWeight="medium"
          >
            {username} - {designation}
          </Text>
        ))}
      </Box>
    </Box>
  );
};

export default AdminDashboard;
