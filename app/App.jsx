import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { Spinner, Flex } from "@chakra-ui/react";

import { routes } from "./routes";

import Header from "./components/Header";
import Footer from "./components/Footer";

export const App = () => {
  return (
    <>
      <Header />

      <Suspense
        fallback={
          <Flex minH="75vh" align="center" justify="center">
            <Spinner color="brand.red" size="xl" />
          </Flex>
        }
      >
        <Routes>
          {routes.map((route) => (
            <Route key={route.path} path={route.path} element={route.element} />
          ))}
        </Routes>
      </Suspense>

      <Footer />
    </>
  );
}

export default App;
