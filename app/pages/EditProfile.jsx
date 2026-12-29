import React, { useEffect, useRef, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Modal,
  ModalBody,
  ModalCloseButton,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalOverlay,
  Text,
  VStack,
  HStack,
  useDisclosure,
  useToast,
} from "@chakra-ui/react";
import { useAuth } from "../context/AuthContext";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

const EditProfile = () => {
  const { user, setUser } = useAuth();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const fileInputRef = useRef(null);

  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const resetForm = () => {
    setFullName(user?.fullName || "");
    setUsername(user?.username || "");
    setSelectedImage(null);
    setPreview(user?.profileImage || "");
    setRemoveImage(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleOpen = () => {
    resetForm();
    onOpen();
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast({
        title: "Invalid image format",
        description: "Please select a JPG, PNG or WebP image.",
        status: "error",
        duration: 3000,
      });

      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast({
        title: "Image too large",
        description: "Profile image must be smaller than 2 MB.",
        status: "error",
        duration: 3000,
      });

      event.target.value = "";
      return;
    }

    setSelectedImage(file);
    setPreview(URL.createObjectURL(file));
    setRemoveImage(false);
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreview("");
    setRemoveImage(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    const trimmedName = fullName.trim();
    const trimmedUsername = username.trim();

    if (!trimmedName || !trimmedUsername) {
      toast({
        title: "Required fields",
        description: "Full name and username are required.",
        status: "warning",
        duration: 3000,
      });
      return;
    }

    const formData = new FormData();

    formData.append("fullName", trimmedName);
    formData.append("username", trimmedUsername);
    formData.append("removeProfileImage", String(removeImage));

    if (selectedImage) {
      formData.append("profileImage", selectedImage);
    }

    try {
      setIsSaving(true);

      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        credentials: "include",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update profile.");
      }

      setUser(data.user);

      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
        status: "success",
        duration: 3000,
      });

      onClose();
    } catch (error) {
      toast({
        title: "Update failed",
        description: error.message || "Something went wrong.",
        status: "error",
        duration: 4000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        colorScheme="red"
        borderColor="red.500"
        color="red.500"
        _hover={{ bg: "red.600", color: "white" }}
        onClick={handleOpen}
      >
        Edit Profile
      </Button>

      <Modal isOpen={isOpen} onClose={handleCancel} isCentered size="md">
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
            Edit Profile
          </ModalHeader>

          <ModalCloseButton color="white" />

          <ModalBody py={6}>
            <VStack spacing={5} align="stretch">
              <VStack spacing={3}>
                <Avatar
                  size="2xl"
                  name={fullName}
                  src={preview || undefined}
                  bg="red.600"
                  color="white"
                  border="3px solid"
                  borderColor="red.500"
                />

                <HStack>
                  <Button
                    size="sm"
                    colorScheme="red"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Upload Picture
                  </Button>

                  {(preview || selectedImage || user?.profileImage) && (
                    <Button
                      size="sm"
                      colorScheme="red"
                      variant="outline"
                      onClick={handleRemoveImage}
                    >
                      Remove
                    </Button>
                  )}
                </HStack>

                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  ref={fileInputRef}
                  display="none"
                  onChange={handleImageChange}
                />

                <Text fontSize="xs" color="brand.white">
                  JPG, PNG or WebP. Maximum size: 2 MB.
                </Text>
              </VStack>

              <FormControl isRequired>
                <FormLabel color="gray.200">Full Name</FormLabel>
                <Input
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  maxLength={100}
                  bg="brand.black"
                  borderColor="brand.white"
                  _focus={{
                    borderColor: "red.500",
                    boxShadow: "0 0 0 1px var(--chakra-colors-red-500)",
                  }}
                  color="white"
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel color="gray.200">Username</FormLabel>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  maxLength={30}
                  bg="brand.black"
                  borderColor="brand.white"
                  _focus={{
                    borderColor: "red.500",
                    boxShadow: "0 0 0 1px var(--chakra-colors-red-500)",
                  }}
                  color="white"
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter gap={3} borderTop="1px solid" borderColor="gray.700">
            <Button
              variant="outline"
              borderColor="gray.500"
              color="white"
              _hover={{ bg: "gray.700" }}
              onClick={handleCancel}
              isDisabled={isSaving}
            >
              Cancel
            </Button>

            <Button
              colorScheme="red"
              onClick={handleSave}
              isLoading={isSaving}
              loadingText="Saving"
            >
              Save Changes
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </>
  );
};

export default EditProfile;
