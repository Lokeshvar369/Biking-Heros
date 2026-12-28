import { useState } from "react";
import {
  Box,
  Heading,
  Text,
  Input,
  Button,
  VStack,
  FormControl,
  FormLabel,
  InputGroup,
  InputRightElement,
} from "@chakra-ui/react";
import { useNavigate, useLocation, Link as RouterLink } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(
    location.state?.message || "",
  );
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid username or password.");
        setPassword("");
        return;
      }

      // Update global authentication state
      setUser(data.user);

      // Redirect to the originally requested page when appropriate
      const requestedPath = location.state?.from?.pathname;

      const destination =
        data.user.role === "ADMIN"
          ? requestedPath?.startsWith("/admin/")
            ? requestedPath
            : "/admin/dashboard"
          : requestedPath && requestedPath !== "/admin/dashboard"
            ? requestedPath
            : "/store";

      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Login error:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      className="login-form"
      as="section"
      bg="brand.panel"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px="4"
    >
      <Box
        as="form"
        onSubmit={handleLogin}
        width="100%"
        maxW="420px"
        bg="brand.black"
        border="1px solid"
        borderColor="brand.white"
        borderRadius="xl"
        p={{ base: 6, md: 8 }}
        boxShadow="xl"
      >
        <VStack spacing={6} align="stretch">
          <Box textAlign="center">
            <Heading color="brand.white" size="xl">
              User Login
            </Heading>

            {successMessage && (
              <Text color="green.400" fontSize="sm" mt="2" textAlign="center">
                {successMessage}
              </Text>
            )}

            {error && (
              <Text color="red.400" fontSize="sm" mt="2" textAlign="center">
                {error}
              </Text>
            )}
          </Box>

          <FormControl isRequired>
            <FormLabel color="brand.white">User Name</FormLabel>
            <Input
              placeholder="Enter your username"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setSuccessMessage("");
                setError("");
              }}
              color="brand.white"
              _focus={{
                borderColor: "brand.red",
                boxShadow: "0 0 0 1px #FF0000",
              }}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel color="brand.white">Password</FormLabel>

            <InputGroup>
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                color="brand.white"
                _focus={{
                  borderColor: "brand.red",
                  boxShadow: "0 0 0 1px #FF0000",
                }}
              />

              <InputRightElement width="4.5rem">
                <Text
                  fontSize="sm"
                  cursor="pointer"
                  color="brand.white"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </Text>
              </InputRightElement>
            </InputGroup>
          </FormControl>

          <Box textAlign="right">
            <Text
              as={RouterLink}
              to="/forgot-password"
              color="brand.red"
              fontSize="sm"
              cursor="pointer"
              fontWeight="medium"
              _hover={{ textDecoration: "underline" }}
            >
              Forgot Password?
            </Text>
          </Box>

          <Button
            type="submit"
            bg="brand.red"
            color="brand.white"
            borderRadius="full"
            width="100%"
            py="6"
            isLoading={isLoading}
            loadingText="Logging in"
            isDisabled={isLoading}
            _hover={{
              bg: "brand.transparent",
              border: "1px solid",
              borderColor: "brand.white",
              color: "brand.red",
            }}
          >
            Login
          </Button>

          <Text color="gray.400" textAlign="center" fontSize="sm">
            Don't have an account?{" "}
            <Text
              as={RouterLink}
              to="/signup"
              color="brand.red"
              fontWeight="bold"
              display="inline"
            >
              Signup
            </Text>
          </Text>
        </VStack>
      </Box>
    </Box>
  );
};

export default Login;
