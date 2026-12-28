import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Flex, Spinner } from "@chakra-ui/react";

import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ adminOnly = false }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Flex minH="75vh" align="center" justify="center">
        <Spinner color="brand.red" size="xl" />
      </Flex>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (adminOnly && user.role !== "ADMIN") {
    return <Navigate to="/store" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
