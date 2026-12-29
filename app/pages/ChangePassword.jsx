import { useState } from "react";
import {
  Button,
  FormControl,
  FormLabel,
  Input,
  InputGroup,
  InputRightElement,
  IconButton,
  VStack,
  Text,
  useDisclosure,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
} from "@chakra-ui/react";

const ChangePassword = () => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: "All fields are required.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: "Password must contain at least 8 characters.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "New passwords do not match.",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (currentPassword === newPassword) {
      toast({
        title: "New password must be different from current password.",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await fetch("/api/auth/change-password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update password.");
      }

      toast({
        title: "Password updated successfully!",
        description: "Your password has been changed.",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      handleClose();
    } catch (error) {
      toast({
        title: "Password update failed.",
        description: error.message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const passwordInput = (
    label,
    value,
    setter,
    showPassword,
    toggleShow,
    placeholder,
  ) => (
    <FormControl isRequired>
      <FormLabel>{label}</FormLabel>
      <InputGroup>
        <Input
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={(e) => setter(e.target.value)}
          placeholder={placeholder}
          focusBorderColor="red.500"
        />
        <InputRightElement width="4.5rem">
          <Text
            color="brand.white"
            cursor="pointer"
            fontSize="sm"
            onClick={toggleShow}
          >
            {showPassword ? "Hide" : "Show"}
          </Text>
        </InputRightElement>
      </InputGroup>
    </FormControl>
  );

  return (
    <>
      <Button
        variant="outline"
        colorScheme="red"
        borderColor="red.500"
        color="red.500"
        _hover={{ bg: "red.600", color: "white" }}
        onClick={onOpen}
      >
        Change Password
      </Button>

      <Modal isOpen={isOpen} onClose={handleClose} isCentered size="md">
        <ModalOverlay bg="blackAlpha.800" />

        <ModalContent
          mx={3}
          bg="brand.black"
          color="white"
          border="1px solid"
          borderColor="brand.white"
          borderRadius="xl"
        >
          <ModalHeader borderBottom="1px solid" borderColor="gray.700">
            Change Password
          </ModalHeader>
          <ModalCloseButton color="white" />

          <form onSubmit={handleSubmit}>
            <ModalBody>
              <VStack spacing={5} align="stretch">
                {passwordInput(
                  "Current Password",
                  currentPassword,
                  setCurrentPassword,
                  showCurrent,
                  () => setShowCurrent(!showCurrent),
                  "Enter current password",
                )}

                {passwordInput(
                  "New Password",
                  newPassword,
                  setNewPassword,
                  showNew,
                  () => setShowNew(!showNew),
                  "Enter new password",
                )}

                {passwordInput(
                  "Confirm New Password",
                  confirmPassword,
                  setConfirmPassword,
                  showConfirm,
                  () => setShowConfirm(!showConfirm),
                  "Confirm new password",
                )}
              </VStack>
            </ModalBody>

            <ModalFooter gap={3}>
              <Button
                variant="ghost"
                color="gray.300"
                onClick={handleClose}
                isDisabled={isSubmitting}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                colorScheme="red"
                isLoading={isSubmitting}
                loadingText="Updating"
              >
                Update Password
              </Button>
            </ModalFooter>
          </form>
        </ModalContent>
      </Modal>
    </>
  );
};

export default ChangePassword;
