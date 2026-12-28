import React, { useState } from "react";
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
import { useNavigate, Link as RouterLink } from "react-router-dom";

export const SignupForm = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSignup = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          username: formData.username,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to create account.");
        return;
      }

      navigate("/login", {
        state: {
          message: "Registration successful. Please login.",
        },
      });
    } catch (error) {
      console.error("Signup error:", error);
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      className="signup-form"
      as="section"
      bg="brand.panel"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px="4"
      py="10"
    >
      <Box
        as="form"
        onSubmit={handleSignup}
        width="100%"
        maxW="420px"
        bg="brand.black"
        border="1px solid"
        borderColor="brand.white"
        borderRadius="xl"
        p={{ base: 6, md: 8 }}
        boxShadow="xl"
      >
        <VStack spacing={5} align="stretch">
          <Box textAlign="center">
            <Heading color="brand.white" size="xl">
              Create Account
            </Heading>

            <Text color="gray.400" fontSize="sm" mt="2">
              Join the Biking Heros community
            </Text>

            {error && (
              <Text color="red.400" fontSize="sm" mt="3">
                {error}
              </Text>
            )}
          </Box>

          <FormControl isRequired>
            <FormLabel color="brand.white">Full Name</FormLabel>
            <Input
              name="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              autoComplete="name"
              color="brand.white"
              _focus={{
                borderColor: "brand.red",
                boxShadow: "0 0 0 1px #FF0000",
              }}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel color="brand.white">Username</FormLabel>
            <Input
              name="username"
              placeholder="Enter your username"
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
              color="brand.white"
              _focus={{
                borderColor: "brand.red",
                boxShadow: "0 0 0 1px #FF0000",
              }}
            />
          </FormControl>

          <FormControl isRequired>
            <FormLabel color="brand.white">Email Address</FormLabel>
            <Input
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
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
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Create password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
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

          <FormControl isRequired>
            <FormLabel color="brand.white">Confirm Password</FormLabel>
            <InputGroup>
              <Input
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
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
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? "Hide" : "Show"}
                </Text>
              </InputRightElement>
            </InputGroup>
          </FormControl>

          <Button
            type="submit"
            bg="brand.red"
            color="brand.white"
            borderRadius="full"
            width="100%"
            py="6"
            isLoading={isLoading}
            loadingText="Creating Account"
            isDisabled={isLoading}
            _hover={{
              bg: "brand.transparent",
              border: "1px solid",
              borderColor: "brand.white",
              color: "brand.red",
            }}
          >
            Sign Up
          </Button>

          <Text color="gray.400" textAlign="center" fontSize="sm">
            Already have an account?{" "}
            <Text
              as={RouterLink}
              to="/login"
              color="brand.red"
              fontWeight="bold"
              display="inline"
            >
              Login
            </Text>
          </Text>
        </VStack>
      </Box>
    </Box>
  );
};

export default SignupForm;
