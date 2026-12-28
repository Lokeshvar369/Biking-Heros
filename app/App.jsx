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
          {routes.map((route, index) => (
            <Route
              key={route.path || `protected-${index}`}
              path={route.path}
              element={route.element}
            >
              {route.children?.map((child) => (
                <Route
                  key={child.path}
                  path={child.path}
                  element={child.element}
                />
              ))}
            </Route>
          ))}
        </Routes>
      </Suspense>

      <Footer />
    </>
  );
};

export default App;
