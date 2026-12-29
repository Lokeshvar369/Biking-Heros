import { lazy } from "react";

//Components
const ProtectedRoute = lazy(() => import("../components/ProtectedRoute"));
// Pages
const About = lazy(() => import("../pages/About"));
const AdminDashboard = lazy(() => import("../pages/admin/AdminDashboard"));
const Community = lazy(() => import("../pages/Community"));
const Experiences = lazy(() => import("../pages/Experiences"));
const ForgotPassword = lazy(() => import("../pages/ForgotPassword"));
const Gallery = lazy(() => import("../pages/Gallery"));
const Home = lazy(() => import("../pages/Home"));
const LoginForm = lazy(() => import("../pages/LoginForm"));
const Profile = lazy(() => import("../pages/Profile"));
const Rides = lazy(() => import("../pages/Rides"));
const SignupForm = lazy(() => import("../pages/SignupForm"));
const Store = lazy(() => import("../pages/Store"));

export const routes = [
  {
    path: "/about",
    element: <About />
  },
  {
    path: "/community",
    element: <Community />
  },
  {
    path: "/experiences",
    element: <Experiences />
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />
  },
  {
    path: "/gallery",
    element: <Gallery />
  },
  {
    path: "/",
    element: <Home />
  },
  {
    path: "/login",
    element: <LoginForm />
  },
  {
    path: "/rides",
    element: <Rides />
  },
  {
    path: "/signup",
    element: <SignupForm />
  },
  {
    path: "/store",
    element: <Store />
  },
  {
    path: "/profile",
    element: <Profile />
  },
  //Components
  {
    element: <ProtectedRoute adminOnly />,
    children: [
      {
        path: "/admin/dashboard",
        element: <AdminDashboard />,
      },
    ],
  },
];
