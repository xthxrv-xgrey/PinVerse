import { createBrowserRouter, RouterProvider } from 'react-router';

// Layouts
import AppLayout from '../layouts/AppLayout';
import ProtectedRoutes from './ProtectedRoutes';

// Pages
import Home from '../pages/Home';
import PinDetails from '../pages/PinDetails';
import Profile from '../pages/Profile';
import CreatePin from '../pages/CreatePin';
import Explore from '../pages/Explore.tsx';
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      // Public routes
      {
        path: '/',
        element: <Home />,
      },
      {
        path: '/pin/:pinId',
        element: <PinDetails />,
      },
      {
        path: '/profile',
        element: <Profile />,
      },
      {
        path: '/explore',
        element: <Explore />,
      },
      {
        path: '/login',
        element: <Login />,
      },

      // Protected routes
      {
        element: <ProtectedRoutes />,
        children: [
          {
            path: '/create',
            element: <CreatePin />,
          },
        ],
      },
    ],
  },

  // 404
  {
    path: '*',
    element: <NotFound />,
  },
]);

const AppRoutes = () => {
  return <RouterProvider router={router} />;
};

export default AppRoutes;
