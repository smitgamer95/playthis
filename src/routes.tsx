import HomePage from './pages/HomePage';
import WatchPage from './pages/WatchPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';
import type { ReactNode } from 'react';

export interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
  public?: boolean;
}

import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const URLRedirector = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Reconstruct the full URL path, which could have been chopped up by React Router
    // Since the path might contain ? params for the target URL itself, we combine them
    let path = location.pathname.substring(1) + location.search;
    
    // Fix collapsed slashes which browsers sometimes do
    if (path.startsWith('http:/') && !path.startsWith('http://')) {
      path = path.replace('http:/', 'http://');
    } else if (path.startsWith('https:/') && !path.startsWith('https://')) {
      path = path.replace('https:/', 'https://');
    }
    
    if (path.startsWith('http://') || path.startsWith('https://')) {
      navigate(`/watch?url=${encodeURIComponent(path)}`, { replace: true });
    } else {
      navigate('/', { replace: true });
    }
  }, [location, navigate]);

  return null;
};

export const routes: RouteConfig[] = [
  {
    name: 'Home',
    path: '/',
    element: <HomePage />,
    public: true,
  },
  {
    name: 'Watch',
    path: '/watch',
    element: <WatchPage />,
    public: true,
  },
  {
    name: 'History',
    path: '/history',
    element: <HistoryPage />,
    public: true,
  },
  {
    name: 'Settings',
    path: '/settings',
    element: <SettingsPage />,
    public: true,
  },
  {
    name: 'URL Redirector',
    path: '/*',
    element: <URLRedirector />,
    public: true,
    visible: false,
  }
];
