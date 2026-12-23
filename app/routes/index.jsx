import { lazy } from "react";

const Home = lazy(() => import("../pages/Home"));
const About = lazy(() => import("../pages/About"));
const Experiences = lazy(() => import("../pages/Experiences"));
const Rides = lazy(() => import("../pages/Rides"));
const Gallery = lazy(() => import("../pages/Gallery"));

export const routes = [
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/about",
    element: <About />,
  },
  {
    path: "/experiences",
    element: <Experiences />,
  },
  {
    path: "/rides",
    element: <Rides />,
  },
  {
    path: "/gallery",
    element: <Gallery />,
  },
];
