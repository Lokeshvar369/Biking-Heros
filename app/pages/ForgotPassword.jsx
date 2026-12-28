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
import { Link as RouterLink, useNavigate } from "react-router-dom";

const API_URL = "/api/auth";

const ForgotPassword = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const requestOtp = async () => {
    setError("");
    setMessage("");

    if (!username.trim() || !email.trim()) {
      setError("Please enter your username and email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send OTP.");
      }

      setStep(2);
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid six-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      setResetToken(data.resetToken);
      setStep(3);
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async () => {
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/complete-reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username,
          email,
          resetToken,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset failed.");
      }

      navigate("/login", {
        replace: true,
        state: {
          message: "Password updated successfully. Please log in.",
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      as="section"
      bg="brand.panel"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px="4"
      py="12"
    >
      <Box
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
              Forgot Password
            </Heading>

            <Text color="gray.400" fontSize="sm" mt="2">
              {step === 1 &&
                "Enter your username and email to receive a verification code."}
              {step === 2 && "Enter the six-digit OTP sent to your email."}
              {step === 3 && "Create your new password."}
            </Text>
          </Box>

          {error && (
            <Text color="red.400" fontSize="sm">
              {error}
            </Text>
          )}

          {message && (
            <Text color="green.400" fontSize="sm">
              {message}
            </Text>
          )}

          {step === 1 && (
            <>
              <FormControl isRequired>
                <FormLabel color="brand.white">Username</FormLabel>
                <Input
                  placeholder="Enter your username"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  color="brand.white"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="brand.white">Email Address</FormLabel>
                <Input
                  type="email"
                  autoComplete="email"
                  placeholder="Enter your registered email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  color="brand.white"
                />
              </FormControl>

              <Button
                bg="brand.red"
                color="brand.white"
                onClick={requestOtp}
                isLoading={loading}
                borderRadius="full"
              >
                Send OTP
              </Button>
            </>
          )}

          {step === 2 && (
            <>
              <FormControl isRequired>
                <FormLabel color="brand.white">Verification OTP</FormLabel>
                <Input
                  placeholder="Enter 6-digit OTP"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  color="brand.white"
                />
              </FormControl>

              <Button
                bg="brand.red"
                color="brand.white"
                onClick={verifyOtp}
                isLoading={loading}
                borderRadius="full"
              >
                Verify OTP
              </Button>

              <Button
                variant="outline"
                color="brand.white"
                borderColor="brand.white"
                onClick={requestOtp}
                isLoading={loading}
              >
                Resend OTP
              </Button>
            </>
          )}

          {step === 3 && (
            <>
              <FormControl isRequired>
                <FormLabel color="brand.white">New Password</FormLabel>
                <InputGroup>
                  <Input
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    color="brand.white"
                  />
                  <InputRightElement>
                    <Text
                      color="brand.white"
                      cursor="pointer"
                      fontSize="sm"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? "Hide" : "Show"}
                    </Text>
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="brand.white">Confirm New Password</FormLabel>
                <InputGroup>
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    color="brand.white"
                  />
                  <InputRightElement>
                    <Text
                      color="brand.white"
                      cursor="pointer"
                      fontSize="sm"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </Text>
                  </InputRightElement>
                </InputGroup>
              </FormControl>

              <Button
                bg="brand.red"
                color="brand.white"
                onClick={updatePassword}
                isLoading={loading}
                borderRadius="full"
              >
                Reset Password
              </Button>
            </>
          )}

          <Text color="gray.400" textAlign="center" fontSize="sm">
            Remember your password?{" "}
            <Text
              as={RouterLink}
              to="/login"
              display="inline"
              color="brand.red"
              fontWeight="bold"
            >
              Login
            </Text>
          </Text>
        </VStack>
      </Box>
    </Box>
  );
};

export default ForgotPassword;
