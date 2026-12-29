import React from "react";
import { Flex, Link, Text } from "@chakra-ui/react";
import { Link as RouterLink, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export const Header = () => {
  const navigate = useNavigate();
  const { user, isLoading, logout } = useAuth();

  const links = [
    ["Our Story", "/about"],
    ["Experiences", "/experiences"],
    ["Journeys", "/rides"],
    ["Gallery", "/gallery"],
  ];

  const buttonStyle = {
    bg: "brand.transparent",
    color: "white",
    border: "1px solid",
    borderColor: "brand.white",
    borderRadius: "24px",
    px: "12px",
    py: "12px",
    fontSize: "15px",
    fontWeight: "semibold",
    letterSpacing: ".12em",
    _hover: {
      bg: "brand.red",
      borderColor: "brand.red",
      color: "brand.white",
    },
  };

  const handleLogout = async (e) => {
    e.preventDefault();

    const success = await logout();

    if (success) {
      navigate("/", { replace: true });
    }
  };

  return (
    <Flex
      as="header"
      position="sticky"
      top="0"
      left="0"
      right="0"
      zIndex="5"
      h={{ base: "66px", md: "76px" }}
      px={{ base: "5vw", md: "6vw" }}
      align="center"
      justify="space-between"
      borderBottom="1px solid"
      borderColor="whiteAlpha.100"
      bg="#090909ed"
    >
      <Link as={RouterLink} to="/" _hover={{ textDecoration: "none" }}>
        <Text
          as="span"
          fontWeight="950"
          letterSpacing={".07em"}
          fontSize={"32px"}
        >
          BIKING{" "}
          <Text as="span" color="brand.red">
            HEROS
          </Text>
        </Text>
      </Link>

      <Flex as="nav" display={{ base: "none", md: "flex" }} gap="30px">
        {links.map(([label, path]) => (
          <Link
            key={path}
            as={RouterLink}
            to={path}
            fontSize="12px"
            letterSpacing=".13em"
            textTransform="uppercase"
            color="brand.white"
            _hover={{ color: "brand.white" }}
          >
            {label}
          </Link>
        ))}

        {user && (
          <Link
            as={RouterLink}
            to="/profile"
            fontSize="12px"
            letterSpacing=".13em"
            textTransform="uppercase"
            color="brand.white"
            _hover={{ color: "brand.red" }}
          >
            My Profile
          </Link>
        )}

        {user?.role === "ADMIN" && (
          <Link
            as={RouterLink}
            to="/admin/dashboard"
            fontSize="12px"
            letterSpacing=".13em"
            textTransform="uppercase"
            color="brand.red"
          >
            Admin Dashboard
          </Link>
        )}
      </Flex>

      <Link
        as={RouterLink}
        to={user ? "/" : "/login"}
        onClick={user ? handleLogout : undefined}
        pointerEvents={isLoading ? "none" : "auto"}
        opacity={isLoading ? 0.5 : 1}
        {...buttonStyle}
      >
        {user ? "Logout" : "Login"}
      </Link>

      {/* Will add the Logic in Someother place as of now not required*/}
      {/*
        <Link as={RouterLink} to="/community" {...buttonStyle}>
          Join the Tribe ↗
        </Link>
      */}
    </Flex>
  );
};

export default Header;
