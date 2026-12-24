import { lazy } from "react";


const About = lazy(() => import("../pages/About"));
const Community = lazy(() => import("../pages/Community"));
const Experiences = lazy(() => import("../pages/Experiences"));
const Gallery = lazy(() => import("../pages/Gallery"));
const Home = lazy(() => import("../pages/Home"));
const Rides = lazy(() => import("../pages/Rides"));

export const routes = [
  {
    path: "/about",
    element: <About />,
  },
  {
    path: "/community",
    element: <Community />,
  },
  {
    path: "/experiences",
    element: <Experiences />,
  },
  {
    path: "/gallery",
    element: <Gallery />,
  },
  {
    path: "/",
    element: <Home />,
  },
  {
    path: "/rides",
    element: <Rides />,
  }
];
