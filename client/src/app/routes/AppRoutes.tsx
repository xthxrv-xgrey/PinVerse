import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { createBrowserRouter, RouterProvider } from "react-router";

import type { AppDispatch } from "../store";
import { bootstrapAuth } from "@/features/auth/state/authAction";

import MainLayout from "../layouts/MainLayout";
import Home from "@/features/pins/ui/pages/Home";
import CreatePin from "@/features/pins/ui/pages/CreatePin";
import Login from "@/features/auth/ui/pages/Login";

import AuthRoutes from "./AuthRoutes";
import ProtectedRoute from "./ProtectedRoute";
import NotFoundPage from "@/shared/pages/NotFoundPage";
import Settings from "@/features/settings/ui/pages/Settings";
import Explore from "@/features/pins/ui/pages/Explore";
import PinDetails from "@/features/pins/ui/pages/PinDetails";
import ProfilePage from "@/features/users/ui/pages/ProfilePage";
import BoardPage from "@/features/boards/ui/pages/BoardPage";
import PrivacyPage from "@/shared/pages/PrivacyPage";
import NotificationsPage from "@/features/notifications/ui/pages/NotificationsPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "explore",
        element: <Explore />,
      },
      {
        path: "pin/:pinId",
        element: <PinDetails />,
      },
      {
        path: "u/:username",
        element: <ProfilePage />,
      },
      {
        path: "board/:boardId",
        element: <BoardPage />,
      },
      {
        path: "privacy",
        element: <PrivacyPage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "create",
            element: <CreatePin />,
          },
          {
            path: "settings",
            element: <Settings />,
          },
          {
            path: "notifications",
            element: <NotificationsPage />,
          },
        ],
      },
    ],
  },
  {
    path: "/login",
    element: <AuthRoutes />,
    children: [
      {
        index: true,
        element: <Login />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFoundPage />,
  },
]);

const AppRoutes = () => {
  const dispatch = useDispatch<AppDispatch>();
  const hasBootstrapped = useRef(false);

  useEffect(() => {
    if (hasBootstrapped.current) return;

    hasBootstrapped.current = true;
    void dispatch(bootstrapAuth());
  }, [dispatch]);

  return <RouterProvider router={router} />;
};

export default AppRoutes;
